# Plan: Home page: the tools Spec Studio gives Claude

## Approach

The section is one new Svelte component, `src/lib/sections/Tools.svelte`, placed in `src/routes/+page.svelte` between `<Stages />` and `<Details />`. It follows the patterns of `Stages.svelte` and `Details.svelte`: the `page` class, the `--u` sizes, the strong rule at the top, `--tan` numerals, `--ink-soft` for secondary text, `--mono` for names, and one `Critter` (prerendered, like the stage critters). The dark theme comes from the CSS variables of `src/app.css`, so the component uses no fixed color.

The names come from a data file, `src/lib/claude-tools.json`, that a new script makes on the Mac: `scripts/claude-tools.ts` (`npm run claude-tools`). It reads:
- `studio help` of the installed app (the first word of each command line: 43 commands in 0.11.7) and the app version from the bundle's `Info.plist`;
- the plugin's `hooks/hooks.json` in the app bundle (the distinct `studio` commands that the hooks call: `local-answer`, `turn`, `usage record`);
- the relay's `src/tools.ts` at its newest `v*` tag, with `git show` in the relay checkout (`RELAY_REPO`, default `../spec-studio-relay`): 12 tools in v0.10.0.
It writes the names and the two versions. When a source is missing, it stops with the path and writes nothing. The GitHub Pages build cannot run `studio`, so the build reads only the committed file. This is the answer of the decision "Where do the three counts come from?".

`src/lib/claude-tools.ts` holds the content of the section: the four channels, the six catalogue groups, the eight points and the six steps of the example, with the counts from the data file. At import (that is, in the prerender) it throws when a count is zero or when a name of the content is not in the data file; the name check uses the first word of a command name (`approve --auto` → `approve`, `pr set / refresh` → `pr`) and the exact name of a relay tool. So a name that does not exist fails the build, and the tests too.

Staleness: a Playwright test reads `src/lib/releases.json` (the changelog that the app release writes) and the data file, and fails when the newest released app is newer than the data file, with the message "Run npm run claude-tools again". It does not read `waits-for`, which names a version before its release (decision "What happens when the tool data is older than a release?"). The relay has no release data in the site, so its version only shows on the page.

The diagram is a list (`<ul>`) of the session and the four channels in a CSS grid; the joining lines are an `aria-hidden` SVG that a small script draws from the boxes' positions after mount, as in the prototype. Under 760 px the grid becomes one column, the SVG hides and each channel gets a tan left rule. Without JavaScript the boxes show with no lines, which is acceptable.

The four shots come from a small Playwright script, `scripts/tools-shots.ts`, that opens the test server and captures the section in light and dark at 1440 and 390 pixels into `specs/home-claude-tools/shots/`.

## Repos
| Repo | Why it changes | Merge order |
|---|---|---|
| spec-studio-site | The section, its data file, the script, the tests and the shots | 1 |

## Steps
1. spec-studio-site: `scripts/claude-tools.ts` and the `claude-tools` npm script; run it and commit `src/lib/claude-tools.json` (app 0.11.7, relay 0.10.0). Covers R3.
2. spec-studio-site: `src/lib/claude-tools.ts` with the content of the section, the counts and the build-time name check. Covers R3, R4, R5, R6.
3. spec-studio-site: `src/lib/sections/Tools.svelte` and its place in `src/routes/+page.svelte`, with the diagram, counts, catalogue, points, example and guide links, light and dark, desktop and phone. Covers R1, R2, R4, R5, R6, R7.
4. spec-studio-site: `tests/tools.spec.ts` for the section, and the staleness test. Covers R1, R2, R3, R4, R5, R6, R7, R8.
5. spec-studio-site: `scripts/tools-shots.ts` and the four shots in `specs/home-claude-tools/shots/`. Covers R8.

## Tests
- R1.S1: `tests/tools.spec.ts`: the heading "What Spec Studio gives Claude" comes after "The five stages" and before the requirements in the page order.
- R1.S2: `tests/tools.spec.ts`: with `colorScheme: 'dark'`, the section's text color is the dark theme's ink (`rgb(243, 235, 218)`).
- R2.S1: `tests/tools.spec.ts`: at 1280 px the hub box is between the left and right channels, and the SVG has four paths.
- R2.S2: `tests/tools.spec.ts`: at 390 px the session box is above the four channels, which share one left edge, and the section's `scrollWidth` is not more than the window width.
- R2.S3: `tests/tools.spec.ts`: the channels are list items with headings, and the lines' SVG has `aria-hidden="true"`.
- R3.S1: `tests/tools.spec.ts`: the counts equal the lengths of the lists in `src/lib/claude-tools.json`, and the line names its two versions.
- R3.S2: `tests/tools.spec.ts`: the staleness test compares the newest version of `src/lib/releases.json` with the data file; a unit of the comparison checks that app 0.12.0 against 0.11.7 is stale.
- R3.S3: run `npm run claude-tools` on the Mac in step 1; the commit shows 43 commands, 3 hook commands and 12 tools.
- R4.S1: `tests/tools.spec.ts`: six group headings in order, each with three or more names.
- R4.S2: the build-time check of `src/lib/claude-tools.ts` (the build fails otherwise), and `tests/tools.spec.ts` reads each name on the page and finds it in the data file.
- R5.S1: `tests/tools.spec.ts`: eight points, each with a title and a text.
- R6.S1: `tests/tools.spec.ts`: six timeline steps with a sender each; the text contains "the user" and not "Ross".
- R7.S1: `tests/tools.spec.ts`: the two links go to `/site/guides/relay/` and `/site/guides/app/` and the guide heading shows; `tests/links.spec.ts` checks they do not fail.
- R8.S1: `npm run check` and `npm test` pass.
- R8.S2: `scripts/tools-shots.ts` writes the four shots; the build step checks that the files exist.

## Risks
- The data file can lag behind a release. After each app release, the release pipeline writes the changelog, the staleness test fails on main, and the deploy waits until someone runs `npm run claude-tools` and commits the file.
- The SVG lines need the layout; at odd widths they can cross text. They sit behind the boxes, and under 760 px they hide.
- A long name in mono type on a phone: the catalogue becomes one column with the line under the name.
