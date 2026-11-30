# Plan: The app video and guides for 0.8

## Approach

One repo changes: the site. The change has two independent parts, the guides and the app video. The guides go first, because they are text and tests only. The video follows.

**The guides.** `src/guides/backend-plugins.md` keeps its slug, so the URL `/guides/backend-plugins/` and the share card stay. Its title becomes "The built-in store", and its text follows the app's 0.6.0 release notes (`src/lib/releases.json`): the app and the `studio` command keep each spec's state and history in a store inside the app, in the data folder `~/Library/Application Support/Spec Studio/backend/json`. No plugin process starts. Settings > Backend shows the recording settings and the data folder. The History button and the scrubber stay. The sections about the Temporal plugin, the plugin choice and the data move go. `src/guides/backends.md` loses "Share the store with the Mac" (the Mac has no plugin-temporal now). `src/guides/app.md` says that areas and collections are in the built-in store on your Mac. `npm run share-cards` renders the share card again with the new title.

**The footage.** Every still is a capture of the actual app (a decision of the spec). The test copy is built from the app repo at the `v0.8.0` tag with `scripts/bundle.sh`, into `try/marketing`. The data is the demo data of `scripts/shots/demo-areas`: the repos `notes`, `notes-web` and `notes-sync` in `/Users/Shared/spec-studio-demo`, three areas and two collections. `demo-areas` gets more demo data: a view with a rule (for the rule editor) and the demo collections pinned as views. For benches and messages, `./launch ... sessions` starts real Claude sessions in the test copy (with no `sessions` argument, `launch` sets `SPEC_STUDIO_NO_SESSIONS=1`). A new script, `scripts/shots/shoot-benches`, selects the `notes` repo bench and the "Notes app" area bench, and takes each window. For the message scene, the demo spec `open-count` runs `studio send --to bench "<text>"` in its session, and the `notes` repo bench shows the message and its triage. The same script takes those windows. Each shot goes to WebP with `cwebp -q 82 -resize 1600 0`, as the shots README says.

**The video.** `video/project.mjs` gets the narration of the spec's scene table, scene 09 "Views and collections", the new scenes 10 "Benches" (critter `files`) and 11 "Sessions talk" (critter `envelope`), and the renumbered scenes 12 to 14. Scenes with stills in turn get their times from `silencedetect` on the new voice, as the comment of scene 09 says. The old stills `priority`, `areas-folded` and `project-view` go. The build, the frame check, the contact sheets and `publish.sh` run as `video/README.md` says. Then `src/lib/videos.ts` gets the new size and caption.

Why stills, not clips: the current video is stills with a slow move, and the new scenes match that style. A clip is more work and adds size; the video must stay under 40 MB (`tests/video.spec.ts`).

## Repos
| Repo | Why it changes | Merge order |
|---|---|---|
| spec-studio-site | The guides, the shot scripts, the stills, the video and its tests | 1 |

## Steps
1. spec-studio-site: rewrite `src/guides/backend-plugins.md` as "The built-in store", remove "Share the store with the Mac" from `src/guides/backends.md` and every link to its anchor, change the store sentences of `src/guides/app.md`, render the share card again, and update `tests/guides.spec.ts` (the title and the test of the backend guide). Covers R5.
2. spec-studio-site: `scripts/shots/`: more demo data in `demo-areas` (a view with a rule, collections as pinned views), the new script `shoot-benches` for the bench and message windows with real Claude sessions, and the README (the new stills, how the sessions start, and no old notes about `areas-folded` and `project-view`). Covers R3, R4.
3. spec-studio-site: build the test copy of 0.8 and take the stills of scenes 01 to 12 in TokyoNight Storm (and `theme-day` in TokyoNight Day). Put them in `video/stills/`, remove `priority`, `areas-folded` and `project-view`, and check each still for private names and home-folder paths. Covers R1, R3, R4.
4. spec-studio-site: `video/project.mjs`: the new narration and titles, the scenes 09 to 11, the renumbered scenes, and the times from `silencedetect`. `video/README.md`: the new scene list. Covers R2, R3.
5. spec-studio-site: build the video, run `node video/check-frames.mjs video`, read every contact sheet, then `video/publish.sh`. Set the size and the caption in `src/lib/videos.ts`, and add the tests of the narration and the length to `tests/video.spec.ts`. Covers R1, R2, R4, R6.

## Tests
- R1.S1: read every frame of the contact sheets (`python3 -I video/contact-sheet.py video/build/spec-studio.mp4 <scratch>`): each app frame has the rail and two-line rows, and no Priority panel, Projects or Collections section. Record the result in the PR.
- R1.S2: `node video/check-frames.mjs video` passes (and `publish.sh` runs it again).
- R2.S1: a test in `tests/video.spec.ts` reads `video/project.mjs` as text: the narration of `02-new` contains "stops at the Spec gate".
- R2.S2: a test in `tests/video.spec.ts`: no `narration`, `title` or `subtitle` string in `video/project.mjs` contains "Priority panel", "project" or "plugin".
- R2.S3: `ffmpeg -i video/build/audio/09-views.mp3 -af silencedetect=n=-35dB:d=0.15 -f null -`; the times in `project.mjs` are within 0.3 s of the words (less the 0.6 s crossfade), written in the scene's comment.
- R3.S1: the contact sheet of scene 10 shows the repo bench, the area bench and the dimmed sidebar with the reach line.
- R3.S2: the contact sheet of scene 11 shows `studio send` in one session and the message in the other.
- R4.S1: read every frame of the contact sheets for private names, account names and home-folder paths; also `tests/video.spec.ts` keeps its checks of the poster, the captions and the size.
- R5.S1: `tests/guides.spec.ts`: `/guides/backend-plugins/` has the title "The built-in store", contains the data folder path and "Settings > Backend", and has no "plugin-temporal", "Use This Plugin" or "Move My Data". `/guides/app/` has no "backend plugin". `tests/backends.spec.ts` keeps its checks of the relay plugins.
- R5.S2: `tests/links.spec.ts` with `/guides/backend-plugins/` added to its pages, and a check that no guide links to `#share-the-store-with-the-mac`.
- R6.S1: a test in `tests/video.spec.ts`: the last cue of `static/video/spec-studio.vtt` ends at or before 226 s (the old video is 196 s), and the size in `videos.ts` matches the file (the test that exists).

## Risks
- The test copy of 0.8 shows no folded area or empty states that the stills need: the stills take what the real app shows, and the narration names only what the stills show.
- The real Claude sessions in the test copy can show a private name (a gh account, a path). `launch` keeps the support folder in `/Users/Shared`; each still is checked before it goes in, and a bad still is cropped or taken again.
- The voice of the new narration is longer than planned, and the video goes over 226 s: shorten the narration of scenes 10 and 11 first.
- The size of the MP4 goes over 40 MB: `publish.sh` already sets the bitrate; if needed, lower the zoom moves, which cost the most bits.
