# Site: tool data updates on each release

An app release must not break the site deploy. Today it does.

What happened on 2026-12-08:
- #30 (home-claude-tools) added `src/lib/claude-tools.json`, made by `npm run claude-tools`, and a test (tests/tools.spec.ts:40) that fails when that file is older than the newest released app.
- The app's 0.11.8 release dispatched the site's Pages workflow ("release", repository_dispatch). The test failed, so the site did not deploy 0.11.8. Open PR #31 failed for the same reason.
- The fix was by hand: download the 0.11.8 dmg, run `SPEC_STUDIO_APP=<mounted app> npm run claude-tools`, commit d4e0263.

Wanted:
- When the app or the relay releases, the site updates `claude-tools.json` itself and deploys, with no person in the loop.
- The script runs on the Mac (it needs `studio help` of the app bundle). Find the best place: for example, the app's Release workflow already builds the bundle, so it can run the script or write the data and send it with its dispatch; or the site's release job downloads the released dmg (the cask URL) on a macOS runner.
- The staleness test stays, as the guard for a release that the automation missed. Its message says what failed and how to fix it.
- When the commands, hooks or MCP tools of a release change, the home page section shows the new list after that release's deploy.

## Summary

The app release writes the site's tool data (`src/lib/claude-tools.json`) from the bundle that it just built, in the same commit as the changelog entry, so the site's push run passes and deploys. A relay release pings the site, and the site's Pages workflow refreshes the relay part of the data (the remote MCP tools) on its own, commits it, and deploys. The staleness test stays as the guard, and its message names the missed release and the one command that fixes it.

## Repos
- spec-studio-site (home): the `claude-tools` script gets a relay-only mode and a mode that fetches a released dmg; the Pages workflow refreshes the relay data on a release ping and on the hourly run; the staleness test gets a clear message (scripts/claude-tools.ts, .github/workflows/pages.yml, tests/tools.spec.ts:40).
- spec-studio (app): `scripts/release.sh` step 5 writes `claude-tools.json` from the new bundle in the changelog commit; `scripts/test-release.sh` covers it (scripts/release.sh "5. The changelog on the site").
- spec-studio-relay: no change. Its release already sends the `release` ping to the site (.github/workflows/release.yml "Ping the site").

## Scope

### In scope
- The app release writes the tool data in the same site commit as the changelog entry.
- The site refreshes the relay data (the `relay` version and the `mcp` list) when a newer relay release exists, on the release ping and on the hourly run, and deploys the result.
- `npm run claude-tools` can fetch a released dmg by version, so the fix by hand is one command.
- The staleness test message: what is stale, which release, and the command that fixes it.

### Out of scope
- A change to the home page section itself, or to which names it shows.
- A change to the relay's release workflow or its secrets.
- A macOS runner in the site's workflows.
- A staleness test for the relay part: the hourly refresh (R2.S2) is its guard.
- Data for releases before 0.11.8.

## Requirements

### R1 The app release writes the tool data
The app release writes `src/lib/claude-tools.json` from the bundle that it built, with the relay's newest release tag, and pushes it in the same site commit as the new `releases.json` entry.

#### R1.S1 A release updates both files in one commit
- Given the site's `claude-tools.json` is for app 0.11.8
- When the app release for v0.11.9 runs
- Then the site gets one commit "Spec Studio 0.11.9" that changes `src/lib/releases.json` and `src/lib/claude-tools.json`
- And `claude-tools.json` says `"app": "0.11.9"`, with the commands of the 0.11.9 bundle

#### R1.S2 The push run of that commit passes and deploys
- Given the release commit from R1.S1 is on the site's main
- When the Pages workflow runs for that push
- Then the staleness test passes
- And the site deploys, unless `waits-for` names a release that is not out

#### R1.S3 A failure of the tool data does not stop the release
- Given the `claude-tools` script fails in the release (for example, the relay clone fails)
- When the release reaches the changelog step
- Then the changelog commit still goes out, without the tool data
- And the release log prints a warning with the command that fixes it by hand

