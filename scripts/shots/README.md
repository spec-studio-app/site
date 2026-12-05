# Screenshots and clips of the app

These scripts make the stills and screen clips of the app video (`video/stills/`, `video/clips/`). Every still is a capture of the actual app: a test copy of Spec Studio with demo data only. Most figures of the guides are live SVG prototypes (`src/lib/protos/`). The only guide still is the sidebar still (`static/shots/`, see "The sidebar still of the guides" below).

## The test copy

1. Build the test copy from the app repo at the release tag, into its own folder: `git archive v0.11.0 | tar -x -C "$TRY/src"`, copy `Vendor/` from the app's checkout, then `OUT="$TRY" ./scripts/bundle.sh` in `$TRY/src`. `TRY` is `~/Library/Caches/Spec Studio/try/video-0-8` for the 0.11 video. Each script reads `TRY`.
2. `swiftc -O -o windows windows.swift` (lists the window IDs of a process) and `swiftc -O -o input input.swift` (real mouse and key events). Git ignores both binaries.

## The demo data

`./demo-review` makes all the demo data of the video, never in your own folders and never in the shared notes demo (`/Users/Shared/spec-studio-demo/notes`):

- `$DEMO` (default `/Users/Shared/spec-studio-demo/v0.11`): a local clone of `spec-studio-app/notes-demo` with the demo spec `open-count` in Check, its worktree `notes-open-count`, its run files, and its real Claude conversation (copied to the clone's Claude project folder, so the app resumes it, idle, with its history). The clone cannot push.
- The support folder `$SUPPORT` (default `$TRY/support-review`), made with `./demo-areas`: the repos `notes-web` and `notes-sync` with their demo specs, three areas and two collections.
- `concept.md` and `result.md` of `open-count`, and a real screenshot of the built notes page (`notes-shot.mjs`, with Playwright and demo notes in localStorage).

Run it again to start from the same data. `./demo-review review` moves `open-count` to Review, for the Result still. It runs `studio approve` with a stub `gh`, so the demo PR on GitHub stays a draft.

## The stills of the video

1. `./demo-review`
2. `./launch "TokyoNight Storm" "$TRY/support-review" sessions -selectedView builtin-active` opens the copy at 1280×800 on `open-count`, with its Claude session. Wait about 25 seconds, until the session shows its history. Then `./cap -x -o -l <window id> "$PWD/shots/window.png"` (`./windows $(cat try.pid)` gives the window ID).
3. `./shoot ""` points the reader at spec, concept, plan, build, changes and check with `studio focus`, and takes the window each time.
4. `new`: the New Spec sheet. Press ⌘N in the test copy yourself (a scripted ⌘N opens the sheet off screen in 0.11.0), then `./cap -x -o -l <window id> "$PWD/shots/new.png"`. The window capture includes the sheet. The sheet of 0.11.0 takes no typing or clicks, so the still shows it empty, in Autopilot.
5. `./demo-review review`, launch again as in step 2, then `./shoot "" result:result`.
6. `./restore`.
7. Convert each still: `cwebp -q 82 -resize 1600 0 shots/<name>.png -o ../../video/stills/<name>.webp`.

Before a still goes in, check every frame for a private repo, spec or session name, an account name, or a path in a home folder.

`cap` takes an ABSOLUTE output path. `cap` and `rec` start `screencapture` and `ffmpeg` through Ghostty, because macOS refuses a capture from a Claude session inside Spec Studio, and Ghostty has the Screen Recording permission. A capture of a screen area shows the Ghostty window that runs it: capture a window (`-l <id>`).

Keys and menus work the same way: `./press <key> <modifier...>` and `./ui <file.applescript>` run `osascript` through Ghostty, which has the Accessibility permission. In a script for `./ui`, `PID` is the test copy's pid.

## The settings of the installed app

The test copy shares its settings store with the installed app. `launch` saves the keys that the test copy writes (the selected spec, the window frame, the sidebar panel, the reader tab) on its first run. When you are done, run `./restore`: it quits the test copy and puts those keys back.

## Clips for the video

`./rec 26 ../../video/clips/stages.webm` records a WebM, which `video/stage.html` plays. An `.mp4` is H.264, which the recorder's Chromium cannot play: convert it with `ffmpeg -i in.mp4 -c:v libvpx-vp9 -b:v 3M -an out.webm`.

## The sidebar still of the guides

The guide still `areas-sidebar` (the sidebar with the rail and a view) comes from the app itself, from a fixture with no real repo: in the app repo, run `SPEC_STUDIO_NO_SESSIONS=1 SPEC_STUDIO_SUPPORT=<empty folder> .build/debug/SpecStudio --sidebar-shots <folder> "TokyoNight Storm" "TokyoNight Day"`. It writes the sidebar of each view at 680 × 1400 (2× scale). Convert `sidebar-dark-active.png` with `cwebp -q 90` to `static/shots/areas-sidebar-dark.webp`. In 0.11.0 the light pass crashes (exit 139), so run it again with `"TokyoNight Day" "TokyoNight Day"`: its first pass draws the light sidebar into `sidebar-dark-active.png`, which goes to `static/shots/areas-sidebar.webp`.
