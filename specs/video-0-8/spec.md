# The app video and guides for 0.11

The app video (`video/project.mjs`) shows Spec Studio as it was on 2026-11-28. Since then, Spec Studio 0.5 to 0.11 changed most of what the video shows: the sidebar, the Priority panel, projects, autopilot, the stages and the backend. This change makes the app video again for Spec Studio 0.11, at about its current length, and corrects the guides that describe the old backend. The relay video does not change.

## Problem

- Who: a person who watches the video on the launch page or the guides page, or reads the guides, before they install Spec Studio.
- What happens now:
  - Each scene shows the old sidebar. Views, the rail, the resizable sidebar and the second line of each spec row (app #56, #57, #62) are not in the video.
  - Scene 02 says that autopilot "goes to reviewed draft pull requests with no question in between". Since app #59, autopilot stops at the Spec gate.
  - Scene 08 shows the Priority panel. Views replaced it (app #56).
  - Scene 09 is "Areas and projects". Collections replaced projects (app #48), and collections are now views (app #56). `scripts/shots/README.md` says that the `areas-folded` still is old.
  - Benches (app #60, view benches in 0.9) and sessions that talk to each other (app #58) are not in the video.
  - Scene 08 says "In Merge". Since 0.10, Review replaces Merge: Claude writes the Result, then works through the reviewers' comments and merges.
  - Scene 03 shows the spec only. Since 0.10, the Spec stage also shows the Concept (the walkthrough, the prototype and the decisions), in a tab beside the spec.
  - Scene 07 says that three verifiers vote on each finding. Since 0.11, the third verifier votes only when the first two disagree, and the Check panel shows one part for each repo.
  - The guides `backend-plugins.md`, `backends.md` and `app.md` say that the app runs a backend plugin. Since app #52, the app has one built-in store and runs no plugin.
- The result we want: each frame of the app video shows the app as it is in 0.11, each sentence of the narration is true for 0.11, and the guides describe the built-in store.

## The scenes

| # | Scene | Change | Narration (draft; check each fact in the app) |
|---|---|---|---|
| 00 | Intro | None | As now |
| 01 | One window | New stills: the rail, a view, two-line spec rows | "Add a repo, and its specs show in the sidebar, each with its stage and whose turn it is. Views at the left edge show the specs you choose. Beside them are the reader and the spec's Claude session, a real terminal." |
| 02 | Describe the change | New stills of the three modes. New narration. | "...Autopilot writes the spec, stops at the Spec gate for your approval, then goes to reviewed draft pull requests. Guided interviews you, and stops for your approval at each stage. Loop takes one small change at a time." |
| 03 | Spec | New stills: the spec, and the Concept tab with its decisions. New narration. | "In Spec, Claude writes requirements with Given, When, Then scenarios, and the concept: what you will see when the change is done, and each open decision for you to answer." |
| 04–06 | Plan, Build, Shell | New stills, with the new sidebar | As now |
| 07 | Check | New stills: the Check panel with one part for each repo. New narration. | "In Check, a self review reads each pull request with parallel finders. Two verifiers vote on each finding, and a third breaks a tie. Here, round one found two problems. Claude fixed both, and round two found nothing." |
| 08 | Over to you | New stills: the turn strip, the Priority view, the Result in Review. New title "Over to you", new subtitle "Then Review, when you say so". New narration. | "The strip at the top says whose turn it is. A view lists the specs that need you, across all your repos. In Review, Claude shows the built feature beside the concept, works through the reviewers' comments with you, and merges when you say so." |
| 09 | Views and collections (was Areas and projects) | New stills: areas with colors, the rule editor, a collection view, a spec that waits for another spec. New narration and new timings. | "Put your repos in areas, each with its color. A view is a rule over status, areas and collections, pinned to the rail. A collection gathers specs from many repos, and a spec can wait for another spec." |
| 10 | Benches (new) | New stills: a repo bench, a view bench and the reach in the sidebar | "A bench is a Claude session for a repo, an area, a view or your whole workspace. Use it to chat, find things, run one-off tasks, or manage specs." |
| 11 | Sessions talk (new) | New stills: `studio send` in one session, the message in another, and triage | "Sessions send each other messages, and Claude AI can message them through the relay. Each session triages what comes in." |
| 12 | Your colors (was 10) | New stills, with the new sidebar | As now |
| 13–14 | Outro, end (were 11–12) | None | As now |

## Scope

### In scope
- New stills for scenes 01 to 12. Changes to `scripts/shots/` and its demo data for views, benches and messages.
- New narration and new timings for scenes 01, 02, 03, 07, 08, 09, 10 and 11.
- The new scenes 10 and 11 in `video/project.mjs`.
- `video/README.md`, `scripts/shots/README.md`, and the length and size of the video in `src/lib/videos.ts`.
- The guides `backend-plugins.md`, `backends.md` and `app.md`: the built-in store in place of the backend plugin.
- In `relay.md`, only the sentence that links to "Share the store with the Mac", which goes.

### Out of scope
- The relay video, and the relay guide except that one sentence.
- New critters or a new theme.
- Scenes for pause and archive, recording, the history scrubber, the usage ring, token spend, references or the All view.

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

### R2 Each sentence of the narration is true for 0.11
#### R2.S1 Autopilot
- Given the narration of scene 02
- When a person compares it with the app's mode text
- Then it says that autopilot stops at the Spec gate

#### R2.S2 No old names
- Given the narration and the titles of all scenes
- When a person searches them for "Priority panel", "project", "plugin", "In Merge" and "three verifiers"
- Then no result is found

#### R2.S3 The timings follow the narration
- Given scene 09 with its new narration
- When a person measures the voice with `silencedetect`, as the comment in `project.mjs` says
- Then each still changes within 0.3 seconds of the words that name it

### R3 Benches and messages have their own scenes
#### R3.S1 Benches
- Given scene 10
- When it plays
- Then it shows a repo bench and a view bench, and the sidebar shows the reach of the selected bench

#### R3.S2 Messages
- Given scene 11
- When it plays
- Then it shows one session that sends a message and another session that gets it
- And each still is a capture of the actual app, not a mock or an SVG animation

### R4 Only demo data shows
#### R4.S1 Each frame
- Given the contact sheet of the built video
- When a person checks each frame
- Then no frame shows a private repo, spec or session name, an account name, or a path in a home folder

### R5 The guides describe the built-in store
#### R5.S1 The backend guides
- Given `backend-plugins.md`, `backends.md` and `app.md`
- When a person reads them
- Then they say that the app keeps its state in a built-in file store in the data folder, and runs no plugin
- And Settings > Backend shows the recording settings and the data folder
- And only the relay guide describes plugin-json and plugin-temporal

#### R5.S2 No dead link
- Given the built site
- When the link check of the site runs
- Then no link points to a removed guide or a removed section

### R6 The video's length stays about the same
#### R6.S1 Length
- Given the built video
- When a person reads its length
- Then it is no more than 30 seconds longer than the current video
- And `src/lib/videos.ts` has the new length and size

## Edge cases

- The app changes again before the video is published: the stills use 0.11. A later change gets its own spec.
- `backend-plugins.md` has no purpose without plugins in the app. Its URL stays, and the page describes the built-in store (see the decision in `concept.md`).
- `backends.md` has the section "Share the store with the Mac". The Mac has no plugin-temporal now, so the section goes, and each link to its anchor goes too.
- The demo data needs a running bench and a message between two sessions: start two demo Claude sessions in the test copy, and capture the actual app. Do not use a mock, a prototype or the site's SVG animations. `scripts/shots/README.md` says how.

## Assumptions

- The narration in the scene table is a draft. Each sentence is checked against the app before the voice is made.
- The test copy of 0.11 can show views, benches, the Concept and the Result with the demo data.

## Depends on

- The app at Spec Studio 0.11.0 (tag `v0.11.0`).
