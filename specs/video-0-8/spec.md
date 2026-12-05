# The app video and guides for 0.11

The app video (`video/project.mjs`) shows Spec Studio as it was on 2026-11-28, and the guides miss most of what came after. This change makes a shorter app video of the core flow in Spec Studio 0.11, and moves the other features into the guides: benches and linked repos, references, token spend and the harness, the views as they are now, and the built-in store. The relay video does not change.

## Problem

- Who: a person who watches the video on the launch page or the guides page, or reads the guides, before or after they install Spec Studio.
- What happens now:
  - The video is 3 minutes and 16 seconds, and shows features next to the core flow (the shell, areas and projects, the themes). Each frame shows the old sidebar, with no views and no rail.
  - Scene 02 says that autopilot "goes to reviewed draft pull requests with no question in between". Since 0.8, autopilot stops at the Spec gate.
  - Scene 03 shows the spec only. Since 0.10, the Spec stage also has the Concept tab: the walkthrough, the prototype and the decisions.
  - Scene 07 says that three verifiers vote on each finding. Since 0.11, the third verifier votes only when the first two disagree, and the Check panel has one part for each repo.
  - Scene 08 shows the Priority panel and says "In Merge". Views replaced the panel (0.7), and Review replaced Merge (0.10).
  - Scene 09 is "Areas and projects". Collections replaced projects (0.5).
  - The guides say nothing about benches, linked repos, references, token spend in History or the harness. `app.md` names the default view "Active" (now "All"). `relay.md` says "desk" (now "bench").
  - The guides `backend-plugins.md`, `backends.md` and `app.md` say that the app runs a backend plugin. Since 0.6, the app has one built-in store and runs no plugin.
- The result we want: a shorter video in which each frame shows 0.11 and each sentence is true for 0.11, and guides that describe the features of 0.11.

## Repos

- `spec-studio-site` (home): the video, its stills and scripts, and the guides. The app repo does not change: the stills come from its `v0.11.0` tag.

## The scenes

| # | Scene | Change | Narration (draft; check each fact in the app) |
|---|---|---|---|
| 00 | Intro | None | As now |
| 01 | One window | New stills: the rail, the All view, two-line spec rows, the turn strip | "Add a repo, and its specs show in the sidebar, each with its stage and whose turn it is. Views at the left edge show the specs you choose. Beside them are the reader and the spec's Claude session, a real terminal." |
| 02 | Describe the change | New stills of the three modes. New narration. | "Make a spec with a title and a few sentences about what the user sees when it is done. Then choose a mode. Autopilot writes the spec, stops at the Spec gate for your approval, then goes to reviewed draft pull requests. Guided interviews you, and stops for your approval at each stage. Loop takes one small change at a time." |
| 03 | Spec | New stills: the spec, then the Concept tab with its decisions. New narration. | "In Spec, Claude writes requirements with Given, When, Then scenarios, and the concept: what you will see when the change is done, and each open decision for you to answer." |
| 04 | Plan | New stills | As now |
| 05 | Build | New stills | As now |
| 06 | Check (was 07) | New stills: the Check panel with one part for each repo. New narration. | "In Check, a self review reads each pull request with parallel finders. Two verifiers vote on each finding, and a third breaks a tie. Here, round one found two problems. Claude fixed both, and round two found nothing." |
| 07 | Review (was 08 "Over to you") | New stills: the Result beside the concept. New title "Review", subtitle "The result, then the merge". New narration. | "In Review, Claude shows the built feature beside each scene of the concept. It works through the reviewers' comments with you, and merges when you say so." |
| 08–09 | Outro, end | The outro's line names the guides for the rest | "Install Spec Studio with Homebrew. The guides show the rest: views, benches, references and more." |

The scenes 06 "A shell beside Claude", 09 "Areas and projects" and 10 "Your colors" go. Their features are in the guides.

## Scope

### In scope
- New stills for scenes 01 to 07, from a test copy of the app at `v0.11.0`, with the demo data of `scripts/shots/`.
- New narration, titles and timings for the scenes in the table. The removal of the scenes 06, 09 and 10 and their stills.
- `video/README.md`, `scripts/shots/README.md`, and the length, size and caption of the video in `src/lib/videos.ts`.
- `src/guides/app.md`: benches and linked repos, references, token spend in History, the harness in Settings > Agent, and the views as they are in 0.11.
- `src/guides/relay.md`: "bench" in place of "desk", and no link to the removed section about the Mac.
- The built-in store: `backend-plugins.md` becomes "The built-in store", `backends.md` loses "Share the store with the Mac", and `app.md` says where areas and collections are.

