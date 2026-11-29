# Plan: The new critters on the site, with life

## Approach

The site gets a port of the app's `TracedCritter2` (app repo, `Sources/SpecStudio/Views/TracedCritter2.swift`, `SVGPaths.swift`, `Critter2.swift`, `SpecStudioCore/CritterTraits.swift`). The port has two parts:

1. **A build-time script, `scripts/critters.ts`.** It reads the ten traced vectors (`c01-round-bear.svg` … `c10-pear-cat.svg`, copied from the app repo into `src/lib/critters/vectors/`). For each character it does what `TracedLibrary` and `SVGPaths` do at run time in the app: it sorts the shapes into roles (body, shade, ink, cheek, other), finds the traced face (eyes, mouth, cheeks) and removes it, finds the outer contour (the underlay), the bounds and the hat side. It writes the paths as absolute commands with one decimal, which keeps them sharp and makes them much smaller than the traces. The output is one generated module, `src/lib/critters/library.ts`, committed to the repo, so the site build does not depend on the app repo. Choice: do this at build time and not in the browser, because the role and face search is heavy and the result never changes.
2. **A renderer, `src/lib/critters/critter.ts`.** `critter(name, mood, size, options)` returns an SVG string, like the old `src/lib/protos/critter.ts`, so the Svelte components and the guide replicas (which build HTML strings) can both use it. It ports `CritterTraits` (the name hash, the character pick, the color, the eye gap and the cheek size) and the drawing of `TracedCritter2Drawing`: the underlay and the trace in the body color, then the code face (eyes, mouth, cheeks) for each of the seven moods, and the marks ("z", "!", the dots, the party hat with confetti). Options let a caller fix the character (`character`) or the color (`color`), for the logo critter and the chosen cast. Choice: an SVG string and not a Svelte component, because the replicas in `src/lib/protos/` build strings; a thin `Critter.svelte` wraps it with `{@html}` for the pages.

**The logo critter.** It is the antenna character (c02) in the logo blue, fixed by `character` and `color`. The hero uses it in the "your turn" mood; Merge uses it in the "shipped" mood.

**Motion.** All motion is CSS, in `src/app.css`, on classes that the renderer puts on groups in the SVG: `.cr-hop`, `.cr-bob`, `.cr-breathe`, `.cr-blink` (the eyes close for 0.13 s every 4.3 s, as in the app), `.cr-z`, `.cr-dots`, `.cr-bang`, `.cr-party`, and a one-time hop on `:hover`. Only `transform` and `opacity` move, inside the critter's fixed box, so the layout never moves. Each critter has a delay from its name, so they do not move together. A `@media (prefers-reduced-motion: reduce)` block turns every animation off; the marks stay. A small script in `src/routes/+layout.svelte` sets `data-hidden` on `<html>` on `visibilitychange`, and a CSS rule sets `animation-play-state: paused` under it.

**Themes.** The trace outline is dark ink. In dark mode a CSS custom property adds a soft cream edge around the critter (as the old critters do with `--cr-edge`), so the outline shows on the dark paper. The SVG is the same in both themes, so one file serves both and the first paint is right.

**The sections.** `Hero.svelte` replaces the `stages/hero.webp` sketch with the logo critter and two cast critters on a short rule (direction A of the mockups). `Stages.svelte` replaces each stage's `Sketch` with a critter: Spec a cast critter in "your turn"; Plan a cast critter in "waiting" (the three dots); Build the yellow antenna character in "working" with the laptop drawn in code; Check a cast critter in "permission" (the "!"); Merge the logo critter in "shipped". The stage critters are `aria-hidden`, and the stage text stays as it is. `Footer.svelte` adds a small cast critter in "asleep" at the end of the row. A new route `src/routes/404.html/+page.svelte` (with `trailingSlash = 'never'`, so the build writes `404.html`, which GitHub Pages serves for a missing page) shows a lost cast critter in "waiting", the text "This page is not here." and links to the home page and the guides.

**The guides.** `src/lib/protos/replica.ts` `crit()` calls the new renderer in place of `src/lib/protos/critter.ts`. The share cards (`src/lib/share.ts`) keep the old critter, because they are out of scope; `src/lib/protos/critter.ts` stays for them only.

**Clean up.** The step that removes the mockups deletes `src/routes/mockups/`, `src/lib/mockups/`, `static/mock-critters/`, and the slots that the mockups added to `Hero.svelte`, `Stages.svelte` and `Footer.svelte`. The old stage art `static/stages/*.webp` is deleted when no page uses it.

## Repos

| Repo | Why it changes | Merge order |
|---|---|---|
| spec-studio-site | The whole change: the critter port, the sections, the 404, the tests | 1 |

## Steps

