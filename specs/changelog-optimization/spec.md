# A readable changelog on the home page

the changleog section of the home page is eally ugly. lets improve that a bit.

The changelog on the home page shows each release's notes as one block of plain text. The "- " list markers show as raw text, the six releases make a column of about 4,900 px at 1440 px wide, and a long command name runs out of the column. After this change, the home page lists only the newest release titles, and each title links to a new changelog page. That page shows every release with a clear heading and its notes as a real list. Nothing runs out of the column.

## Scope

### In scope
- The changelog section of the home page (`src/lib/sections/Details.svelte`): a short list of release titles that link to the changelog page.
- A new changelog page at `/changelog/` with every release and its full notes, its share card, and a link to it in the footer.
- How a release's notes show on that page: the first line as a summary, the rest as formatted text (paragraphs and bullet lists).
- The changelog tests in `tests/changelog.spec.ts`, changed for the new markup, and the page lists of the link and share tests.

### Out of scope
- The release data (`src/lib/releases.json`) and the release pipeline that writes it.
- The Requirements column next to the changelog, and the rest of the home page.
- An RSS feed, or links to each GitHub Release.

## Requirements

### R1 Each release has a clear heading
On the home page and on the changelog page, each release starts with a heading row: the version, then the date. The first line of the notes shows below that row as the release's summary, in the body text style.

#### R1.S1 The heading row shows the version and the date
- Given the site with the releases 0.2.0 (Dec 3, 2026) and 0.1.0 (Nov 24, 2026)
- When a reader opens the home page or the changelog page
- Then the releases show newest first
- And each release shows its version and its date on one row, the version in a stronger weight than the date
- And the first line of the notes shows below that row

### R2 The notes show as formatted text
On the changelog page, the lines after the first line of the notes show as formatted text. Lines that start with "- " show as a bulleted list, without the "- " text. Other lines show as paragraphs. The notes show no HTML that the notes text contains.

#### R2.S1 A bullet list shows as a list
- Given a release whose notes have lines that start with "- "
- When a reader opens the changelog page
- Then each such line shows as an item of a bulleted list
- And no item starts with the text "- "

#### R2.S2 Plain lines show as text, in order
- Given a release whose notes have plain lines after the first line, with no "- "
- When a reader opens the changelog page
- Then those lines show below the summary, in their order

#### R2.S3 Notes with only one line
- Given a release whose notes have only one line
- When a reader opens the changelog page
- Then the release shows its heading row and the summary, and no empty block below

### R3 (Removed)
The first version of this spec closed the older releases on the home page. The home page now lists titles only (R6), so R3 no longer applies.

### R4 The changelog fits its column
No text of the changelog, on the home page or on the changelog page, runs out of its column, at a desktop width and at a phone width. A long word, for example a command with many "|" characters, wraps.

#### R4.S1 A long word wraps at a phone width
- Given a release whose notes contain a word wider than the column
- When a reader opens the changelog page at 390 px wide
- Then no element of the changelog is wider than the changelog column
- And the page has no horizontal scroll

### R5 The changelog stays a static page
The home page and the changelog page read their data at build time and make no request to the GitHub API. The Markdown parser does not load in the browser. Both show "No release yet." when there is no release.

#### R5.S1 No GitHub API call
- Given the site with six releases, and requests to api.github.com fail
- When a reader opens the home page or the changelog page
- Then the home page shows its five newest releases, and the changelog page shows all six
- And neither page makes a request to api.github.com

#### R5.S2 No release yet
- Given the site with no release
- When a reader opens the home page or the changelog page
- Then the changelog shows "No release yet."

### R6 The home page lists release titles
The changelog section of the home page lists the five newest releases, newest first, with their heading rows and summaries and no notes. Each release links to its place on the changelog page. Below the list, a link "All N releases" goes to the changelog page.

#### R6.S1 The home page shows titles only
- Given the site with more than five releases
- When a reader opens the home page
- Then the changelog section lists the five newest releases, newest first
- And no release notes after the first line show

#### R6.S2 A title opens its release on the changelog page
- Given the home page
- When the reader clicks the 0.2.0 release
- Then the changelog page opens at the 0.2.0 release

#### R6.S3 A link goes to all releases
- Given the site with six releases
- When a reader opens the home page
- Then a link "All 6 releases" shows below the list
- And it opens the changelog page

### R7 The changelog page shows every release
A page at `/changelog/` shows every release, newest first, with its heading row, its summary and its formatted notes. Each release has an anchor (`#v<version>`). The page has the site's top bar, footer and share card, and the footer links to it.

#### R7.S1 The page shows every release with its notes
- Given the site with six releases
- When a reader opens the changelog page
- Then it shows the six releases, newest first, each with the notes it has

#### R7.S2 The footer links to the changelog page
- Given any page of the site
- When the reader clicks "Changelog" in the footer
- Then the changelog page opens

## Edge cases
- Notes with an empty line between the summary and the list: the empty line adds no extra space.
- Notes that contain "<" or "&": they show as text, not as HTML.
- Five releases or fewer: the home page lists them all, and the "All N releases" link still shows.
- The dark theme: the heading rows, the lists and the links use the theme colors.

## Assumptions
- "Improve that a bit" means a visual cleanup of the existing section, not a new changelog page. The section stays in the same place and keeps its two-column layout with the Requirements column.
- The notes are Markdown-like text from the git tag message. Only the first line, paragraphs and "- " lists need formatting. The `marked` package, which the guides already use, is a good fit, with HTML in the notes escaped.
- After the first review, the user found the home section too long and asked for a list of titles that links to another page. The home page shows the five newest releases; five keeps the section about as tall as the Requirements column next to it.
- The changelog page uses the guides' page layout (`.guide-page`), so it matches the other text pages of the site.
- The tests change where they check the old markup (the "·" separators and the plain multi-line text block).
