# Plan: Home: an animated story of session messaging

## Approach
The story part of the tools section becomes its own component, `src/lib/sections/MessagingStory.svelte`, which `src/lib/sections/Tools.svelte` renders in place of the old `<h3>` and `<ol class="tl">` (between "Why it is flexible" and the two guide links, which stay in `Tools.svelte`). The component ports the approved prototype (`design/prototype.html`): the diagram (the user, the release chat, checkout-redesign and billing-fix), the panel with one beat at a time, Back and Next, the Play/Pause/Replay button and the bar of six segments.

The words stay in `src/lib/claude-tools.ts`: `story` becomes the invented story (`title`, `intro`, six `beats` with `who` and `text`, and `outcome`). The geometry and the timeline (node places, the curves, the moves and moods of each beat, the start time of each beat) go in a pure module, `src/lib/story-scene.ts`, with a function `frame(t)` that returns the state of the diagram at time `t` (each tag's place, each line's length, each envelope's place, each node's mood, the badges). The component draws that state; the module has no DOM, so the build can render the final frame on the server, and the tests can check the timeline without a browser.

The page is prerendered. The server renders the final frame (`frame(TOTAL)`): every line, the badges, the one shipped tag, the critters with party hats, the panel at beat 6 and the outcome line. So without script, and with reduced motion, the reader sees the end (R3), as the site's motion convention in `src/lib/protos/replica.ts` does. The controls (`.ctl` and the Back/Next row) are `hidden` in the markup; the script shows them. With no reduced motion, the script then draws `frame(0)` and waits for Play or Next (the decision "Does the story start by itself?"). A `requestAnimationFrame` clock moves `t`; an IntersectionObserver pauses the story when less than 20 % of the diagram is in view and goes on at 45 %; `visibilitychange` pauses it when the tab hides. A step (Back, Next, a segment) plays that one beat and waits; with reduced motion a step draws the end frame of that beat. A step with the diagram less than 45 % in view scrolls it into view first (R4.S2).

The critters come from `Critter.svelte`: each session has one critter for each mood it shows (as in the prototype), stacked, and the frame sets which one is visible. They prerender, so the browser build does not load the critter library. The user is the prototype's plain person SVG, in the component. Colors come from the tokens of `src/app.css`, and the dark scheme from its `prefers-color-scheme: dark` block, in place of the prototype's `html.dark` class.

Screen readers read a visually hidden `<ol>` with the six beats (`data-testid="tool-step"`, each with `.who` and its text) and the outcome line; the diagram and the visible slides are `aria-hidden`. A polite live region says the beat only after a step by the reader.

The shots come from `scripts/story-shots.ts`, like `scripts/tools-shots.ts`: light and dark, 1440 and 390 px, at the start, in the middle (beat 4, its message on the way) and at the end, and with reduced motion, into `specs/messaging-story/shots/`. It reaches each point with the controls (a segment click and a wait), so the page needs no test hook.

## Repos
| Repo | Why it changes | Merge order |
|---|---|---|
| spec-studio-site | The story component, its data, the scene module, the tests and the shots | 1 |

## Steps
1. spec-studio-site: `src/lib/claude-tools.ts`: replace `story` with the invented story (title "Two specs, one release", the intro, the six beats, the outcome line). `src/lib/story-scene.ts`: the places, the curves, the beats' moves and moods, `START`, `TOTAL` and `frame(t)`, ported from the prototype. Covers R1, R2.
2. spec-studio-site: `src/lib/sections/MessagingStory.svelte`: the diagram, the panel, the controls and the hidden list, the server-rendered final frame, the clock, the observer, the steps, the live region and the styles for desktop, phone (≤ 760 px), light and dark. `src/lib/sections/Tools.svelte` renders it and drops the old `.ex` and `.tl` markup and styles. Covers R2, R3, R4, R5, R6.
3. spec-studio-site: `tests/story.spec.ts` with the scenarios below, and the old example test in `tests/tools.spec.ts` changed to the new story. Covers R1–R6.
4. spec-studio-site: `scripts/story-shots.ts` and the shots in `specs/messaging-story/shots/`. Covers R4, R5.

## Tests
- R1.S1: `tests/story.spec.ts`: the hidden list has six `tool-step` items, each with a sender and one sentence, in order; beat 1 names the collision; Next six times shows "1 of 6" to "6 of 6", then the outcome line.
- R1.S2: `tests/story.spec.ts`: the home page's HTML has none of chats-replace-benches, cmd-w-closes-shell, 0.10.0, 0.11.7, 7 December; it names "the user". The Check stage also runs `grep -rn` for the five strings in `src/`.
- R2.S1: `tests/story.spec.ts`: after a scroll to the diagram and a wait, the button reads Play, the panel shows "1 of 6" and the first segment is empty; after Play, the first segment fills and the release tags move.
- R2.S2: `tests/story.spec.ts`: after a click on the sixth segment and the end of beat 6, the diagram has its lines and badges, the tag reads "release · 2 changes", the outcome line shows and the button reads Replay.
- R2.S3: `tests/story.spec.ts`: Back is off at beat 1; Next goes to beat 2 and waits (the button reads Play); Back goes to beat 1; Next is off at the end.
- R2.S4: `tests/story.spec.ts`: a click on the fourth segment shows "4 of 6", the fourth segment has `aria-current="step"`, the first three are full and the last two are empty.
- R2.S5: `tests/story.spec.ts`: Pause stops `t` (the segment fill does not change for a second); after the end, nothing changes for two seconds; Replay goes to "1 of 6" and plays.
- R3.S1: `tests/story.spec.ts` with `reducedMotion: 'reduce'`: the panel shows "6 of 6" and the outcome line, the diagram shows the final frame, the Play button and the bar are hidden, and Back shows "5 of 6" with no movement.
- R3.S2: `tests/story.spec.ts` with `javaScriptEnabled: false`: the final frame and the outcome line show, and no button of the part is visible.
- R3.S3: `tests/story.spec.ts`: the diagram and the slides are `aria-hidden`, the hidden list is in the accessibility tree, and the live region stays empty while the story plays by itself, and says the beat after Next.
- R4.S1: `tests/story.spec.ts` at 390 px: the diagram's box is above the panel's box, the four node names are inside the viewport's width, and the page does not scroll sideways.
- R4.S2: `tests/story.spec.ts` at 390 px: with the panel in view and the diagram out of view, Next scrolls the diagram back into view.
- R5.S1: `tests/story.spec.ts`: in light and dark, the panel's text and the sender line have a contrast of at least 4.5:1 against the page (computed colors); the shots show both schemes.
- R6.S1: `tests/tools.spec.ts` (the existing test of the two links) still passes, and a new check that the links follow the story part.

## Risks
- The prototype draws every SVG part from script. The port renders the final frame on the server from the same `frame()`; a test without script (R3.S2) proves it.
- Timing tests can be flaky. The tests wait for states (a segment's fill, the slide's number), not for fixed times, except the short "nothing moves" checks.
- The critters of four moods per node add SVG to the page. Only the moods that the story uses render (as in the prototype: chat 3, checkout-redesign 4, billing-fix 3).
- `npm run check` (svelte-check) must stay clean, and `validate()` in `claude-tools.ts` must not read the story.