#### R1.S4 A new command reaches the home page
- Given the 0.11.9 bundle adds a `studio` command that the home section names
- When the 0.11.9 release deploys the site
- Then the home section counts and shows that command

### R2 The site refreshes the relay data on its own
When a relay release is newer than the `relay` version in `claude-tools.json`, the site's Pages workflow updates the `relay` version and the `mcp` list from that release's tag, keeps the app fields, commits the file to main, and deploys that commit.

#### R2.S1 A relay release updates the MCP tools
- Given `claude-tools.json` says `"relay": "0.10.0"`
- And relay v0.11.0 is released with one new MCP tool
- When the relay's `release` ping runs the site's Pages workflow
- Then main gets a commit "claude-tools: relay 0.11.0"
- And the same run deploys that commit, and the home section shows the new tool

#### R2.S2 The hourly run catches a lost ping
- Given relay v0.11.0 is released and its ping did not arrive
- When the hourly Pages run starts
- Then it makes the same commit and deploys it

#### R2.S3 Nothing to refresh
- Given `claude-tools.json` already has the newest relay version
- When a ping or the hourly run starts
- Then the workflow makes no commit and continues as before

#### R2.S4 No refresh on a pull request
- Given a pull request run of the Pages workflow
- When the relay data is older than the newest relay release
- Then the run does not commit and does not deploy
- And the next run on main refreshes the data

### R3 The staleness test stays and explains itself
The test fails when the data is older than the newest app in `releases.json`. Its message names the file, the version that it has, the release that it misses, and the command that fixes it.

#### R3.S1 The message for a missed app release
- Given `claude-tools.json` says `"app": "0.11.8"` and `releases.json` starts with 0.11.9
- When `npm test` runs
- Then the test fails with: `src/lib/claude-tools.json is for app 0.11.8, but app 0.11.9 is released. The app release writes this file; this time it did not. Fix: npm run claude-tools -- --app 0.11.9, then commit src/lib/claude-tools.json.`

#### R3.S2 Up to date
- Given `claude-tools.json` has the app version of the first entry of `releases.json`
- When `npm test` runs
- Then the staleness test passes

### R4 The fix by hand is one command
`npm run claude-tools -- --app <version>` downloads `Spec-Studio-<version>.dmg` from the site's GitHub Release, mounts it, writes the data from that bundle, and detaches it. With no `--app`, the script reads the installed app as today.

#### R4.S1 Fix a missed release
- Given app 0.11.9 is released and `claude-tools.json` is for 0.11.8
- When a person runs `npm run claude-tools -- --app 0.11.9` on a Mac
- Then `claude-tools.json` says `"app": "0.11.9"`
- And the dmg is detached and its download is deleted

#### R4.S2 A version with no release
- Given no Release v0.12.0 exists in the site repo
- When a person runs `npm run claude-tools -- --app 0.12.0`
- Then the script stops with "No Release v0.12.0 in spec-studio-app/site" and writes nothing

#### R4.S3 Relay data only
- Given a Linux machine with no app
- When the workflow runs `npm run claude-tools -- --relay-only`
- Then the script updates only `relay` and `mcp` from the newest relay tag, and keeps `app`, `commands` and `hooks`

## Edge cases
- A release run again for the same version: the tool data is the same, so the commit has only the changes that are new (`git_push_change` pushes nothing when nothing changed).
- The relay part of the app release reads the newest relay tag at release time; a relay release later is the job of R2.
- A relay refresh commit and an app release push at the same time: the workflow rebases its commit on main before the push, and tries once more on a conflict; when it still fails, the run fails, and the next hourly run tries again.
- The refresh commit by `GITHUB_TOKEN` does not start a new push run. The run that made it tests, builds and deploys it.
- A relay release whose `src/tools.ts` has no tools: the script stops and writes nothing (as today); the run fails and shows the script's message.
