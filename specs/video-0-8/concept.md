# The concept

This change has no screen to click. A visitor watches the app video and reads the guides. Below: the video and the guides before and after.

## The app video

1. A visitor opens the launch page and clicks play on the app video. The caption under it says: "Spec Studio in 3 minutes: the window, the five stages, the three modes, the review, views, benches and sessions that talk."
2. **01 One window.** Before: the old sidebar, one line for each spec. After: the rail of views at the left edge, the Active view, and two lines for each spec row. The demo repos only: `notes`, `notes-web` and `notes-sync`.
3. **02 Describe the change.** Before: "Autopilot goes to reviewed draft pull requests with no question in between." After: "Autopilot writes the spec, stops at the Spec gate for your approval, then goes to reviewed draft pull requests."
4. **03 Spec.** After: the spec, then the Concept tab beside it, with the walkthrough and the decision cards. The narration says that Claude writes the requirements and the concept, and that you answer each open decision.
5. **04 to 06 Plan, Build, Shell.** The same narration. The stills show the new sidebar.
6. **07 Check.** Before: "Three verifiers vote on each finding." After: "Two verifiers vote on each finding, and a third breaks a tie." The still shows the Check panel with one part for each repo.
7. **08 Over to you** (subtitle "Then Review, when you say so"). Before: the Priority panel and "In Merge". After: the turn strip, the Priority view on the rail (the view, not the old panel), and the Result in the Review stage: the built feature beside the concept.
8. **09 Views and collections** (was "Areas and projects"). Areas with their colors, the rule editor of a view, a collection view, and a spec that waits for another spec.
9. **10 Benches** (new, the `files` critter). A repo bench, a view bench under its view header, and the reach of the selected bench in the sidebar.
10. **11 Sessions talk** (new, the `envelope` critter). The session of the demo spec `open-count` runs `studio send --to bench`. The `notes` repo bench shows "Message from open-count (via Spec Studio …)" and triages it.
11. **12 Your colors, 13 outro, 14 end.** As before, with the new sidebar in the stills.

The video is at most 30 seconds longer than now. The contact sheet shows no private repo, spec, session, account or home-folder path.

## The guides

| Guide | Before | After |
|---|---|---|
| `/guides/backend-plugins/` | "Backend plugins": plugin-json built in, plugin-temporal with Homebrew, choose a plugin in Settings. | Same URL, new title "The built-in store": the app keeps each spec's state and history in files in its data folder. Settings > Backend shows the recording settings and the data folder. No plugin to choose. |
| `/guides/backends/` | Relay backends, and "Share the store with the Mac". | Relay backends only. The section about the Mac goes. |
| `/guides/app/` | "Areas and collections are in the backend plugin." | "Areas and collections are in the built-in store, on your Mac." |

## What does not change

- The relay video, and the relay guide except the one sentence that links to the removed section about the Mac.
- The critters and the theme of the video.
- Scenes 00, 13 and 14, and the narration of scenes 04 to 07 and 12.
- The URLs of all guides.

## Decisions

### Which scenes change, and how long is the video?
- Options: keep about the current length, remake the old scenes, and add benches and messages; make a longer video with all new features.
- Recommended: keep about the current length, because a short video keeps the visitor to the end.
- Answer: keep about the current length; add benches and sessions that talk; leave out pause and archive, recording, the history scrubber and the usage ring (from the earlier interview, 2026-11-30).

### Does the relay video change?
- Options: no change; make it again too.
- Recommended: no change, because the relay changes later with the app spec `temporal-store`.
- Answer: no change (from the earlier interview).

### Where does the footage come from?
- Options: demo data only; real repos.
- Recommended: demo data only, because no private name may show.
- Answer: demo data only: the test copy with the demo repos, or the app's `--sidebar-shots` fixture (from the earlier interview).

### Which critters do the new scenes use?
- Options: the critters that exist; new critters.
- Recommended: the critters that exist, because new art is out of scope.
- Answer: `files` for benches, `envelope` for messages (from the earlier interview).

### What happens to the Backend plugins guide?
- Options: keep the URL, rewrite the page as "The built-in store"; remove the page, put the store in the app guide, and redirect the URL there; remove the page and redirect to the relay backends guide.
- Recommended: keep the URL, rewrite the page as "The built-in store", because old links and the share image keep working.
- Answer: keep the URL, rewrite the page as "The built-in store".

### How much longer can the video be?
- Options: at most 30 seconds longer; no longer than now.
- Recommended: at most 30 seconds longer, because two new scenes need about 25 seconds.
- Answer: at most 30 seconds longer.

### Where do the stills of benches and messages come from?
- Options: a test copy with two demo Claude sessions that really send a message; the app's fixture with demo data, said in `scripts/shots/README.md`.
- Recommended: a test copy with two demo Claude sessions, because the stills then show the real app; the fixture is the fallback.
- Answer: captures of the actual app: a test copy with demo repos and two demo Claude sessions that really send a message. The video is never a mock or an SVG animation; the SVG animations belong to the site's pages.

### Which version must the video and the guides show?
- Options: Spec Studio 0.11; Spec Studio 0.8.
- Recommended: Spec Studio 0.11, because 0.8 is three releases old, and Review replaced Merge.
- Answer: Spec Studio 0.11 (2026-12-04, after the app moved on during the run).
