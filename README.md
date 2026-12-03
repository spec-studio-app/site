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
