# The concept

This change has no screen. It changes what the releases do, and the site's CI. The scenes show it in the order that you meet it.

## 1. An app release: the site gets both files in one commit

Today the app release pushes only `releases.json`, and the site's push run fails the staleness test. After the change, the release log of `v0.11.9` reads:

```
==> Publishing v0.11.9 to spec-studio-app/site
==> Adding 0.11.9 to the changelog and the tool data
Wrote src/lib/claude-tools.json: 34 studio commands (app 0.11.9), 4 hook commands, 21 remote MCP tools (relay 0.10.0).
==> Updating the cask
==> Pinging the site: app 0.11.9
==> Released Spec Studio 0.11.9
```

In the site repo:

```
$ git log --oneline -1 --stat
a1b2c3d Spec Studio 0.11.9
 src/lib/claude-tools.json | 3 ++-
 src/lib/releases.json     | 6 ++++++
```

The Pages run for that push passes the tests and deploys. The home section "What Spec Studio gives your coding agent" shows the commands of 0.11.9.

## 2. The release cannot write the tool data

When the script fails inside the release, the changelog still goes out, and the log says how to finish:

```
==> Adding 0.11.9 to the changelog and the tool data
claude-tools: The relay checkout has no v* tag: /tmp/…/relay
release: warning: the tool data was not written. The site does not deploy 0.11.9 until it is.
  Fix on a Mac, in the site repo: npm run claude-tools -- --app 0.11.9, then commit src/lib/claude-tools.json.
```

## 3. The staleness test catches it, with a clear message

```
$ npm test
  ✘ the tool data is not older than the newest released app
    src/lib/claude-tools.json is for app 0.11.8, but app 0.11.9 is released.
    The app release writes this file; this time it did not.
    Fix: npm run claude-tools -- --app 0.11.9, then commit src/lib/claude-tools.json.
```

## 4. The fix by hand is one command

```
$ npm run claude-tools -- --app 0.11.9
Downloading Spec-Studio-0.11.9.dmg from spec-studio-app/site…
Wrote src/lib/claude-tools.json: 34 studio commands (app 0.11.9), 4 hook commands, 21 remote MCP tools (relay 0.10.0).
```

## 5. A relay release: the site refreshes the MCP tools itself

The relay's release already pings the site. The Pages run of that ping now has a step before the tests:

```
Refresh the relay data
  claude-tools: relay 0.10.0 → 0.11.0, 21 → 22 remote MCP tools (app data kept).
  [main d4e5f6a] claude-tools: relay 0.11.0
```

Then the job starts a new Pages run on main ("Deploy the commit in a new run"), and this run stops. The new run tests, builds and deploys `d4e5f6a`. When the ping is lost, the hourly run does the same. When the data is current, the step prints "The relay data is current (0.11.0)." and commits nothing.

## What does not change
- The home section's look and the names that it shows.
- The staleness test stays, and still fails a run when the app data is old.
- The relay's release workflow and its secrets.
- The release gate and `waits-for`.
- The cask and the GitHub Release of the dmg.

## Decisions

### Where does the app's tool data get written?
- Options: in the app release, from the bundle that it just built, in the changelog commit; in a new macOS job of the site, which downloads the released dmg after the ping.
- Recommended: in the app release, because the bundle is already there, the push run of the changelog commit passes at once (no red run and no failed PR in between), and the site needs no macOS runner.
- Answer: in the app release, from the bundle that it just built, in the changelog commit.

### Which text does the staleness test print?
- Options: the file, its version, the missed release and the fix command, as in scene 3; a short line with the fix command only.
- Recommended: the file, its version, the missed release and the fix command, because the person who sees the red run must know what failed and how to fix it (the description asks for both).
- Answer: the file, its version, the missed release and the fix command (from the description).
