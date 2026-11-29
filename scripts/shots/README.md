# Screenshots and clips of the app

These scripts make the screen clips and stills of the video (`video/clips/`, `video/stills/`) from a test copy of Spec Studio with the demo repo `spec-studio-app/notes-demo` (cloned to `/Users/Shared/spec-studio-demo/notes`, so no home folder name shows). Most figures of the guides are live SVG prototypes (`src/lib/protos/`). The only guide still is the sidebar still (`static/shots/`, see "Areas and collections" below).

1. Build the test copy from the app repo: `OUT="$HOME/Library/Caches/Spec Studio/try/marketing" ./scripts/bundle.sh`.
2. Make its support folder with only the demo repo: `support/repos.json` with `[{"path": "/Users/Shared/spec-studio-demo/notes"}]`.
3. `swiftc -O -o windows windows.swift` (lists the window IDs of a process).
4. `./launch "TokyoNight Storm" <support folder> sessions [-key value ...]` opens the copy at 1280×800 with a theme, on the demo spec. Its arguments override the theme and the window for this run; see "The settings of the installed app" below.
5. `./shoot -dark` (or `./shoot ""` with a light theme such as "TokyoNight Day") points the reader at each section with `studio focus` and takes each window.
6. `./rec <seconds> <file.mp4>` records the window's area with ffmpeg.
7. Convert each still to WebP (see "What a person does" below).

`cap` and `rec` start `screencapture` and `ffmpeg` through Ghostty, because macOS refuses a capture from a Claude session inside Spec Studio, and Ghostty has the Screen Recording permission.

Keys and menus work the same way: run `osascript` through Ghostty, which has the Accessibility permission. Bring the test copy to the front by its pid (`set frontmost of (first process whose unix id is <pid>) to true`), then press keys (⌃⌘T for the shell, ⌃⌘2 for Priority, ⌘N for the New Spec sheet) or click a menu item (`click menu item "Settings…" of menu 1 of menu bar item 2 of menu bar 1 of …`). A click does not focus a text field: set `focused` of the field through Accessibility, then type. A capture with `-l <sheet window id>` includes the window behind the sheet.

Before a shot or a clip goes in, check every frame for a private repo, spec or session name, an account name, or a path in a home folder.

## The settings of the installed app

The test copy shares its settings store with the installed app. `launch` saves the keys that the test copy writes (the selected spec, the window frame, the sidebar panel, the reader tab) on its first run. When you are done, run `./restore`: it quits the test copy and puts those keys back.

## Clips for the video

`./rec 26 ../../video/clips/stages.webm` records a WebM, which `video/stage.html` plays. An `.mp4` is H.264, which the recorder's Chromium cannot play: convert it with `ffmpeg -i in.mp4 -c:v libvpx-vp9 -b:v 3M -an out.webm`.

## What a person does

`first-open` needs a support folder with no repo (`./launch <theme> <empty folder>`). `new-spec` needs ⌘N and `settings-relay` needs ⌘, in the test copy, then `./cap -x -o -l <window id> shots/<name>.png`. Convert every shot with `cwebp -q 82 -resize 1600 0 shots/<name>.png -o ../../video/stills/<name>.webp`.

## Areas and collections

The stills of areas and collections (`static/shots/` for the guides, `video/stills/` for the video) use their own demo data, never your support folder. Set `TRY` to the folder of the test copy when it is not `try/marketing`, for each script below and for `launch` (`launch` reads the same variable).

1. `./demo-areas` makes the support folder `$TRY/support-areas`: two more demo repos (`/Users/Shared/spec-studio-demo/notes-web` and `notes-sync`, local git repos with demo specs), three areas ("Notes app", "Website" and "Sync"), the demo collections "Shared lists" and "Website launch", and a spec that waits for another spec. Run it again to start from the same data.
2. `./shoot-areas "TokyoNight Day" ""` and `./shoot-areas "TokyoNight Storm" -dark` take `areas-folded` into `shots/`. The test copy starts no Claude session, so the script hides the empty Claude pane with Hide Claude (⌃⌘C), through `./press`. Since views came, the app keeps an area open while one of its specs needs you (the demo Website area has one), so this still no longer shows a folded area with its badge. Keep the old `video/stills/areas-folded.webp`, which the narration "Fold an area, and it shows how many specs need you" describes, until the video gets new narration.
3. `./restore`.
4. Convert with `cwebp -q 82 -resize 1600 0` to `video/stills/<name>.webp`.

The guide still `areas-sidebar` (the sidebar with the rail and the Active view) comes from the app itself, from a fixture with no real repo: in the app repo, run `SPEC_STUDIO_NO_SESSIONS=1 SPEC_STUDIO_SUPPORT=<empty folder> .build/debug/SpecStudio --sidebar-shots <folder> "TokyoNight Storm" "TokyoNight Day"`. It writes the sidebar of each view at 680 × 1400 (2× scale). Convert `sidebar-light-active.png` and `sidebar-dark-active.png` with `cwebp -q 90` to `static/shots/areas-sidebar.webp` and `areas-sidebar-dark.webp`.

The `project-view` still (`video/stills/project-view.webp`) is from the time of projects. Only the video uses it now, until the video gets new narration.