1. spec-studio-site: remove the mockup pages, their art and the mockup slots in `Hero.svelte`, `Stages.svelte` and `Footer.svelte`. Covers R12.
2. spec-studio-site: add `scripts/critters.ts` (with an `npm run critters` script), the ten vectors in `src/lib/critters/vectors/`, and the generated `src/lib/critters/library.ts`. Covers R3, R11.
3. spec-studio-site: add the renderer `src/lib/critters/critter.ts` (traits, colors, trace, face, moods, marks), `src/lib/critters/Critter.svelte`, and the critter CSS (motion, blink, hover hop, reduced motion, paused when hidden, dark edge) in `src/app.css` and `src/routes/+layout.svelte`. Covers R3, R7, R8, R9, R10.
4. spec-studio-site: the hero shows the logo critter and two cast critters in place of `stages/hero.webp`. Covers R1, R9, R10.
5. spec-studio-site: the five stages show their critters in place of the stage art; delete `static/stages/*.webp`. Covers R2, R9, R10, R11.
6. spec-studio-site: the footer sleeper and the `404.html` page with the lost critter. Covers R5, R6.
7. spec-studio-site: the guide replicas use the new renderer. Covers R4.
8. spec-studio-site: tests for all scenarios, a page-weight script that measures the critter art before and after, and screenshots of each changed section (light and dark, desktop and phone) for the PR. Covers R1–R12.

## Tests

All tests are Playwright tests in `tests/`, run with `npm test` (the builds of `scripts/serve-tests.sh`). A new file `tests/critters.spec.ts` holds most of them; `tests/sections.spec.ts` changes its stage test.

- R1.S1: at 1440 px, the hero has the logo critter (`data-critter="logo"`, mood `yours`) and two cast critters beside it, and no `img` loads `stages/hero.webp`.
- R1.S2: at 390 px, the three hero critters are in one row under the intro (same `top` within a few pixels), and `scrollWidth` of the page is not more than the width.
- R2.S1: each of the five stages has one critter with the expected mood (`data-mood`: yours, waiting, working, permission, shipped) and the expected motion class; the Spec, Plan and Check critters are three different characters; Merge is the logo critter. Changes the old stage test in `tests/sections.spec.ts`.
- R2.S2: no request of the home page goes to `stages/`, and the build folder has no `stages/*.webp`.
- R3.S1: a unit check in `tests/critters.spec.ts` (run in the page with `page.evaluate` on the built module, or with Node) that the names of the app's `CritterTraitsTests.swift` pick the same character and color index as in the app.
- R3.S2: with motion allowed, the eyes group of a critter has a running blink animation (`getAnimations()` on `.cr-blink` has a 4.3 s iteration).
- R3.S3: each critter is an inline `<svg>` with paths (no `img` of a raster); a screenshot at 2x of a 24 px and a 200 px critter is compared by eye in the PR.
- R4.S1: on the guide with the first-open replica, each crew member is a new critter (`svg.critter[data-character]`), and no element has the old critter's class.
- R5.S1: opening `/site/no-such-page/` on the test server shows the `404.html` content (the critter, the text and the two links). The test server in `scripts/serve-tests.sh` is `python3 -m http.server`, which does not serve `404.html`, so the test opens `/site/404.html` and checks its content; the status 404 on GitHub Pages is a manual check after the deploy.
- R6.S1: on the home page, a guide and the 404 page, the footer has one critter in mood `asleep` with a `.cr-z` mark.
- R7.S1: hovering a stage critter starts one hop animation on it, and the bounding box of the stage text does not change.
- R8.S1: with `reducedMotion: 'reduce'`, `document.getAnimations()` on the critters is empty, and the marks (dots, "!", hat, "z") are visible.
- R8.S2: after `visibilitychange` to hidden (emulated by setting `document.hidden` and dispatching the event), the critter animations have `playState` `paused`.
- R8.S3: a `PerformanceObserver` for `layout-shift` over the load and 3 s of motion sums to 0.01 or less.
- R9.S1: with `colorScheme: 'dark'`, the critter's computed edge color is the cream edge, not the paper color; screenshots in the PR.
- R9.S2: at 390 px, on the home page, a guide and the 404 page, every critter box is inside the viewport width and the page has no horizontal scroll.
- R10.S1: every critter and mark has `aria-hidden="true"` or is inside such an element, and the accessibility tree of each stage (`page.accessibility.snapshot`) has its name and text once and no critter.
- R11.S1: `scripts/critter-weight.ts` sums the gzip size of the critter art that the home page loads (the inline critter SVG in `build/index.html` plus any critter asset), and compares it to the gzip size of the old `stages/*.webp` for one theme (measured from `main`). A test runs it and checks it is under 150 KB; the PR body shows both numbers.
- R12.S1: `/site/mockups/` returns 404 from the test server, and the build folder has no `mock-critters` folder.

## Risks

- **The face search can fail on a trace.** The app falls back to `Critter2` when a file cannot be read. The script fails loudly when a character has no face, so the build does not ship a critter with no face; the ten app vectors all pass in the app.
- **The port drifts from the app.** The R3.S1 test pins the name-to-character and color map to the app's own test names. The renderer comments name the Swift function that each part ports.
- **Page weight.** If the ten outlines are too large inline, the home page only renders the six characters it uses, and the script can reduce path precision further. R11.S1 checks the number.
- **The 404 status on GitHub Pages** cannot be tested locally; it is a manual check after deploy, listed in the PR.
- **The existing tests** that check stage images (`tests/sections.spec.ts`) and the replica tests (`tests/replicas.spec.ts`) change with this work; the plan updates them in step 8, not removes them.
