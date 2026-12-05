# The result: The app video and guides for 0.11

Built at 82a5755 on 2026-12-04.

## The app video

### 1. The launch page and its caption
![The app video on the launch page, with its caption and size](design/result/launch-video.png)

The caption: "Spec Studio in 2½ minutes: the window, the three modes and the five stages, from a spec to a reviewed pull request." The video is 2:23 (143 s), 53 seconds shorter than the old 196 s video. The MP4 is 26 MB.

### 2. 01 One window
![0:24: the rail of views, the All view, two-line rows, the turn strip and the resumed Claude session](design/result/video-01-window.png)

```text
00:00:17.808 --> 00:00:22.796  Add a repo, and its specs show in the sidebar, each with its stage and whose turn it is.
00:00:22.796 --> 00:00:25.631  Views at the left edge show the specs you choose.
00:00:25.631 --> 00:00:29.882  Beside them are the reader and the spec's Claude session, a real terminal.
```

Only the demo repos show: `notes`, `notes-web` and `notes-sync`.

### 3. 02 Describe the change
![0:44: the New Spec sheet with the Mode picker: Autopilot, Guided and Loop](design/result/video-02-new.png)

```text
00:00:34.712 --> 00:00:38.443  Make a spec with a title and a few sentences about the change.
00:00:38.443 --> 00:00:39.646  Then choose a mode.
00:00:39.646 --> 00:00:46.567  Autopilot writes the spec, stops at the Spec gate for your approval, then goes on to reviewed draft pull requests.
00:00:46.567 --> 00:00:49.455  Guided interviews you, and stops at each stage.
00:00:49.455 --> 00:00:51.802  Loop takes one small change at a time.
```

### 4. 03 Spec
![0:59: the spec in the reader](design/result/video-03-spec.png)
![1:03: the Concept tab, with the walkthrough and the decision cards](design/result/video-03-concept.png)

```text
00:00:56.446 --> 00:01:06.849  In Spec, Claude writes requirements with Given, When, Then scenarios, and the concept: what you will see when the change is done, and each open decision for you to answer
```

The concept still comes in with "and the concept".

### 5. 04 Plan, 05 Build
![1:16: the plan](design/result/video-04-plan.png)
![1:27: the Build section: the pull request and the progress](design/result/video-05-build.png)
![1:33: the Changes section: each file and its diff](design/result/video-05-changes.png)

```text
00:01:10.935 --> 00:01:13.151  In Plan, Claude studies the code.
00:01:13.151 --> 00:01:19.062  It writes the approach, the repos that change, the steps, and a test for each scenario.
00:01:23.009 --> 00:01:26.423  In Build, Claude works in its own worktree and branch.
00:01:26.423 --> 00:01:30.343  It commits each step, pushes, and opens a draft pull request.
00:01:30.343 --> 00:01:33.504  The Changes section shows each file and its diff.
```

### 6. 06 Check
![1:44: the Check panel with the part of the notes repo: round 2, no issues found, 1 earlier round](design/result/video-06-check.png)

```text
00:01:37.499 --> 00:01:41.895  In Check, a self review reads each pull request with parallel finders.
00:01:41.895 --> 00:01:45.789  Two verifiers vote on each finding, and a third breaks a tie.
00:01:45.789 --> 00:01:47.673  Round one found two problems.
00:01:47.673 --> 00:01:50.688  Claude fixed both, and round two found nothing.
```

### 7. 07 Review
![1:59: the Result in the Review stage: each scene of the concept with the built notes page](design/result/video-07-review.png)

```text
00:01:54.403 --> 00:01:58.542  In Review, Claude shows the built feature beside each scene of the concept.
00:01:58.542 --> 00:02:02.902  It works through the reviewers' comments with you, and merges when you say so.
```

### 8. Outro and end
![2:19: the end card with the URL, the Homebrew command and the guides](design/result/video-08-end.png)

```text
00:02:05.874 --> 00:02:08.137  Install Spec Studio with Homebrew.
00:02:08.137 --> 00:02:12.329  The guides show the rest: views, benches, references and more.
```

The scenes "A shell beside Claude", "Areas and projects" and "Your colors" are gone.

## The guides

### 9. /guides/app/
![Benches: the four kinds, where you open each, its folder and its reach](design/result/guide-benches.png)
![References: studio reference add, the chips, ⌘9](design/result/guide-references.png)
![Token spend in History, and The harness in Settings > Agent](design/result/guide-token-harness.png)
![The sidebar views: All (the default), Priority and Shipped; empty states only for a view of your own](design/result/guide-views.png)
![Areas and collections, with the sidebar still from v0.11.0: the All view](design/result/guide-sidebar-still.png)

### 10. /guides/backend-plugins/
![The built-in store, at the same URL](design/result/guide-store-top.png)
![What the store keeps, and the data folder](design/result/guide-store.png)

### 11. /guides/backends/
The headings of the page, from the built site:

```text
plugin-json | plugin-temporal | Temporal Cloud with an API key | Temporal Cloud with mTLS | Self-hosted Temporal | Another plugin | Upgrade from a relay with a built-in store | The attachment bucket | Cloudflare R2 | AWS S3 | MinIO | No bucket | Ways to run the relay | Docker Compose | Helm | Docker | Every setting | PAYLOAD_KEYS
```

No "Share the store with the Mac".

### 12. /guides/relay/
![The messages between sessions: bench addresses](design/result/guide-relay-bench.png)

```text
relay: "bench" 9 times, "desk" 0 times
```

## Evidence

- Tests: `npx playwright test`, 137 passed (the video tests check the scene order, no old names in the narration, "stops at the Spec gate", the last caption at or before 150 s, the caption, and the stills folder; the guide tests check each new section). `npm run check`: 0 errors. `node video/check-frames.mjs video`: pass.
- The video frames: `ffmpeg -ss <time> -i static/video/spec-studio.mp4 -frames:v 1`, from the published MP4. The narration: the cues of the published `static/video/spec-studio.vtt`. Every frame of the video (one each second) was read on contact sheets: no Priority panel, no Projects, no private name or path.
- The stills of the video: captures of the test copy of `v0.11.0`, with the demo data of `scripts/shots/demo-review` (see `scripts/shots/README.md`).
- The guide screenshots: Playwright (Chromium, 1280 wide) on the site build of the tests (`test-out/two`), served on a free local port.

## Differences from the concept

- 02 Describe the change: the narration says "then goes on to reviewed draft pull requests" in place of "then goes to reviewed draft pull requests", and the first sentence is shorter ("a few sentences about the change"), to keep the video under 2:30. The scene has one still of the New Spec sheet, with the three modes in its picker, because the sheet of 0.11.0 takes no input. The user kept the build; the concept changed.
