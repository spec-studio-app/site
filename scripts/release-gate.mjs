#!/usr/bin/env node
// The release gate of the site. The `waits-for` file at the repo root names
// the app and relay versions that the site describes before their release.
// The Pages workflow deploys main only when each of them is released.
//
// Usage:
//   node scripts/release-gate.mjs check [--mode pr|main|ping] [--file waits-for]
//     Prints the summary, appends it to $GITHUB_STEP_SUMMARY, and writes
//     deploy=true|false to $GITHUB_OUTPUT. Exits 1 on a line that it cannot
//     read, or when GitHub does not answer.
//     pr:   reports what the deploy will wait for after the merge; deploy=false.
//     main: deploys when every wait is released (a push or a manual run).
//     ping: as main, but no deploy when the live site is already at $GITHUB_SHA
//           (a release ping or the hourly run). Also writes tested=true|false:
//           whether a run of this workflow passed for $GITHUB_SHA.
//   node scripts/release-gate.mjs line <owner/repo>
//     Prints the line for that repo's product, with the next patch version
//     after its newest release or version tag, for example "app 0.9.1". Exits 2 when the
//     repo is not a product. Spec Studio's Build and Merge skills use it.
//
// Needs GITHUB_TOKEN: for `check`, any token that reads public repos; for
// `line`, a token that reads the private app repo (GITHUB_TOKEN=$(gh auth token)).
// The ping mode also needs GITHUB_REPOSITORY and GITHUB_SHA (or GATE_SHA, the
// commit of the run's relay refresh).

