# A readable changelog on the home page

the changleog section of the home page is eally ugly. lets improve that a bit.

The changelog on the home page shows each release's notes as one block of plain text. The "- " list markers show as raw text, the six releases make a column of about 4,900 px at 1440 px wide, and a long command name runs out of the column. After this change, each release has a clear heading, its notes show as a real list, only the newest release is open, and nothing runs out of the column.

## Scope

### In scope
- The changelog section of the home page (`src/lib/sections/Details.svelte`): its markup and styles.
- How a release's notes show: the first line as a summary, the rest as formatted text (paragraphs and bullet lists).
- Older releases collapse, and a reader can open each one.
- The changelog tests in `tests/changelog.spec.ts`, changed for the new markup.

### Out of scope
- The release data (`src/lib/releases.json`) and the release pipeline that writes it.
- The Requirements column next to the changelog, and the rest of the home page.
- A separate changelog page, an RSS feed, or links to each GitHub Release.

## Requirements

### R1 Each release has a clear heading
Each release starts with a heading row: the version, then the date. The first line of the notes shows below that row as the release's summary, in the body text style.

#### R1.S1 The heading row shows the version and the date
- Given the site with the releases 0.2.0 (Dec 3, 2026) and 0.1.0 (Nov 24, 2026)
- When a reader opens the home page
- Then the changelog shows the releases newest first
- And each release shows its version and its date on one row, the version in a stronger weight than the date
- And the first line of the notes shows below that row

### R2 The notes show as formatted text
The lines after the first line of the notes show as formatted text. Lines that start with "- " show as a bulleted list, without the "- " text. Other lines show as paragraphs. The notes show no HTML that the notes text contains.

#### R2.S1 A bullet list shows as a list
- Given a release whose notes have lines that start with "- "
- When a reader opens the release
- Then each such line shows as an item of a bulleted list
- And no item starts with the text "- "

#### R2.S2 Plain lines show as text, in order
- Given a release whose notes have plain lines after the first line, with no "- "
- When a reader opens the release
- Then those lines show below the summary, in their order

#### R2.S3 Notes with only one line
- Given a release whose notes have only one line
- When a reader opens the home page
- Then the release shows its heading row and the summary, and no empty block below

### R3 Only the newest release is open
The newest release shows its full notes. Each older release shows its heading row and summary, and a control that opens its full notes. The control works with the keyboard and a screen reader, and needs no script.

#### R3.S1 The newest release is open, the others closed
- Given the site with two or more releases, each with notes of more than one line
- When a reader opens the home page
- Then the full notes of the newest release show
- And the full notes of the older releases do not show

#### R3.S2 A reader opens an older release
- Given the home page with an older release closed
- When the reader clicks its heading row, or moves the focus to it and presses Enter
- Then the full notes of that release show
- And a second click closes them again

### R4 The changelog fits its column
No text of the changelog runs out of its column, at a desktop width and at a phone width. A long word, for example a command with many "|" characters, wraps.

#### R4.S1 A long word wraps at a phone width
- Given a release whose notes contain a word wider than the column
- When a reader opens the home page at 390 px wide and opens that release
- Then no element of the changelog is wider than the changelog column
- And the page has no horizontal scroll

### R5 The changelog stays a static page
The changelog still reads its data at build time and makes no request to the GitHub API. The empty state still shows "No release yet." when there is no release.

#### R5.S1 No GitHub API call
- Given requests to api.github.com fail
- When a reader opens the home page
- Then the changelog shows all releases
- And the page makes no request to api.github.com

#### R5.S2 No release yet
- Given the site with no release
- When a reader opens the home page
- Then the changelog shows "No release yet."

## Edge cases
- Notes with an empty line between the summary and the list: the empty line adds no extra space.
- Notes that contain "<" or "&": they show as text, not as HTML.
- Only one release: it is open, and there is no closed release.
- The dark theme: the heading row, the list and the open control use the theme colors.

## Assumptions
- "Improve that a bit" means a visual cleanup of the existing section, not a new changelog page. The section stays in the same place and keeps its two-column layout with the Requirements column.
- The notes are Markdown-like text from the git tag message. Only the first line, paragraphs and "- " lists need formatting. The `marked` package, which the guides already use, is a good fit, with HTML in the notes escaped.
- Closing the older releases is the main way to make the column shorter. The newest release stays open because it is what most readers want.
- A native `<details>`/`<summary>` element is the open control, so the page needs no script and works with the keyboard.
- The tests change where they check the old markup (the "·" separators and the plain multi-line text block).
