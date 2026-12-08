# Plan: Site: tool data updates on each release

## Approach

**App release (spec-studio, `scripts/release.sh`).** Step 5 ("The changelog on the site") already clones the site and pushes one commit with `git_push_change`. Its command `add_release` gets a second part: after it writes `releases.json`, it runs the site's own script in the site clone, against the bundle that the release just built and stapled (`$APP`):

```
SPEC_STUDIO_APP="$APP" RELAY_REPO="$WORK/relay" npx --yes tsx@4 scripts/claude-tools.ts
```

`$WORK/relay` is a clone of the public relay repo (`gh repo clone spec-studio-app/relay -- --quiet --filter=blob:none`, tags included). `npx tsx` avoids an `npm ci` of the whole site (Playwright, Svelte) in the release. The script is the site's, so the data format has one owner. When the clone or the script fails, `add_release` keeps `releases.json`, restores `claude-tools.json` (`git checkout -- src/lib/claude-tools.json`), sets a flag, and returns success, so the changelog still goes out (R1.S3). After the push, the flag prints the warning with the fix command. The step's `say` line and the commit message stay "Spec Studio <version>". The command to run is `${CLAUDE_TOOLS_CMD:-npx --yes tsx@4 scripts/claude-tools.ts}`, so `scripts/test-release.sh` can put a stub in its place.

**The script (spec-studio-site, `scripts/claude-tools.ts`).** Two flags, parsed by a small exported `argsOf()`:
- `--app <version>`: downloads `https://github.com/spec-studio-app/site/releases/download/v<version>/Spec-Studio-<version>.dmg` with `curl -fL` into a temporary folder (the site repo is public: no token), attaches it with `hdiutil attach -nobrowse -readonly -mountpoint <tmp>/mnt`, uses `<tmp>/mnt/Spec Studio.app` as the app, and in a `finally` detaches it and deletes the folder. A 404 stops with "No Release v<version> in spec-studio-app/site" and writes nothing (R4.S2).
- `--relay-only`: needs no app. It reads the current `claude-tools.json`, replaces `relay` and `mcp` from the newest relay tag, keeps `app`, `commands` and `hooks`, and prints "relay A → B, X → Y remote MCP tools (app data kept)." or "The relay data is current (B)." The merge is an exported pure function `withRelay(data, relay, mcp)`.
The file's head comment changes: the release writes the file; the commands are for a missed release.

**The site workflow (`.github/workflows/pages.yml`).** A new first job `refresh`, only for `repository_dispatch` and `schedule` (they run on main; a PR or a push never refreshes, R2.S4). It has `contents: write`, checks out main, clones the public relay, runs `npm ci` and `npm run claude-tools -- --relay-only`. When the file changed, it commits "claude-tools: relay <version>" as github-actions[bot] and pushes to main; on a rejected push it runs `git pull --rebase` and pushes once more. It outputs `sha`: the new commit, or `github.sha` when nothing changed. A push by `GITHUB_TOKEN` starts no new run, so this run must test and deploy the commit: `gate`, `test` and `build` check out `needs.refresh.outputs.sha || github.sha`, and the gate reads a new `GATE_SHA` env (falls back to `GITHUB_SHA`) in `scripts/release-gate.mjs`, so "the live site is already at the head" and "tested" look at the new commit. The new commit is not live and not tested, so the gate deploys and the test job runs (R2.S1, R2.S2). `gate` runs when `refresh` succeeded or was skipped; a failed refresh fails the run, and the next hourly run tries again.

**The staleness test (`tests/tools.spec.ts`).** The message moves into an exported helper `staleMessage(file, newest)` next to `stale()`, with the text of R3.S1. The test checks the helper's text, then uses it in the `expect`.

No macOS runner in the site: the app data comes from the app release, the relay data needs only git.

## Repos
| Repo | Why it changes | Merge order |
|---|---|---|
| spec-studio | `scripts/release.sh` writes the tool data in the changelog commit; `scripts/test-release.sh` | 1 |
| spec-studio-site | `--app` and `--relay-only` in the script, the `refresh` job, `GATE_SHA`, the test message | 2 |

The site merges after the app, but each works alone: the release runs the script that is on the site's main at release time, and the script already accepts `SPEC_STUDIO_APP` and `RELAY_REPO` without the new flags.

