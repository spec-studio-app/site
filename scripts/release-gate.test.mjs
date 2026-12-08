// Tests of scripts/release-gate.mjs: `npm run test:gate`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { decide, lineFor, parseWaits, testedAt, GateError, gateSha } from './release-gate.mjs';

const json = (body, status = 200) => ({ ok: status < 400, status, json: async () => body });

/** A stub fetch: the releases of each repo, and the deployments at a sha. */
function stub({ site = [], relay = [], live = [], fail = false, tags = {} } = {}) {
	const calls = [];
	const fetchImpl = async (url) => {
		calls.push(url);
		if (fail) throw new Error('getaddrinfo ENOTFOUND api.github.com');
		if (url.includes('/repos/spec-studio-app/site/releases')) return json(site);
		if (url.includes('/repos/spec-studio-app/relay/releases')) return json(relay);
		if (url.includes('/repos/spec-studio-app/app/tags')) return tags.app === null ? json({ message: 'Not Found' }, 404) : json(tags.app ?? []);
		if (url.includes('/repos/spec-studio-app/relay/tags')) return json(tags.relay ?? []);
		const dep = url.match(/deployments\?environment=github-pages&sha=(\w+)/);
		if (dep) return json(live.includes(dep[1]) ? [{ id: 7 }] : []);
		if (url.includes('/deployments/7/statuses')) return json([{ state: 'success' }]);
		return json({ message: 'Not Found' }, 404);
	};
	fetchImpl.calls = calls;
	return fetchImpl;
}
const rel = (...tags) => tags.map((t) => (typeof t === 'string' ? { tag_name: t, draft: false, prerelease: false } : t));

test('one line reads as one wait', () => {
	assert.deepEqual(parseWaits('app 0.10.0\n'), [{ product: 'app', version: '0.10.0', line: 1 }]);
});

test('comments and empty lines are ignored', () => {
	assert.deepEqual(parseWaits('# The versions\n\n  relay 1.2.3  \n'), [{ product: 'relay', version: '1.2.3', line: 3 }]);
});

test('no file and a file with only comments wait for nothing', async () => {
	for (const text of ['', '# only a comment\n']) {
		const r = await decide(text, { fetchImpl: stub() });
		assert.deepEqual(r, { deploy: true, summary: 'The site waits for no release.' });
	}
});

test('a version that is not released holds the deploy', async () => {
	const r = await decide('app 0.10.0', { fetchImpl: stub({ site: rel('v0.9.0', 'v0.8.0') }) });
	assert.deepEqual(r, { deploy: false, summary: 'The deploy waits for app 0.10.0 (newest: 0.9.0).' });
});

test('a released version deploys', async () => {
	const r = await decide('app 0.10.0', { fetchImpl: stub({ site: rel('v0.10.0', 'v0.9.0') }) });
	assert.deepEqual(r, { deploy: true, summary: 'app 0.10.0 is released.' });
});

test('a higher release counts; a draft or a prerelease does not', async () => {
	assert.equal((await decide('app 0.10.0', { fetchImpl: stub({ site: rel('v0.11.0') }) })).deploy, true);
	const notOut = rel({ tag_name: 'v0.10.0', draft: true, prerelease: false }, { tag_name: 'v0.10.1', draft: false, prerelease: true }, 'v0.9.0');
	const r = await decide('app 0.10.0', { fetchImpl: stub({ site: notOut }) });
	assert.equal(r.deploy, false);
	assert.equal(r.summary, 'The deploy waits for app 0.10.0 (newest: 0.9.0).');
});

test('versions compare by number, not as text', async () => {
	assert.equal((await decide('app 0.9.0', { fetchImpl: stub({ site: rel('v0.10.0') }) })).deploy, true);
	assert.equal((await decide('app 0.10.0', { fetchImpl: stub({ site: rel('v0.9.9') }) })).deploy, false);
});

test('with two waits, the summary names only the open one', async () => {
	const r = await decide('app 0.10.0\nrelay 0.10.0\n', { fetchImpl: stub({ site: rel('v0.10.0'), relay: rel('v0.9.0') }) });
	assert.deepEqual(r, { deploy: false, summary: 'The deploy waits for relay 0.10.0 (newest: 0.9.0).' });
});

test('a product with no release yet', async () => {
	const r = await decide('relay 0.1.0', { fetchImpl: stub() });
	assert.equal(r.summary, 'The deploy waits for relay 0.1.0 (newest: none).');
});

test('on a PR the gate reports and never deploys', async () => {
	const r = await decide('app 0.10.0', { mode: 'pr', fetchImpl: stub({ site: rel('v0.9.0') }) });
	assert.deepEqual(r, { deploy: false, summary: 'After the merge, the deploy waits for app 0.10.0 (newest: 0.9.0).' });
	assert.equal((await decide('', { mode: 'pr', fetchImpl: stub() })).summary, 'The site waits for no release.');
});