import { readFileSync, appendFileSync, existsSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

// Each product: the repo of its source, and the repo whose Releases are its
// releases. The app repo is private, and the app release publishes its .dmg
// in the site repo.
export const PRODUCTS = {
	app: { source: 'spec-studio-app/app', releases: 'spec-studio-app/site' },
	relay: { source: 'spec-studio-app/relay', releases: 'spec-studio-app/relay' }
};

const VERSION = /^(\d+)\.(\d+)\.(\d+)$/;

export class GateError extends Error {}

/** The waits of a `waits-for` file: [{ product, version, line }]. */
export function parseWaits(text) {
	const waits = [];
	const errors = [];
	text.split('\n').forEach((raw, i) => {
		const line = raw.trim();
		if (line === '' || line.startsWith('#')) return;
		const n = i + 1;
		const parts = line.split(/\s+/);
		const [product, version] = parts;
		if (!Object.hasOwn(PRODUCTS, product)) {
			errors.push(`waits-for line ${n}: unknown product ${product} (use ${Object.keys(PRODUCTS).join(' or ')})`);
			return;
		}
		if (parts.length !== 2 || !VERSION.test(version)) {
			errors.push(`waits-for line ${n}: ${line} is not a version such as 0.10.0`);
			return;
		}
		waits.push({ product, version, line: n });
	});
	if (errors.length) throw new GateError(errors.join('\n'));
	return waits;
}

export function compareVersions(a, b) {
	const pa = a.match(VERSION).slice(1).map(Number);
	const pb = b.match(VERSION).slice(1).map(Number);
	for (let i = 0; i < 3; i++) if (pa[i] !== pb[i]) return pa[i] - pb[i];
	return 0;
}

export function nextPatch(version) {
	const [, major, minor, patch] = version.match(VERSION);
	return `${major}.${minor}.${Number(patch) + 1}`;
}

async function getJSON(fetchImpl, url, token) {
	let res;
	try {
		res = await fetchImpl(url, {
			headers: {
				accept: 'application/vnd.github+json',
				...(token ? { authorization: `Bearer ${token}` } : {})
			}
		});
	} catch (e) {
		throw new GateError(`Cannot read ${url}: ${e.message}`);
	}
	if (!res.ok) throw new GateError(`Cannot read ${url}: HTTP ${res.status}`);
	return res.json();
}

/** The newest published release version of a product, or null. Drafts and prereleases do not count. */
export async function newestRelease(product, { fetchImpl = fetch, token } = {}) {
	const repo = PRODUCTS[product].releases;
	const releases = await getJSON(fetchImpl, `https://api.github.com/repos/${repo}/releases?per_page=100`, token);
	let newest = null;
	for (const r of releases) {
		if (r.draft || r.prerelease) continue;
		const v = String(r.tag_name || '').replace(/^v/, '');
		if (!VERSION.test(v)) continue;
		if (newest === null || compareVersions(v, newest) > 0) newest = v;
	}
	return newest;
}

/** Whether the live Pages deployment of the repo is at the sha. */
export async function liveAt(repo, sha, { fetchImpl = fetch, token } = {}) {
	const deployments = await getJSON(
		fetchImpl,
		`https://api.github.com/repos/${repo}/deployments?environment=github-pages&sha=${sha}&per_page=10`,
		token
	);
	for (const d of deployments) {
		const statuses = await getJSON(fetchImpl, `https://api.github.com/repos/${repo}/deployments/${d.id}/statuses?per_page=1`, token);
		if (statuses[0]?.state === 'success') return true;
	}
	return false;
}

/**
 * Whether a run of the Pages workflow passed for the sha. Any event counts: a
 * passed push or manual run tested it, and a passed ping run either tested it
 * or found it tested. An error counts as not tested, so the tests run.
 */
export async function testedAt(repo, sha, { fetchImpl = fetch, token } = {}) {
	try {
		const runs = await getJSON(
			fetchImpl,
			`https://api.github.com/repos/${repo}/actions/workflows/pages.yml/runs?head_sha=${sha}&status=success&per_page=1`,
			token
		);
		return (runs.total_count ?? 0) > 0;
	} catch {
		return false;
	}
}

/**
 * The decision of the gate: { deploy, summary }.
 * mode: pr | main | ping.
 */
export async function decide(text, { mode = 'main', repo, sha, fetchImpl = fetch, token } = {}) {
	const waits = parseWaits(text ?? '');
	const open = [];
	const newest = {};
	for (const w of waits) {
		if (!(w.product in newest)) newest[w.product] = await newestRelease(w.product, { fetchImpl, token });
		const n = newest[w.product];
		if (n === null || compareVersions(n, w.version) < 0) {
			open.push(`${w.product} ${w.version} (newest: ${n ?? 'none'})`);
		}
	}
	const list = open.join(', ');
	if (mode === 'pr') {
		const summary = open.length
			? `After the merge, the deploy waits for ${list}.`
			: waits.length
				? 'After the merge, the deploy waits for no release: each one is out.'
				: 'The site waits for no release.';
		return { deploy: false, summary };
	}
	if (open.length) return { deploy: false, summary: `The deploy waits for ${list}.` };
	const released = waits.length
		? `${waits.map((w) => `${w.product} ${w.version}`).join(', ')} ${waits.length === 1 ? 'is' : 'are'} released.`
		: 'The site waits for no release.';
	if (mode === 'ping' && repo && sha && (await liveAt(repo, sha, { fetchImpl, token }))) {
		return { deploy: false, summary: `${released} The live site is already at the head of main.` };
	}
	return { deploy: true, summary: released };
}

/**
 * The newest version tag of a product's source repo, or null when it has
 * none. A tag counts while its release workflow still runs. A failed lookup
 * (the app repo is private, a rate limit, a server error) throws: the line
 * must not miss a release that still runs.
 */
export async function newestTag(product, { fetchImpl = fetch, token } = {}) {
	const repo = PRODUCTS[product].source;
	let tags;
	try {
		tags = await getJSON(fetchImpl, `https://api.github.com/repos/${repo}/tags?per_page=100`, token);
	} catch (e) {
		throw new GateError(`${e.message}. Set GITHUB_TOKEN to a token that reads ${repo}, for example GITHUB_TOKEN=$(gh auth token).`);
	}
	let newest = null;
	for (const t of Array.isArray(tags) ? tags : []) {
		const v = String(t.name || '').replace(/^v/, '');
		if (VERSION.test(v) && (newest === null || compareVersions(v, newest) > 0)) newest = v;
	}
	return newest;
}

/**
 * The `waits-for` line for a repo of a spec, or null when the repo is not a
 * product: the next patch version after the newest release or version tag.
 */
export async function lineFor(repo, { fetchImpl = fetch, token } = {}) {
	const product = Object.keys(PRODUCTS).find((p) => PRODUCTS[p].source.toLowerCase() === repo.toLowerCase());
	if (!product) return null;
	const versions = [await newestRelease(product, { fetchImpl, token }), await newestTag(product, { fetchImpl, token })].filter(Boolean);
	const newest = versions.sort(compareVersions).at(-1) ?? null;
	return `${product} ${newest === null ? '0.0.1' : nextPatch(newest)}`;
}

function argValue(args, name, fallback) {
	const i = args.indexOf(name);
	return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
}

async function main(args) {
	const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
	const [command] = args;
	if (command === 'line') {
		const repo = args[1];
		if (!repo) throw new GateError('usage: release-gate.mjs line <owner/repo>');
		const line = await lineFor(repo, { token });
		if (line === null) {
			console.error(`${repo} is not a product of the site (${Object.values(PRODUCTS).map((p) => p.source).join(', ')})`);
			return 2;
		}
		console.log(line);
		return 0;
	}
	if (command !== 'check') throw new GateError('usage: release-gate.mjs check [--mode pr|main|ping] [--file waits-for] | line <owner/repo>');
	const mode = argValue(args, '--mode', 'main');
	if (!['pr', 'main', 'ping'].includes(mode)) throw new GateError(`unknown mode ${mode} (use pr, main or ping)`);
	const file = argValue(args, '--file', 'waits-for');
	const text = existsSync(file) ? readFileSync(file, 'utf8') : '';
	const repo = process.env.GITHUB_REPOSITORY;
	const sha = gateSha(process.env);
	const { deploy, summary } = await decide(text, { mode, repo, sha, token });
	report(summary, deploy);
	// A ping can replace a pending push run; then its commit may have no passed tests.
	if (mode === 'ping' && repo && sha && process.env.GITHUB_OUTPUT) {
		appendFileSync(process.env.GITHUB_OUTPUT, `tested=${await testedAt(repo, sha, { token })}\n`);
	}
	return 0;
}

/**
 * The commit that the gate decides on: GATE_SHA when the run made a commit of
 * its own (the relay refresh of the Pages workflow), else GITHUB_SHA.
 */
export function gateSha(env) {
	return env.GATE_SHA || env.GITHUB_SHA;
}

function report(summary, deploy) {
	console.log(summary);
	if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `### Release gate\n\n${summary}\n`);
	if (process.env.GITHUB_OUTPUT && deploy !== undefined) appendFileSync(process.env.GITHUB_OUTPUT, `deploy=${deploy}\n`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
	main(process.argv.slice(2)).then(
		(code) => process.exit(code),
		(e) => {
			const message = e instanceof GateError ? e.message : `release gate: ${e.stack || e}`;
			console.error(message);
			if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `### Release gate\n\n${message}\n`);
			if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, 'deploy=false\n');
			process.exit(1);
		}
	);
}
