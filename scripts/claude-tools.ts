/**
 * Writes src/lib/claude-tools.json: the names that the home section "What
 * Spec Studio gives your coding agent" counts and checks (src/lib/claude-tools.ts).
 *
 * It reads, on the Mac:
 * - `studio help` of the installed app: the first word of each command line;
 * - the app version, from the bundle's Info.plist;
 * - the plugin's hooks/hooks.json in the bundle: the studio commands that the
 *   hooks call ("turn", "usage record", "local-answer");
 * - src/tools.ts of the relay at its newest v* tag (git show), in the relay
 *   checkout: the name of each remote MCP tool.
 *
 * The GitHub Pages build cannot run studio, so the build reads only the file
 * that this script writes. Nobody needs to run it by hand after a release:
 * - the app release (scripts/release.sh in the app repo) runs it against the
 *   bundle that it built, in the same commit as the changelog entry;
 * - the Pages workflow runs it with --relay-only after a relay release (its
 *   ping, or the hourly run), and commits the new MCP tools.
 * tests/tools.spec.ts fails when the newest app in src/lib/releases.json is
 * newer than the file: then a release missed it. Fix it on a Mac with
 * `npm run claude-tools -- --app <version>`, and commit the file.
 *
 * Flags:
 * - --app <version>: downloads Spec-Studio-<version>.dmg from the site's
 *   GitHub Release, and reads the app in it. It detaches and deletes it after.
 *   Without RELAY_REPO, it reads a fresh clone of the public relay repo, so
 *   an old or missing local relay checkout does not matter.
 * - --relay-only: updates only `relay` and `mcp`, and keeps the app data. It
 *   needs no app, so it runs on Linux.
 *
 * SPEC_STUDIO_APP (default /Applications/Spec Studio.app) and RELAY_REPO
 * (default ../spec-studio-relay next to this repo) change the sources. When a
 * source is missing, the script stops with its path and writes nothing.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const out = join(root, 'src/lib/claude-tools.json');
let relay = resolve(process.env.RELAY_REPO ?? join(root, '..', 'spec-studio-relay'));

function fail(message: string): never {
	console.error(`claude-tools: ${message}`);
	process.exit(1);
}

function need(path: string, what: string): string {
	if (!existsSync(path)) fail(`${what} is missing: ${path}`);
	return path;
}

/**
 * The output of a command; a failed command stops the script. Only `studio
 * help` may exit non-zero (some versions do, after the whole help), and only
 * when it printed the command list.
 */