test('a ping does not deploy again when the live site is at the head', async () => {
	const f = stub({ site: rel('v0.10.0'), live: ['abc123'] });
	const ping = await decide('app 0.10.0', { mode: 'ping', repo: 'spec-studio-app/site', sha: 'abc123', fetchImpl: f });
	assert.deepEqual(ping, { deploy: false, summary: 'app 0.10.0 is released. The live site is already at the head of main.' });
	const newHead = await decide('app 0.10.0', { mode: 'ping', repo: 'spec-studio-app/site', sha: 'def456', fetchImpl: f });
	assert.equal(newHead.deploy, true);
	const push = await decide('app 0.10.0', { mode: 'main', repo: 'spec-studio-app/site', sha: 'abc123', fetchImpl: f });
	assert.equal(push.deploy, true);
});

test('a ping holds the deploy while a wait is open', async () => {
	const r = await decide('relay 0.10.0', { mode: 'ping', repo: 'spec-studio-app/site', sha: 'x', fetchImpl: stub({ relay: rel('v0.9.0') }) });
	assert.equal(r.deploy, false);
});

test('an unknown product fails with its line', () => {
	assert.throws(() => parseWaits('plugin-sdk 1.0.0'), new GateError('waits-for line 1: unknown product plugin-sdk (use app or relay)'));
});

test('a built-in object name is an unknown product, with its line', () => {
	for (const name of ['constructor', 'toString', '__proto__', 'hasOwnProperty']) {
		assert.throws(() => parseWaits(`${name} 1.0.0`), new GateError(`waits-for line 1: unknown product ${name} (use app or relay)`));
	}
});

test('a bad version fails with its line', () => {
	assert.throws(() => parseWaits('# c\napp next'), new GateError('waits-for line 2: app next is not a version such as 0.10.0'));
	assert.throws(() => parseWaits('app v0.10.0'), /waits-for line 1: app v0.10.0 is not a version/);
	assert.throws(() => parseWaits('app'), /waits-for line 1: app is not a version/);
});

test('the gate fails when GitHub does not answer', async () => {
	await assert.rejects(decide('app 0.10.0', { fetchImpl: stub({ fail: true }) }), GateError);
	const notFound = async () => json({}, 503);
	await assert.rejects(decide('app 0.10.0', { fetchImpl: notFound }), /HTTP 503/);
});

test('line: the next patch version after the newest release', async () => {
	assert.equal(await lineFor('spec-studio-app/app', { fetchImpl: stub({ site: rel('v0.9.0') }) }), 'app 0.9.1');
	assert.equal(await lineFor('spec-studio-app/app', { fetchImpl: stub({ site: rel('v0.9.1', 'v0.9.0') }) }), 'app 0.9.2');
	assert.equal(await lineFor('spec-studio-app/relay', { fetchImpl: stub({ relay: rel('v0.10.0') }) }), 'relay 0.10.1');
	assert.equal(await lineFor('spec-studio-app/plugin-sdk', { fetchImpl: stub() }), null);
});

test('tested: whether a run passed for the commit; an error counts as not tested', async () => {
	const runs = (n) => async (url) => {
		assert.match(url, /\/actions\/workflows\/pages\.yml\/runs\?head_sha=abc&status=success/);
		return json({ total_count: n, workflow_runs: [] });
	};
	assert.equal(await testedAt('spec-studio-app/site', 'abc', { fetchImpl: runs(1) }), true);
	assert.equal(await testedAt('spec-studio-app/site', 'abc', { fetchImpl: runs(0) }), false);
	assert.equal(await testedAt('spec-studio-app/site', 'abc', { fetchImpl: async () => json({}, 502) }), false);
});

test('line: a version tag whose release still runs counts', async () => {
	const f = stub({ site: rel('v0.9.0'), tags: { app: [{ name: 'v0.9.1' }, { name: 'v0.9.0' }, { name: 'nightly' }] } });
	assert.equal(await lineFor('spec-studio-app/app', { fetchImpl: f }), 'app 0.9.2');
	assert.equal(await lineFor('spec-studio-app/relay', { fetchImpl: stub({ relay: rel('v0.10.0'), tags: { relay: [{ name: 'v0.9.9' }] } }) }), 'relay 0.10.1');
});

test('line: a failed tag lookup fails, and names the token', async () => {
	await assert.rejects(lineFor('spec-studio-app/app', { fetchImpl: stub({ site: rel('v0.9.0'), tags: { app: null } }) }), /HTTP 404.*GITHUB_TOKEN/);
});

// site-tools-auto R2.S1: the run that commits the relay refresh decides on that commit.
test('the gate decides on GATE_SHA when the run made a commit', () => {
	assert.equal(gateSha({ GITHUB_SHA: 'a1', GATE_SHA: 'b2' }), 'b2');
	assert.equal(gateSha({ GITHUB_SHA: 'a1', GATE_SHA: '' }), 'a1');
	assert.equal(gateSha({ GITHUB_SHA: 'a1' }), 'a1');
});
