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
 * that this script writes. Run it with `npm run claude-tools` after an app or
 * relay release, and commit the result. tests/tools.spec.ts fails when
 * the newest app in src/lib/releases.json is newer than the file.
 *
 * SPEC_STUDIO_APP (default /Applications/Spec Studio.app) and RELAY_REPO
 * (default ../spec-studio-relay next to this repo) change the sources. When a
 * source is missing, the script stops with its path and writes nothing.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const out = join(root, 'src/lib/claude-tools.json');
const app = process.env.SPEC_STUDIO_APP ?? '/Applications/Spec Studio.app';
const relay = resolve(process.env.RELAY_REPO ?? join(root, '..', 'spec-studio-relay'));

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

function main() {
	const studio = need(join(app, 'Contents/Helpers/studio'), 'The studio command of the app');
	const plist = need(join(app, 'Contents/Info.plist'), 'The Info.plist of the app');
	const hooksFile = need(join(app, 'Contents/Resources/plugin/hooks/hooks.json'), "The plugin's hooks.json");
	need(join(relay, '.git'), 'The relay checkout (set RELAY_REPO)');

	const appVersion = run('/usr/libexec/PlistBuddy', ['-c', 'Print :CFBundleShortVersionString', plist]).trim();
	const commands = commandsOf(run(studio, ['help'], undefined, true));
	const hooks = hooksOf(readFileSync(hooksFile, 'utf8'));

	const tag = run('git', ['tag', '--list', 'v*', '--sort=-v:refname'], relay).split('\n')[0]?.trim();
	if (!tag) fail(`The relay checkout has no v* tag: ${relay}`);
	const mcp = toolsOf(run('git', ['show', `${tag}:src/tools.ts`], relay));

	for (const [what, list] of [['studio commands', commands], ['hook commands', hooks], ['remote MCP tools', mcp]] as const) {
		if (list.length === 0) fail(`Found no ${what}. Nothing written.`);
	}
	for (const hook of hooks) {
		if (!commands.includes(hook.split(' ')[0])) fail(`The hooks call "studio ${hook}", which studio help does not list.`);
	}

	const data = { app: appVersion, relay: tag.replace(/^v/, ''), commands, hooks, mcp };
	writeFileSync(out, JSON.stringify(data, null, '\t') + '\n');
	console.log(
		`Wrote ${out}: ${commands.length} studio commands (app ${data.app}), ${hooks.length} hook commands, ${mcp.length} remote MCP tools (relay ${data.relay}).`
	);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
