# The result: Site: tool data updates on each release

Built at app 562c060 and site 273cdeb on 2026-12-08.

### 1. An app release: the site gets both files in one commit
The real release runs at the next tag (v0.11.9). The release test runs `scripts/release.sh` with stubs and local repos:

```text
$ zsh scripts/test-release.sh
PASS  site-tools-auto R1.S1 the release commit writes the changelog and the tool data
PASS  a push that lands after the clone: the release rebases and pushes again
All release checks passed.
```

### 2. The release cannot write the tool data
```text
PASS  site-tools-auto R1.S3 a failed tool data step keeps the changelog and warns
PASS  site-tools-auto a failed relay clone keeps the changelog and warns
```
The test checks the warning text: "the tool data was not written" and "npm run claude-tools -- --app 9.0.0".

### 3. The staleness test catches it, with a clear message
`tests/tools.spec.ts` checks the message text:

```text
src/lib/claude-tools.json is for app 0.11.8, but app 0.11.9 is released. The app release writes this file; this time it did not. Fix: npm run claude-tools -- --app 0.11.9, then commit src/lib/claude-tools.json.
```

### 4. The fix by hand is one command
```text
$ npm run claude-tools -- --app 0.11.8
Downloading Spec-Studio-0.11.8.dmg from spec-studio-app/site…
Wrote …/src/lib/claude-tools.json: 43 studio commands (app 0.11.8), 3 hook commands, 12 remote MCP tools (relay 0.10.0).
$ git diff --stat -- src/lib/claude-tools.json
(no change: the same file as the hand fix d4e0263)

$ npm run claude-tools -- --app 0.0.1
claude-tools: No Release v0.0.1 in spec-studio-app/site (https://github.com/spec-studio-app/site/releases/download/v0.0.1/Spec-Studio-0.0.1.dmg). Nothing written.
```

### 5. A relay release: the site refreshes the MCP tools itself
```text
$ npm run claude-tools -- --relay-only
The relay data is current (0.10.0).
```
The `refresh` job of `.github/workflows/pages.yml` runs this on the relay's ping and on the hourly run. After a commit, it starts a new Pages run on main, which deploys it. The first real proof is the next relay release.

## Evidence
- Tests: `scripts/test-release.sh` (app): all release checks passed. Site: Playwright, 144 passed; `node --test scripts/release-gate.test.mjs`: 20 passed; `actionlint` clean; PR #32 CI passed.
- Real runs: `--app 0.11.8` against the real Release dmg, `--app 0.0.1`, `--relay-only`, on this Mac.

## Differences from the concept
- 5. A relay release: the refresh commit deploys in a new Pages run, not in the same run. The concept changed in Check (review finding on the deploy sha); the result for the user is the same.