### Out of scope
- The relay video.
- New critters or a new theme.
- Scenes for features other than the core flow.
- New names for the Settings panes: the guides use the names that the app shows today (Settings > Backend, Settings > Agent). The app spec `settings-and-repo-config` renames them and updates the guides.
- The stop and resume of the sessions of shipped specs (0.11.1): not in the stills or the guides of this change.
- The text about the Concept, the Result and the Review stage that site #24 already put in `app.md` and `get-started.md`.

## Requirements

### R1 Each frame shows the app as it is in 0.11
#### R1.S1 The sidebar
- Given the built video
- When a person looks at each frame of the contact sheet that shows the app window
- Then the sidebar has the rail and a view, and each spec row has two lines
- And no frame shows the Priority panel, a Projects section or a Collections section

#### R1.S2 The contact sheet passes
- Given the built video
- When `node video/check-frames.mjs video` runs
- Then the check passes

#### R1.S3 Captures of the actual app
- Given the stills of the video
- When a person compares them with the test copy of `v0.11.0`
- Then each still is a capture of the actual app, not a mock or an SVG animation

### R2 Each sentence of the narration is true for 0.11
#### R2.S1 Autopilot
- Given the narration of scene 02
- When a person compares it with the app's mode text
- Then it says that autopilot stops at the Spec gate

#### R2.S2 No old names
- Given the narration, the titles and the subtitles of all scenes
- When a person searches them for "Priority panel", "project", "plugin", "Merge" and "three verifiers"
- Then no result is found

#### R2.S3 The timings follow the narration
- Given a scene with stills in turn
- When a person measures its voice with `silencedetect`, as the comment in `project.mjs` says
- Then each still changes within 0.3 seconds of the words that name it

### R3 The video is shorter and shows the core flow
#### R3.S1 The scenes
- Given the built video
- When it plays
- Then it has the scenes intro, One window, Describe the change, Spec, Plan, Build, Check, Review, outro and end, in that order

#### R3.S2 Length
- Given the built video
- When a person reads its length
- Then it is 2 minutes 30 seconds or shorter
- And `src/lib/videos.ts` has the new size and a caption that names what the video shows

### R4 Only demo data shows
#### R4.S1 Each frame
- Given the contact sheet of the built video
- When a person checks each frame
- Then no frame shows a private repo, spec or session name, an account name, or a path in a home folder

### R5 The guides describe the built-in store
#### R5.S1 The backend guides
- Given `backend-plugins.md`, `backends.md` and `app.md`
- When a person reads them
- Then they say that the app keeps its state in a built-in store in the data folder, and runs no plugin
- And Settings > Backend shows the recording settings and the data folder
- And only the relay guides describe plugin-json and plugin-temporal

#### R5.S2 No dead link
- Given the built site
- When the link check of the site runs
- Then no link points to a removed guide or a removed section

### R6 The app guide describes the features of 0.11
#### R6.S1 Benches and linked repos
- Given `app.md`
- When a person reads it
- Then it says that a bench is a Claude session for a repo, an area, a view or the Workspace, with the reach of each
- And that any session can link more repos with `studio repo link`

#### R6.S2 References
- Given `app.md`
- When a person reads it
- Then it says how a spec records its outside sources with `studio reference`, and where the app shows them

#### R6.S3 Token spend and the harness
- Given `app.md`
- When a person reads it
- Then it says that History shows the token spend of each stage
- And that Settings > Agent sets the default harness of new specs and benches, and the harnesses of the review finders and voters

#### R6.S4 The views as they are
- Given `app.md` and `relay.md`
- When a person reads them
- Then the default view is named "All", and the built-in views show no empty state
- And the built-in Priority view keeps its name, and no text mentions the old Priority panel
- And `relay.md` says "bench", not "desk"

## Edge cases

- The app changes again before the video is published: the stills use `v0.11.0`. A later change gets its own spec.
- `backend-plugins.md` has no purpose without plugins in the app. Its URL stays, and the page describes the built-in store (see the decision in `concept.md`).
- `backends.md` has the section "Share the store with the Mac". The Mac has no plugin-temporal now, so the section goes, and each link to its anchor goes too (also in `relay.md`).
- A still of the Result needs a spec in Review in the demo data. The test copy shows it from the demo spec's files; no Claude session needs to run.
- The shorter video drops the stills of areas from the video. The guide still `areas-sidebar` stays.

## Assumptions

- The narration in the scene table is a draft. Each sentence is checked against the app before the voice is made.
- The test copy of `v0.11.0` can show the views, the Concept, the Check panel and the Result with the demo data.

## Depends on

- The app at Spec Studio 0.11.0 (tag `v0.11.0`).
