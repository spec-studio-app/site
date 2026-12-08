# The concept

[Open the prototype](design/prototype.html)

The prototype shows the section in the site's look, with the real names of Spec Studio 0.11.7 and relay 0.10.0. Use its buttons for light and dark, desktop and phone, or **Play the tour**.

## 1. The section after the stages
You scroll the home page past "The five stages". A strong rule starts the new section, "What Spec Studio gives your coding agent". The lede says that Spec Studio sits beside the harness of your coding agent and gives each agent session four channels (a command line, a remote MCP server into your studio, hooks and messaging between your sessions), and that all four read and write the same specs that the app shows.

## 2. Three counts
Under the lede, three large tan numerals in the style of the stage numbers: **43** studio commands, **12** remote MCP tools, **3** hook commands. A small line under them says "From Spec Studio 0.11.7 and relay 0.10.0." The build counts the names in a data file, so the numbers and the names on the page always agree.

## 3. The diagram of the four channels
In the middle, a box with one critter at its laptop: "One agent session. A spec session or a chat, in its own harness." Two channels on each side, each joined to the box by a dashed ink line:
- **Command line**: the session drives its spec. `new`, `status`, `approve --auto`, `focus`, `push`, `pr refresh`.
- **Remote MCP**: your studio, from any MCP client on a phone, the web or another computer. `make_spec`, `start_spec`, `read_spec`, `send_message`.
- **Hooks**: the app sees what Claude does. `turn`, `usage record`, `local-answer`.
- **Messaging between sessions**: your sessions work as a team. `sessions`, `send --to`, `send --reply-to`, `inbox`.

## 4. Every tool has one job
A catalogue in six groups, three columns on a desktop: Run the spec, Show the user, Talk, Ship, Organize and Remote MCP. Each tool has its name in mono type and one short line, for example `deploy wait` "hold Shipped until a deploy step". The Remote MCP group lists all 12 relay tools; `list_benches` says "an older name of list_chats".

## 5. Why it is flexible
Eight short points in four columns, each with a title and one or two sentences: Any harness (Claude Code is the first), Three ways to work, Many repos one spec, One set of rules, From anywhere, Safe by default, Clear exit codes (3, 4 and 5), You stay in the loop.

## 6. Two releases, three sessions
On the left, the story in two sentences. On the right, a timeline of six steps, each with its sender in mono type: the chat reads the tags, asks `chats-replace-benches` for relay 0.10.0, gets the answer "I ask the user first", sends "The user says go", and `cmd-w-closes-shell` and `chats-replace-benches` finish their work. The text says "the user" and has no person's name.

## 7. Links to the guides
The section ends with two links: "The relay guide →" and "The app guide →". The requirements and changelog follow, as today.

## 8. On a phone
The counts stay in one row of three. The diagram stacks: the agent session first, then the four channels in one column, each with a tan rule on its left; the dashed lines do not show. The catalogue, the eight points and the timeline each take one column. Nothing goes past the right edge.

## 9. The dark theme
With the system in dark mode, the section uses the site's dark paper and cream ink, and the tan of the numerals turns lighter, as in the stages.

## What does not change
- The video, the requirements and the changelog. The hero, the five stages and the page description only change "Claude" to "your coding agent" or "the agent" (the user asked in Review).
- The guides and their pages.
- The app, the relay and the plugin.
- The site's colors, type and the critter set.

## Decisions

### Where do the three counts come from?
- Options: a data file from a script, with the versions on the page and a test that fails when `waits-for` names a newer release; the app's release pipeline writes the data file at each release; no numbers.
- Recommended: a data file from a script, with the versions on the page and a test that fails when `waits-for` names a newer release, because the build never shows a count that does not match its names, the page says which release it describes, and it needs no change in the app or the relay repo.
- Answer: a data file from a script, with the versions on the page and a test that fails when `waits-for` names a newer release.

### Does the catalogue show every tool, or hide it behind a button?
- Options: show all six groups open; show the group titles and open each group on a click.
- Recommended: show all six groups open, because the catalogue is the main content of the section and a search on the page then finds each name.
- Answer: show all six groups open.

### Where on the home page does the section go?
- Options: after "The five stages", before the requirements and changelog; after the requirements and changelog.
- Recommended: after "The five stages", before the requirements and changelog, because it continues the story of the stages.
- Answer: after "The five stages", before the requirements and changelog (from the description).

### What happens when the tool data is older than a release?
- Options: the test passes and prints a reminder, and the page keeps its version line; the test fails only when the released app in the changelog is newer than the data file; the test fails when `waits-for` names a newer version (as now).
- Recommended: the test passes and prints a reminder, and the page keeps its version line, because `waits-for` names the next version before it is released, so a failing test blocks every site PR and the deploy until the release, and the version line already tells the reader which release the counts describe.
- Answer: the test fails only when the newest app in the changelog (`src/lib/releases.json`) is newer than the data file.

### What does the section call the session, now that it must be harness agnostic?
- Options: "What Spec Studio gives each agent session", with "One agent session" in the diagram; "What Spec Studio gives your coding agent", with "One agent session"; keep "Claude" and add a line about other harnesses.
- Recommended: "What Spec Studio gives each agent session", with "One agent session" in the diagram, because the channels belong to the session in any harness, and Claude Code shows only as the first harness.
- Answer: "What Spec Studio gives your coding agent", with "One agent session" in the diagram.