function run(command: string, args: string[], cwd?: string, helpText = false): string {
	try {
		return execFileSync(command, args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
	} catch (error) {
		const e = error as { stdout?: string; message: string };
		if (helpText && e.stdout && /^Commands:/m.test(e.stdout)) return e.stdout;
		fail(`${command} ${args.join(' ')} failed: ${e.message}`);
	}
}

/** The first word of each command line of `studio help` ("  new ...", "  repo link ..."). */
export function commandsOf(help: string): string[] {
	const names = new Set<string>();
	for (const line of help.split('\n')) {
		const match = /^ {2}([a-z][a-z-]*)(?:\s|$)/.exec(line);
		if (match) names.add(match[1]);
	}
	return [...names].sort();
}

/** The studio commands that the hooks call: the command, and its subcommand for usage. */
export function hooksOf(hooks: string): string[] {
	const names = new Set<string>();
	for (const match of hooks.matchAll(/studio ([a-z][a-z-]*)(?: ([a-z]+))?/g)) {
		const [, command, sub] = match;
		// "usage record" is the one hook command with a fixed subcommand; "turn busy|idle|..." is one command.
		names.add(command === 'usage' && sub ? `${command} ${sub}` : command);
	}
	return [...names].sort();
}

/** The name of each tool in the relay's tools.ts. */
export function toolsOf(source: string): string[] {
	return [...new Set([...source.matchAll(/\bname: ["']([a-z_]+)["']/g)].map((m) => m[1]))].sort();
}

export type ToolData = { app: string; relay: string; commands: string[]; hooks: string[]; mcp: string[] };
export type Args = { app?: string; relayOnly: boolean };

/** The flags of the script. A wrong flag, or --app with no version, throws. */
export function argsOf(argv: string[]): Args {
	const args: Args = { relayOnly: false };
	for (let i = 0; i < argv.length; i++) {
		const arg = argv[i];
		if (arg === '--relay-only') args.relayOnly = true;
		else if (arg === '--app') {
			const version = argv[++i];
			if (!version || !/^\d+(\.\d+)*$/.test(version)) throw new Error('--app needs a version, for example --app 0.11.9');
			args.app = version;
		} else throw new Error(`Unknown flag: ${arg}. Use --app <version> or --relay-only.`);
	}
	if (args.app && args.relayOnly) throw new Error('Use --app or --relay-only, not both.');
	return args;
}

/** The data with a new relay version and MCP list; the app data stays. */
export function withRelay(data: ToolData, relay: string, mcp: string[]): ToolData {
	return { app: data.app, relay, commands: data.commands, hooks: data.hooks, mcp };
}

/** The site repo that holds the app's Releases and its dmg files. */
const RELEASES = 'spec-studio-app/site';

/** The newest relay tag and its MCP tools. */
function relayData(): { relay: string; mcp: string[] } {
	need(join(relay, '.git'), 'The relay checkout (set RELAY_REPO)');
	const tag = run('git', ['tag', '--list', 'v*', '--sort=-v:refname'], relay).split('\n')[0]?.trim();
	if (!tag) fail(`The relay checkout has no v* tag: ${relay}`);
	const mcp = toolsOf(run('git', ['show', `${tag}:src/tools.ts`], relay));
	if (mcp.length === 0) fail('Found no remote MCP tools. Nothing written.');
	return { relay: tag.replace(/^v/, ''), mcp };
}

function write(data: ToolData) {
	writeFileSync(out, JSON.stringify(data, null, '\t') + '\n');
}

/** Downloads and attaches the dmg of a released app; returns the app path and the cleanup. */
function released(version: string): { app: string; done: () => void } {
	const dir = mkdtempSync(join(tmpdir(), 'claude-tools-'));
	const dmg = join(dir, `Spec-Studio-${version}.dmg`);
	const mount = join(dir, 'mnt');
	let attached = false;
	const done = () => {
		if (attached) {
			try {
				execFileSync('hdiutil', ['detach', mount, '-quiet']);
			} catch {
				execFileSync('hdiutil', ['detach', mount, '-force', '-quiet']);
			}
		}
		rmSync(dir, { recursive: true, force: true });
	};
	const url = `https://github.com/${RELEASES}/releases/download/v${version}/Spec-Studio-${version}.dmg`;
	console.log(`Downloading Spec-Studio-${version}.dmg from ${RELEASES}…`);
	try {
		execFileSync('curl', ['-fsSL', '-o', dmg, url], { stdio: ['ignore', 'ignore', 'pipe'] });
	} catch {
		done();
		fail(`No Release v${version} in ${RELEASES} (${url}). Nothing written.`);
	}
	try {
		execFileSync('hdiutil', ['attach', dmg, '-nobrowse', '-readonly', '-quiet', '-mountpoint', mount]);
		attached = true;
	} catch (error) {
		done();
		fail(`Could not attach ${dmg}: ${(error as Error).message}`);
	}
	return { app: join(mount, 'Spec Studio.app'), done };
}

/** A fresh clone of the public relay repo, deleted at exit. */
function cloneRelay(): string {
	const dir = mkdtempSync(join(tmpdir(), 'claude-tools-relay-'));
	process.on('exit', () => rmSync(dir, { recursive: true, force: true }));
	run('git', ['clone', '--quiet', '--filter=blob:none', 'https://github.com/spec-studio-app/relay.git', dir]);
	return dir;
}

function relayOnly() {
	const data = JSON.parse(readFileSync(out, 'utf8')) as ToolData;
	const next = relayData();
	if (next.relay === data.relay && next.mcp.join() === data.mcp.join()) {
		console.log(`The relay data is current (${data.relay}).`);
		return;
	}
	write(withRelay(data, next.relay, next.mcp));
	console.log(
		`claude-tools: relay ${data.relay} → ${next.relay}, ${data.mcp.length} → ${next.mcp.length} remote MCP tools (app data kept).`
	);
}

function full(app: string) {
	const studio = need(join(app, 'Contents/Helpers/studio'), 'The studio command of the app');
	const plist = need(join(app, 'Contents/Info.plist'), 'The Info.plist of the app');
	const hooksFile = need(join(app, 'Contents/Resources/plugin/hooks/hooks.json'), "The plugin's hooks.json");
	need(join(relay, '.git'), 'The relay checkout (set RELAY_REPO)');

	const appVersion = run('/usr/libexec/PlistBuddy', ['-c', 'Print :CFBundleShortVersionString', plist]).trim();
	const commands = commandsOf(run(studio, ['help'], undefined, true));
	const hooks = hooksOf(readFileSync(hooksFile, 'utf8'));
	const { relay: relayVersion, mcp } = relayData();

	for (const [what, list] of [['studio commands', commands], ['hook commands', hooks]] as const) {
		if (list.length === 0) fail(`Found no ${what}. Nothing written.`);
	}
	for (const hook of hooks) {
		if (!commands.includes(hook.split(' ')[0])) fail(`The hooks call "studio ${hook}", which studio help does not list.`);
	}

	const data: ToolData = { app: appVersion, relay: relayVersion, commands, hooks, mcp };
	write(data);
	console.log(
		`Wrote ${out}: ${commands.length} studio commands (app ${data.app}), ${hooks.length} hook commands, ${mcp.length} remote MCP tools (relay ${data.relay}).`
	);
}

function main() {
	let args: Args;
	try {
		args = argsOf(process.argv.slice(2));
	} catch (error) {
		fail((error as Error).message);
	}
	if (args.relayOnly) return relayOnly();
	if (!args.app) return full(process.env.SPEC_STUDIO_APP ?? '/Applications/Spec Studio.app');
	const { app, done } = released(args.app);
	// fail() exits the process, so the cleanup also runs on exit.
	process.on('exit', done);
	if (!process.env.RELAY_REPO) relay = cloneRelay();
	full(app);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