## Steps
1. spec-studio: in `scripts/release.sh`, clone the relay into `$WORK/relay` before step 5; extend `add_release` to run `$CLAUDE_TOOLS_CMD` in the site clone with `SPEC_STUDIO_APP=$APP` and `RELAY_REPO`; on failure, restore the file, keep the changelog, and print the warning with `npm run claude-tools -- --app $VERSION` after the push; update the header comment and `finish_by_hand`. Add `CLAUDE_TOOLS_CMD` to the dry-run print list. Covers R1.
2. spec-studio: in `scripts/test-release.sh`, add a `relay` bare remote, a stub tool command that writes `src/lib/claude-tools.json` with `"app": "$VERSION"` from the env, and cases: the release commit changes both files; the stub fails and the changelog still goes out with the warning. Covers R1.S1, R1.S3.
3. spec-studio-site: `scripts/claude-tools.ts`: `argsOf()`, `--app <version>` (download, attach, detach, delete), `--relay-only` with `withRelay()`, the new head comment. Covers R4, R2 (the data part).
4. spec-studio-site: `tests/tools.spec.ts`: `staleMessage()` and its use; unit tests of `argsOf()` and `withRelay()` (import from `../scripts/claude-tools.ts`, as the test of the stale helper does inline today). Covers R3, R4.S3.
5. spec-studio-site: `.github/workflows/pages.yml`: the `refresh` job, the `sha` checkouts of `gate`, `test`, `build`; `scripts/release-gate.mjs` reads `GATE_SHA`; a test in `scripts/release-gate.test.mjs` for it. Covers R2.
6. spec-studio-site: README section on the tool data (who writes it, the fix command). Covers R3 (the fix path).

## Tests
- R1.S1: `scripts/test-release.sh` case "tool data": after a release with the stub tool command, the site remote's last commit "Spec Studio 9.0.0" changes `src/lib/releases.json` and `src/lib/claude-tools.json`, and the file says `"app": "9.0.0"`.
- R1.S2: by construction, `tests/tools.spec.ts` staleness test passes when `claude-tools.json.app` equals the first entry of `releases.json` (R3.S2); checked live at the next app release (manual check in the summary).
- R1.S3: `scripts/test-release.sh` case "tool data fails": the stub exits 1; the changelog commit is on the site remote, `claude-tools.json` is unchanged, the output has "the tool data was not written" and "npm run claude-tools -- --app 9.0.0", and the release goes on to the cask.
- R1.S4: `src/lib/claude-tools.ts` already checks every name at prerender, and the section renders from the data; a real run of `npm run claude-tools` (or `--app 0.11.8`) followed by `npm run build` shows the counts (manual, in the build step).
- R2.S1: `scripts/claude-tools.ts` `withRelay()` unit test in `tests/tools.spec.ts`; the workflow path is checked with `actionlint` if it is installed, and by a `workflow_dispatch`-free review; the live proof is the next relay release (in the summary).
- R2.S2: same job, `schedule` event: the `if:` of `refresh` lists `schedule`; reviewed in the YAML.
- R2.S3: `--relay-only` run locally against the current relay checkout prints "The relay data is current (0.10.0)." and leaves `git status` clean.
- R2.S4: the `if:` of `refresh` excludes `pull_request` and `push`; reviewed in the YAML.
- R3.S1: `tests/tools.spec.ts`: `staleMessage({ app: '0.11.8' }, '0.11.9')` equals the text of R3.S1.
- R3.S2: `tests/tools.spec.ts`: `stale()` cases (exist today) and the live check against `releases.json`.
- R4.S1: manual on this Mac: `npm run claude-tools -- --app 0.11.8` writes the same file as commit d4e0263, and `hdiutil info` shows no Spec Studio volume after it.
- R4.S2: manual: `npm run claude-tools -- --app 0.0.1` stops with "No Release v0.0.1 in spec-studio-app/site" and `git status` is clean; `argsOf()` unit test for a missing version value.
- R4.S3: `tests/tools.spec.ts`: `withRelay()` keeps `app`, `commands`, `hooks`; manual `--relay-only` run.

## Risks
- `npx tsx@4` in the release downloads tsx from npm: a registry outage makes the tool data fail, and R1.S3 keeps the release going; the staleness test then names the fix.
- A release removes a command that the home section names: `src/lib/claude-tools.ts` fails the build at prerender. This is today's guard, and correct: the page must not name a missing command. The push run shows the name.
- The `refresh` push races an app release push: the rebase and one retry cover it; a second failure fails that run, and the next hourly run tries again.
- Tests import `scripts/claude-tools.ts`: it must not run `main()` on import (it already checks `process.argv[1]`).
- The gate change (`GATE_SHA`) touches the deploy path: `scripts/release-gate.test.mjs` covers it, and the default stays `GITHUB_SHA`.
