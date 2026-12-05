# The concept

This change has no screen to click. A visitor watches the app video and reads the guides. Below: the video and the guides before and after.

## The app video

1. A visitor opens the launch page and clicks play on the app video. The caption under it says: "Spec Studio in 2½ minutes: the window, the three modes and the five stages, from a spec to a reviewed pull request." The video is about 50 seconds shorter than before.
2. **01 One window.** Before: the old sidebar, one line for each spec. After: the rail of views at the left edge, the All view, two lines for each spec row, and the turn strip. The demo repos only: `notes`, `notes-web` and `notes-sync`.
3. **02 Describe the change.** Before: "Autopilot goes to reviewed draft pull requests with no question in between." After: "Autopilot writes the spec, stops at the Spec gate for your approval, then goes on to reviewed draft pull requests."
4. **03 Spec.** After: the spec, then the Concept tab beside it, with the walkthrough and the decision cards. The narration says that Claude writes the requirements and the concept, and that you answer each open decision.
5. **04 Plan, 05 Build.** The same narration. The stills show the new sidebar.
6. **06 Check.** Before: "Three verifiers vote on each finding." After: "Two verifiers vote on each finding, and a third breaks a tie." The still shows the Check panel with one part for each repo.
7. **07 Review** (was "Over to you"). Before: the Priority panel and "In Merge". After: the Result in the Review stage, with the built feature beside each scene of the concept. "It works through the reviewers' comments with you, and merges when you say so."
8. **Outro and end.** "The guides show the rest: views, benches, references and more."

The scenes "A shell beside Claude", "Areas and projects" and "Your colors" are gone. The contact sheet shows no private repo, spec, session, account or home-folder path.

## The guides

| Guide | Before | After |
|---|---|---|
| `/guides/app/` | No benches, references, token spend or harness. The default view is "Active". Areas and collections "are in the backend plugin". | New sections: **Benches** (repo, area, view and Workspace benches, and their reach) with **Link more repos** (`studio repo link`); **References** (`studio reference add`, the chips in the status strip, the References section, ⌘9); **Token spend** in History; **The harness** (Settings > Agent: the default harness, and the harnesses of the review finders and voters). The default view is "All", and the built-in views show no empty state. Areas and collections are in the built-in store, on your Mac. |
| `/guides/backend-plugins/` | "Backend plugins": plugin-json built in, plugin-temporal with Homebrew, choose a plugin in Settings. | Same URL, new title "The built-in store": the app keeps each spec's state and history in its data folder. Settings > Backend shows the recording settings and the data folder. No plugin to choose. |
| `/guides/backends/` | Relay backends, and "Share the store with the Mac". | Relay backends only. The section about the Mac goes. |
| `/guides/relay/` | "desk", and a link to "Share the store with the Mac". | "bench" (for example `studio send --to bench`), and no link to the removed section. |

## What does not change

- The relay video.
- The critters and the theme of the video.
- The intro and the end card. The narration of Plan and Build.
- The text about the Concept, the Result and the Review stage in `app.md` and `get-started.md` (site #24).
- The URLs of all guides.

## Decisions

### Which version must the video and the guides show?
- Options: Spec Studio 0.11.0; Spec Studio 0.8.
- Recommended: Spec Studio 0.11.0, because 0.8 is three releases old, and Review replaced Merge.
- Answer: shoot the stills from the `v0.11.0` tag now, not 0.8 and not 0.11.1 (from the user, 2026-12-04).

### Which names do the guides use for the Settings panes?
- Options: the names that the app shows today; the new names of a later app spec.
- Recommended: the names that the app shows today, because the guides must match the app that a reader installs.
- Answer: Settings > Backend and Settings > Agent, as the app shows them today; the app spec `settings-and-repo-config` renames them and updates the guides itself (from the user, 2026-12-04).

### Where do the features outside the core flow go?
- Options: in the guides, with a shorter video; in new scenes of a longer video.
- Recommended: in the guides, because a short video keeps the visitor to the end.
- Answer: in the guides, mostly `src/guides/app.md`. No scenes for benches or for sessions that talk, and no 30-seconds-longer allowance (from the user, 2026-12-04).

### Which scenes stay, and how long is the video?
- Options: intro, One window, the modes, Spec with the Concept tab, Plan, Build, Check, Review with the Result, outro, at most 2 minutes 30 seconds; the same scenes with Plan and Build in one scene, at most 2 minutes; the same scenes and the shell scene too, at most 2 minutes 50 seconds.
- Recommended: intro, One window, the modes, Spec with the Concept tab, Plan, Build, Check, Review with the Result, outro, at most 2 minutes 30 seconds, because each stage keeps its own scene and the cut scenes are about 50 seconds.
- Answer: the core flow (intro, One window, the modes, Spec with the Concept tab, Plan, Build, Check, Review with the Result, outro), at most 2 minutes 30 seconds.

### How do the guides name the Priority view?
- Options: keep the built-in Priority view in the text, and remove each mention of the old Priority panel; remove every mention of Priority from `app.md` and `relay.md`.
- Recommended: keep the built-in Priority view in the text, and remove each mention of the old Priority panel, because 0.11 still has the built-in views All, Priority and Shipped.
- Answer: keep the built-in Priority view in the text, and remove each mention of the old Priority panel.

### What happens to the Backend plugins guide?
- Options: keep the URL, rewrite the page as "The built-in store"; remove the page, put the store in the app guide, and redirect the URL there; remove the page and redirect to the relay backends guide.
- Recommended: keep the URL, rewrite the page as "The built-in store", because old links and the share image keep working.
- Answer: keep the URL, rewrite the page as "The built-in store".

### Does the relay video change?
- Options: no change; make it again too.
- Recommended: no change, because the relay changes later with the app spec `temporal-store`.
- Answer: no change (from the earlier interview).

### Where does the footage come from?
- Options: captures of the actual app with demo data; mocks or the site's SVG animations.
- Recommended: captures of the actual app with demo data, because the video shows the real app and no private name.
- Answer: captures of the actual app: a test copy with the demo repos and the demo data of `scripts/shots/demo-areas`. Never a mock or an SVG animation; the SVG animations belong to the site's pages (from the earlier interview).

### Which critters do the scenes use?
- Options: the critters that exist; new critters.
- Recommended: the critters that exist, because new art is out of scope.
- Answer: the critters that exist (from the earlier interview).

### The narration of 02 Describe the change, shorter than the walkthrough
- Options: keep the shorter narration of the build ("a few sentences about the change", "then goes on to reviewed draft pull requests"); change it to the words of the walkthrough.
- Recommended: keep the build, because the words of the walkthrough make the video longer, and the narration still says that Autopilot stops at the Spec gate.
- Answer: keep the build (from the user, 2026-12-04, in Review).
