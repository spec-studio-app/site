# Home page: the tools Spec Studio gives Claude

Add a section to the site's home page that shows the tools Spec Studio gives a Claude session, and why they make Spec Studio a flexible companion to the harness.

Source: the explainer page https://claude.ai/artifact/1kkRWwvXiAkm3z4Fx9u6ed (add it as a reference). Use its content, not its look: the section must use the site's own design (src/app.css, the existing sections in src/lib/sections/, the critters).

Content to bring over:
- The four channels around one Claude session: the `studio` command line, the remote MCP tools of the relay (Claude AI on the phone or web), the plugin hooks, and the mail between sessions. A diagram shows them; on a phone it stacks.
- The counts: studio commands, remote MCP tools, hook commands. The numbers must not go stale: take them from the release data or a script at build time, or leave numbers out.
- The tool catalogue in groups by job: Run the spec, Show the user, Talk, Ship, Organize, Remote MCP. Each tool has one short line.
- "Why it is flexible": any harness, the three modes, many repos for one spec, one set of rules for the app, the CLI and the relay, control from anywhere, safe defaults, clear exit codes, the user stays in the loop.
- The real example: two release requests coordinated across three sessions by session mail. On the public site, use no person's name; say "the user".

Rules:
- Place it on the home page after the existing sections that explain the stages, where it fits best. Link to the relay guide (src/guides/relay.md) and the app guide for more.
- Check each command and tool name against `studio help` of the current app release and the relay's tool list. Name only what exists.
- Light and dark themes, desktop and phone. Add shots of the section in all four to the spec folder.
- The existing tests (Playwright) pass, with a test that the section renders.

## Summary

The home page explains the five stages, but not what Spec Studio gives the agent session itself. A new section, "What Spec Studio gives your coding agent", sits between "The five stages" and the requirements and changelog. It shows the four channels around one agent session in a diagram, three counts that come from a data file with the app and relay versions, a catalogue of the tools by job, eight reasons why Spec Studio is a flexible companion, and one real example of session mail. It uses the site's paper, ink, serif and mono type, and one critter.

## Repos
- spec-studio-site (home): the new section, its data file and the script that makes it, the home page, the tests and the shots (`src/routes/+page.svelte`, `src/lib/sections/`).
- spec-studio (looked at, no change): `studio help` of release 0.11.7 and the plugin's `hooks/hooks.json` are the source of the command names and the hook commands. The script reads them; the app does not change.
- spec-studio-relay (looked at, no change): `src/tools.ts` at tag v0.10.0 is the source of the remote MCP tool names. The script reads it; the relay does not change.

## Scope

### In scope
- A new home section after "The five stages" and before the requirements and changelog.
- The diagram of the four channels, which stacks on a phone.
- Three counts (studio commands, remote MCP tools, hook commands) and the versions they come from.
- The catalogue in six groups, one short line for each tool.
- "Why it is flexible" with its eight points.
- The example of two releases across three sessions, with no person's name.
- Links to the relay guide and the app guide.
- A script that reads the names from the app and the relay, and a data file that the build reads.
- A Playwright test for the section, and shots in light and dark, desktop and phone, in the spec folder.
- Harness-neutral texts on the rest of the home page (the user asked in Review): the hero, the five stages, the page description, the home share card and the summary of the guides page say "your coding agent" or "the agent". The requirements keep "Claude Code installed", the only harness today.

### Out of scope
- A change to the app, the relay or the plugin.
- The "What one prompt can start" part of the explainer.
- The look of the explainer (its steel colors, red wires and Inter type).
- A new page or a new guide.
- A change to the other home sections, except the harness-neutral texts above.
- The text of the guides.

## Requirements

### R1 The section is on the home page after the stages
The home page shows the section "What Spec Studio gives your coding agent" after "The five stages" and before the requirements and changelog. It uses the site's colors, type and rules, and one critter.

#### R1.S1 The section renders in its place
- Given the built site
- When a visitor opens the home page
- Then the heading "What Spec Studio gives your coding agent" shows after the heading "The five stages"
- And it shows before the requirements

#### R1.S2 The section follows the theme
- Given the system setting is dark
- When a visitor opens the home page
- Then the section uses the dark paper and ink of the site, with no fixed light color

