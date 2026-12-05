# Plan: The app video and guides for 0.11

## Approach

One repo changes: the site. The change has two independent parts: the guides, and the app video. The guides go first, because they are text and tests only. The video follows.

**The guides.** Each fact comes from the app at `v0.11.0`: `docs/state-format.md` and the release notes in `src/lib/releases.json`.
- `src/guides/app.md` gets new sections, in the order a reader meets them after the views:
  - **Benches**: a Claude session for a repo, an area, a view or the Workspace. The reach of each, the dimmed sidebar, and messages with `studio send`.
  - **Link more repos**: `studio repo link` from any session.
  - **References**: `studio reference add|update|remove|list`, the chips in the status strip, and the References section (⌘9).
  - **Token spend**: in History.
  - **The harness**: Settings > Agent. The default harness of new specs and benches, and the harnesses of the review finders and voters.

  The views part changes too: "Active" becomes "All", and the built-in views show no empty state. Each mention of the old Priority panel goes, and the built-in Priority view keeps its name. The text about areas and collections names the built-in store.
- `src/guides/backend-plugins.md` keeps its slug, so the URL and the share card stay. Its title becomes "The built-in store". Its text says:
  - The app keeps each spec's state and history in its data folder, `~/Library/Application Support/Spec Studio/backend/json`.
  - No plugin process starts.
  - Settings > Backend shows the data folder and the recording settings.
  - History and the scrubber stay.
- `src/guides/backends.md` loses "Share the store with the Mac".
- `src/guides/relay.md` loses its link to that section, and says "bench" in place of "desk".
- `npm run share-cards` renders the share card again.

**The footage.** Every still is a capture of the actual app (a decision of the spec).
- The test copy comes from the app repo at `v0.11.0` with `scripts/bundle.sh`, into `try/marketing`.
- The data is the notes demo (`/Users/Shared/spec-studio-demo/notes`, the demo spec `open-count`) and the demo data of `scripts/shots/demo-areas`.
- The Concept and the Result need demo data that `open-count` does not have. A new script, `scripts/shots/demo-review`, does these things:
  1. It copies the support folder of the test copy to `$TRY/support-review`, so the original stays as it is.
  2. It writes a short `concept.md` (a walkthrough and two answered decisions) and a `result.md` (each scene beside the build) into the docs of `open-count`, in its worktree `/Users/Shared/spec-studio-demo/notes-open-count`. It commits them on `spec/open-count`. The demo PR is a draft in `spec-studio-app/notes-demo`, and the script does not push.
  3. For the Review still, it moves the copy's `open-count` to Review with `studio approve --force "demo data"`.
- `shoot` gets the new reader sections: spec, concept, plan, build, changes, check, result.
- No Claude session needs to run, so `launch` runs with no `sessions`. `shoot-benches` and the two demo sessions of the old plan are not needed.
- Each shot goes to WebP with `cwebp -q 82 -resize 1600 0`.

**The video.**
- `video/project.mjs` gets the narration and titles of the spec's scene table: 00 intro, 01 One window, 02 Describe the change, 03 Spec, 04 Plan, 05 Build, 06 Check, 07 Review, 08 outro, 09 end. The critters stay: `check` for Check, `handover` for Review.
- The scenes `06-shell`, `09-areas` and `10-themes` go, and so do their stills: `shell-tests`, `shell-studio`, `areas-sidebar`, `areas-folded`, `project-view`, `theme` and `theme-day`. `priority` goes too.
- Each scene with stills in turn gets its times from `silencedetect` on the new voice, written in a comment, as scene 09 did.
- The build, the frame check, the contact sheets and `publish.sh` run as `video/README.md` says. The voice and the music come from `demo-video-tool` (`MUSIC` is the bed that the last build used).
- `src/lib/videos.ts` gets the new size and the caption "Spec Studio in 2½ minutes: the window, the three modes and the five stages, from a spec to a reviewed pull request."

Why a copy of the support folder: the stills need a spec in Review, and the notes demo's `open-count` must stay in Check for later shots. A copy changes nothing that other specs use.

## Repos
| Repo | Why it changes | Merge order |
|---|---|---|
| spec-studio-site | The guides, the shot scripts, the stills, the video and its tests | 1 |

