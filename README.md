# site
Spec Studio launch page and public releases

## The site waits for releases

The site deploys at each push to main (`.github/workflows/pages.yml`). A guide that describes an app or relay feature before its release names that release in `waits-for`, at the repo root:

```text
app 0.10.0
relay 0.10.0
```

The Pages workflow deploys main only when each named version, or a higher one, is released. App releases are the Releases of this repo; relay releases are the Releases of `spec-studio-app/relay`. Until then the workflow runs the tests and skips the deploy, and its summary says "The deploy waits for app 0.10.0 (newest: 0.9.0)". Every change on main waits with it, so the live site never runs ahead of a release.

- A PR merges at any time. Its workflow summary says what the deploy will wait for after the merge.
- The app and relay releases send a `release` event to this repo, so the deploy goes out a few minutes after the release. An hourly run deploys if an event is lost.
- A line that the gate cannot read (an unknown product, a version that is not `X.Y.Z`) fails the workflow, and nothing deploys.
- Remove a line when you no longer want to wait for it. A line that is released can stay: it never holds the site again.

`GITHUB_TOKEN=$(gh auth token) node scripts/release-gate.mjs line spec-studio-app/app` prints the line for the next app release (the next patch version after the newest release or version tag). It needs a token that reads the private app repo; without one it stops with an error. Spec Studio adds it when a spec changes the app and the site together. `npm run test:gate` runs the tests of the gate.

## The tool data

The home section "What Spec Studio gives your coding agent" reads `src/lib/claude-tools.json`: the `studio` commands, the hook commands and the remote MCP tools. `scripts/claude-tools.ts` writes it. Nobody runs it by hand after a release:

- The app release (`scripts/release.sh` in the app repo) runs it against the bundle that it just built, in the same commit as the changelog entry.
- A relay release pings this repo. The Pages workflow's `refresh` job (and the hourly run, for a lost ping) runs it with `--relay-only`, commits the new MCP tools to main, and deploys that commit.

`tests/tools.spec.ts` fails when the file is older than the newest app in `src/lib/releases.json`: a release missed it. Fix it on a Mac:

```
npm run claude-tools -- --app 0.11.9
git commit -m "claude-tools: app 0.11.9" src/lib/claude-tools.json
```

`--app <version>` downloads that release's dmg from this repo's Releases and reads the app in it, with a fresh clone of the public relay (unless `RELAY_REPO` is set). With no flag, the script reads `/Applications/Spec Studio.app` (or `SPEC_STUDIO_APP`).
