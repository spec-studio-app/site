# Plan: A readable changelog on the home page

## Approach

All the work is in one component, `src/lib/sections/Details.svelte`, plus a small helper in `src/lib/releases.ts` and the changelog tests.

Each release becomes a native `<details>` element. Its `<summary>` holds the heading row (the version in a stronger weight, then the date in a `<time>`) and, on the line below, the first line of the notes as the summary text. The newest release gets the `open` attribute; the others are closed. `<details>` needs no script, works with the keyboard (focus the summary, press Enter) and announces its state to a screen reader. This is why I chose it over a button with Svelte state: the site is static and prerendered, and the closed releases must work before any script runs. A small chevron marker, drawn in CSS, rotates when the release opens. For a release whose notes have only one line, the row is a plain heading with no `<details>`, so it has no control that opens nothing.

The rest of the notes (the lines after the first) goes through `marked`, which the guides already use (`src/lib/guides.ts`). A new function `renderNotes(text)` in `src/lib/releases.ts` makes a `Marked` instance whose `html` renderer escapes raw HTML, so "<" and "&" in a tag message show as text. It runs at build time inside the prerendered page, so the changelog stays static and makes no GitHub API call. The component puts the result in `{@html}` inside a `.more` block. Lists get real bullets with a hanging indent; paragraphs get a small gap. I chose `marked` over a hand-written "- " parser because it is already a dependency, handles paragraphs and lists the same way the guides do, and costs nothing at run time.

For the column fit, the changelog gets `min-width: 0` on its grid items and `overflow-wrap: anywhere` on the notes, so a long word such as `new|list|show|...` wraps inside the column. The date and the version keep tabular numbers. The colors use the existing tokens (`--ink`, `--ink-soft`, `--rule`), so the dark theme follows.

The Requirements column, the two-column grid and the empty state ("No release yet.") stay as they are.

## Repos
| Repo | Why it changes | Merge order |
|---|---|---|
| spec-studio-site | The changelog component, its helper and its tests | 1 |

## Steps
1. spec-studio-site: add `renderNotes()` to `src/lib/releases.ts` (marked with escaped HTML) and a `splitNotes()` helper that returns the first line and the rest. Covers R2.
2. spec-studio-site: rewrite the changelog markup and styles in `src/lib/sections/Details.svelte`: a `<details>` per release with a heading row and summary in `<summary>`, the newest open, the formatted notes below, the chevron, and the wrap rules. Covers R1, R2, R3, R4, R5.
3. spec-studio-site: update `tests/fixtures/two.json`: 0.2.0 gets a second notes line, a new one-line release 0.1.1 goes between 0.2.0 and 0.1.0, and the 0.1.0 notes get a "- " list, a long word with "|" characters and a "<b>" text. Rewrite `tests/changelog.spec.ts` for the new markup. Covers R1, R2, R3, R4, R5.

## Tests
All in `tests/changelog.spec.ts`, run with `npm test` (Playwright, against the builds of `tests/fixtures/two.json` and `tests/fixtures/empty.json`).
- R1.S1: the releases show newest first; each heading row has the version and the date ("0.2.0", "Dec 3, 2026"); the version's font weight is greater than the date's; the summary text shows below the row.
- R2.S1: open 0.1.0; its notes have `li` elements with the list text, and no item text starts with "- ".
- R2.S2: the plain line of the 0.1.0 notes shows as a paragraph before the list.
- R2.S3: 0.1.1 has one-line notes; it shows its heading row and summary, no `release-more` block and no `<details>` control.
- R3.S1: the 0.2.0 notes show (its `<details>` is open); the 0.1.0 notes are hidden.
- R3.S2: click the 0.1.0 summary, the notes show; click again, they hide; focus the summary and press Enter, they show.
- R4.S1: at 390 px, open 0.1.0; every element of the changelog has a right edge inside the changelog box, and `document.documentElement.scrollWidth` equals the viewport width. Also at 1440 px.
- R5.S1: the existing api.github.com test stays.
- R5.S2: `tests/empty.spec.ts` keeps its "No release yet." check.
- The edge case "<" and "&": the "<b>" text in the 0.1.0 notes shows as text, and the changelog has no `b` element.

## Risks
- The fixture changes (a second notes line on 0.2.0, a third release 0.1.1). The hero and the other tests read only the newest version and its dmg, so this changes nothing for them; the full suite runs to confirm.
- `{@html}` with tag text: the `html` renderer escapes every raw HTML token, and the tag messages come from the maintainer's own release pipeline.
- A `<summary>` with block content: it keeps `display: block` and its own `list-style: none` so Safari shows no default triangle; the webkit project does not run this test, so a manual check in Safari is noted in the summary.

## Change after the first review: titles on the home page, a changelog page

The user found the home section still too long and asked for a list of titles that links to another page.

- The home page's changelog section (`src/lib/sections/Details.svelte`) lists the five newest releases as links (heading row and summary, through the new shared `src/lib/ReleaseHead.svelte`) to `/changelog/#v<version>`, and a link "All N releases". The `<details>` controls go away. Covers R1, R6.
- A new route `src/routes/changelog/` shows every release with its notes. Its `+page.server.ts` renders the notes with `src/lib/server/notes.ts` at build time, so marked stays out of the browser; the home page's `+page.server.ts` goes away. Covers R1, R2, R4, R5, R7.
- The footer (`src/lib/layout/Footer.svelte`) and the top bar (`src/lib/layout/TopBar.svelte`) link to the page. `scripts/share-cards.ts` gets a `changelog` card (`static/share/changelog.png`). Covers R7.
- Tests: `tests/changelog.spec.ts` covers both pages; `tests/fixtures/two.json` gets three older one-line releases (six in all); `tests/links.spec.ts`, `tests/share.spec.ts` and `tests/empty.spec.ts` add the changelog page. Covers R6.S1, R6.S2, R6.S3, R7.S1, R7.S2, and R1, R2, R4, R5 on the new page.