### R2 A diagram shows the four channels around one agent session
The diagram has one agent session in the middle and four channels around it: the command line, remote MCP, hooks and messaging between sessions. Each channel has a title, one line about its job and a few of its real names. On a phone the diagram stacks: the session first, then the four channels.

#### R2.S1 Four channels on a wide screen
- Given a window 1280 pixels wide
- When the visitor scrolls to the diagram
- Then the agent session shows in the middle with two channels on each side, and a line joins each channel to the session

#### R2.S2 The diagram stacks on a phone
- Given a window 390 pixels wide
- When the visitor scrolls to the diagram
- Then the agent session shows first and the four channels show under it in one column
- And no part of the section goes past the right edge of the window

#### R2.S3 A screen reader reads the channels as a list
- Given a screen reader
- When it reads the diagram
- Then it reads the agent session and the four channels as text, and the joining lines are hidden from it

### R3 The counts come from a data file with the versions
The section shows three counts: studio commands, remote MCP tools and hook commands. The build counts the names in a data file that a script makes from `studio help`, the plugin's hooks and the relay's tool list. The section names the app and relay versions of that file.

#### R3.S1 The counts match the data file
- Given the data file holds 43 studio commands, 12 remote MCP tools and 3 hook commands from app 0.11.7 and relay 0.10.0
- When the site builds
- Then the section shows 43, 12 and 3
- And a line under them says "From Spec Studio 0.11.7 and relay 0.10.0."

#### R3.S2 A newer released app makes the data stale
- Given the newest release in `src/lib/releases.json` is app 0.12.0
- And the data file is from app 0.11.7
- When the tests run
- Then a test fails and says to run the script that makes the data file again

#### R3.S3 The script reads the real names
- Given Spec Studio 0.11.7 and the relay checkout at tag v0.10.0 on the Mac
- When the user runs the script
- Then the data file lists each command of `studio help`, each studio command of the plugin's hooks and each tool of the relay, with the two versions

### R4 The catalogue groups each tool by its job
The catalogue has six groups: Run the spec, Show the user, Talk, Ship, Organize and Remote MCP. Each tool has its name in mono type and one short line. The section names only commands and tools that are in the data file.

#### R4.S1 Six groups in order
- Given the home page
- When the visitor reads the catalogue
- Then it shows the groups Run the spec, Show the user, Talk, Ship, Organize and Remote MCP, in that order, each with at least three tools

#### R4.S2 Each name exists
- Given the data file
- When the tests run
- Then each name in the catalogue and in the diagram is a command, a hook command or a remote MCP tool of the data file

### R5 "Why it is flexible" shows eight points
The section lists eight points: any harness (Claude Code is the first harness), three ways to work, many repos for one spec, one set of rules, control from anywhere, safe by default, clear exit codes and the user stays in the loop. Each point has a short title and one or two sentences.

#### R5.S1 Eight points
- Given the home page
- When the visitor reads "Why it is flexible"
- Then it shows eight points, each with a title and a text

### R6 A real example shows messaging across three sessions
The example tells how one chat coordinated two release requests across three sessions with messaging between sessions, as a timeline of six steps. It names the sessions by their spec names and says "the user" for the person.

#### R6.S1 The timeline uses no person's name
- Given the home page
- When the visitor reads the example
- Then the timeline has six steps with the sender of each
- And the text says "the user" and has no person's name

### R7 The section links to the guides
The section ends with links to the relay guide and the app guide.

#### R7.S1 The links open the guides
- Given the home page
- When the visitor clicks "The relay guide"
- Then the relay guide opens
- And "The app guide" opens the app guide

### R8 Tests and shots
The Playwright tests pass, with a test that the section renders. The spec folder has shots of the section in light and dark, on a desktop and on a phone.

#### R8.S1 The section test passes
- Given the site's tests
- When `npm test` runs
- Then all tests pass, the new section test too

#### R8.S2 Four shots in the spec folder
- Given the built site
- When the build of the spec ends
- Then the spec folder has four shots of the section: light desktop, dark desktop, light phone and dark phone

## Edge cases
- A count of zero in the data file: the build fails, so the page never shows "0 remote MCP tools".
- The relay checkout is not on the Mac: the script stops with a message that names the missing path, and writes nothing.
- A long tool name (`upload_attachment`, `send --reply-to`) on a phone: it wraps under the name column and does not go past the edge.
- Reduced motion: the section has no animation that needs a stop; the critter follows the site's reduced-motion rule.