## Steps
1. spec-studio-site: the built-in store. Rewrite `src/guides/backend-plugins.md` as "The built-in store". Remove "Share the store with the Mac" from `src/guides/backends.md`, and its links in `src/guides/relay.md` and `backend-plugins.md`. Render the share card again. Update `tests/guides.spec.ts` (the title list and the test of the backend guide). Covers R5.
2. spec-studio-site: `src/guides/app.md` and `src/guides/relay.md`. Add the sections Benches, Link more repos, References, Token spend and The harness. Use "All" in place of "Active". Remove the old Priority panel. Name the built-in store for areas and collections. Use "bench" in place of "desk" in `relay.md`. Add tests to `tests/guides.spec.ts`. Covers R6, R5.
3. spec-studio-site: `scripts/shots/`. Add the new script `demo-review`, and the new sections in `shoot`. Update the README: the 0.11 test copy, `demo-review`, and no notes on `areas-folded` and `project-view`. Covers R1, R4.
4. spec-studio-site: build the test copy of `v0.11.0` and take the stills of scenes 01 to 07 in TokyoNight Storm. Put them in `video/stills/`, and `git rm` the stills that no scene uses. Check each still for private names and home-folder paths. Covers R1, R4.
5. spec-studio-site: `video/project.mjs` gets the new scenes, narration, titles and times. `video/README.md` gets the new scene list. Covers R2, R3.
6. spec-studio-site: build the video, run `node video/check-frames.mjs video`, read every contact sheet, and run `video/publish.sh`. Set the size and the caption in `src/lib/videos.ts`. Add the tests of the narration, the scenes and the length to `tests/video.spec.ts`. Covers R1, R2, R3, R4.

## Tests
- R1.S1: read every frame of the contact sheets (`python3 -I video/contact-sheet.py video/build/spec-studio.mp4 <scratch>`). Each app frame has the rail and two-line rows, and no frame has the Priority panel, Projects or Collections. Record the result in the PR.
- R1.S2: `node video/check-frames.mjs video` passes, and `publish.sh` runs it again.
- R1.S3: each still in `video/stills/` comes from `scripts/shots/shoot` or `./cap` on the test copy. The README names the command for each still, and a test in `tests/video.spec.ts` checks that each still that `project.mjs` uses exists, and that no other still is in the folder.
- R2.S1: a test in `tests/video.spec.ts` reads `video/project.mjs` as text. The narration of `02-new` contains "stops at the Spec gate".
- R2.S2: a test in `tests/video.spec.ts`. No `narration`, `title` or `subtitle` string in `video/project.mjs` contains "Priority panel", "project", "plugin", "Merge" or "three verifiers".
- R2.S3: run `ffmpeg -i video/build/audio/<scene>.mp3 -af silencedetect=n=-35dB:d=0.15 -f null -` for each scene with stills in turn. The times in `project.mjs` are within 0.3 s of the words, less the 0.6 s crossfade. The comment of each scene records the times.
- R3.S1: a test in `tests/video.spec.ts`. The scene names of `project.mjs`, in order, are `00-intro`, `01-window`, `02-new`, `03-spec`, `04-plan`, `05-build`, `06-check`, `07-review`, `08-outro` and `09-end`.
- R3.S2: a test in `tests/video.spec.ts`. The last cue of `static/video/spec-studio.vtt` ends at or before 150 s. The size test checks the size in `videos.ts` against the file, and the caption test now checks for "five stages" in place of "areas and projects".
- R4.S1: read every frame of the contact sheets for private names, account names and home-folder paths. `tests/video.spec.ts` keeps its checks of the poster, the captions and the size.
- R5.S1: `tests/guides.spec.ts`. `/guides/backend-plugins/` has the title "The built-in store", and contains the data folder path and "Settings > Backend". It has no "plugin-temporal", "Use This Plugin" or "Move My Data". `/guides/app/` has no "backend plugin". `tests/backends.spec.ts` keeps its checks of the relay plugins.
- R5.S2: `tests/links.spec.ts` with `./guides/backend-plugins/` added to its pages. A test checks that no guide links to `#share-the-store-with-the-mac`.
- R6.S1: `tests/guides.spec.ts`. `/guides/app/` has the headings "Benches" and "Link more repos", and contains `studio repo link` and the four kinds of bench.
- R6.S2: `tests/guides.spec.ts`. `/guides/app/` has the heading "References", and contains `studio reference add` and "⌘9".
- R6.S3: `tests/guides.spec.ts`. `/guides/app/` has the headings "Token spend" and "The harness", and contains "Settings > Agent".
- R6.S4: `tests/guides.spec.ts`. `/guides/app/` names the view "All", has no "Priority panel" and no "**Active** (the default)", and still names the Priority view. `/guides/relay/` has no "desk".

## Risks
- The test copy of `v0.11.0` reads the old demo data in a new way, for example with no parts for each repo in Check: the stills show what the real app shows, and the narration names only what the stills show.
- `demo-review` writes to the shared demo repo. It commits only on `spec/open-count`, never pushes, and the README says how to undo it with `git reset`.
- The new narration is longer than planned, and the video goes over 150 s: shorten the narration of Spec and Check first.
- The MP4 goes over 40 MB: a shorter video makes this less likely. If needed, use fewer zoom moves, because they cost the most bits.
