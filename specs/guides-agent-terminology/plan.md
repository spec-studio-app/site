# Plan: Guides: harness-neutral agent terminology

## Approach
A text change in the five Markdown guides of `src/guides/`, with the share cards built again and the tests updated. No code path changes.

- **The actor.** Each "Claude" that acts (writes, plans, builds, runs, asks) becomes "the agent". Where the agent is introduced (get-started, the first paragraph), it is "your coding agent". "Claude session(s)" becomes "agent session(s)".
- **The names that stay.** Claude Code, Claude AI, claude.ai, claude.com, the Claude app, a Claude account, the weekly Claude budget, the `claude` command, and labels that the app shows with the Claude Code harness ("Message from Claude AI", the View menu item, the pane title). The app builds these labels from the harness name (`TurnRules.swift`, `main.swift`), so the site keeps them as the app shows them today.
- **The relay.** The summary, the first paragraph and the diagram say "MCP client", with Claude AI surfaces as examples. Step 6 keeps its heading and gets one line for other MCP clients.
- **One mention of the first harness.** The first paragraph of get-started says that Claude Code is the first harness. The app guide's "The harness" section already says so and stays.
- **A guard.** A new Playwright test loads each guide, removes the allowed names from the text of the guide and its picture alt texts, and fails on any "Claude" that is left. This keeps the guides neutral after later edits.
- **Share cards.** `npm run share-cards` renders `static/share/<slug>.png` from the front matter; only the relay summary changes, but the script renders all cards, so the commit holds only the PNGs whose bytes change.
- **Out of the change:** `src/lib/protos/index.ts` (the pictures show the app's labels), the videos and their captions (decision), the home page, `releases.json`, and technical names such as `claude-tools`. The comment in `src/lib/protos/critter.ts` ("works with Claude") becomes "works with the agent", as a small cleanup.

## Repos
| Repo | Why it changes | Merge order |
|---|---|---|
| spec-studio-site | The guides, the relay share card and the tests | 1 |

## Steps
1. spec-studio-site: get-started and app guides use "the agent", "agent session" and "your coding agent"; the first paragraph says Claude Code is the first harness; the window alt text says "the agent session"; the critter comment. Covers R1, R2, R4.
2. spec-studio-site: the relay guide, backends and backend-plugins: "MCP client" in the summary, the first paragraph and the diagram, a line for other MCP clients in step 6, "agent session" for the message flow; build the share cards again with `npm run share-cards`. Covers R1, R3, R4.
3. spec-studio-site: tests in `tests/guides.spec.ts`: the guard against "Claude" as the actor in every guide, the relay's MCP client text and diagram, the get-started first harness line, the window alt text; update tests that checked old texts. Run `npm test`. Covers R1, R2, R3, R4, R5.

## Tests
- R1.S1: `tests/guides.spec.ts`, the app guide test checks that each of the five stages starts with "The agent" and has no "Claude writes/studies/builds/runs".
- R1.S2: `tests/guides.spec.ts`, the guard test checks that no guide contains "Claude session".
- R1.S3: `tests/guides.spec.ts`, a new guard test for each guide slug: the guide text plus alt texts, with the allowed names removed, has no "Claude".
- R2.S1: `tests/guides.spec.ts`, the get-started test checks "your coding agent", "Claude Code is the first" and still "Claude Code" in the requirements.
- R2.S2: `tests/guides.spec.ts`, the app guide test checks "Spec Studio 0.11 has one harness: Claude Code" and `/usage` in the usage ring text.
- R3.S1: `tests/guides.spec.ts`, the relay test checks "any MCP client" and the three examples; the share card is checked by looking at `static/share/relay.png` after `npm run share-cards`.
- R3.S2: `tests/guides.spec.ts`, the relay test checks the diagram code block starts with "MCP client".
- R3.S3: `tests/guides.spec.ts`, the steps test keeps "Step 6: Add the connector in Claude AI" and checks the line for other MCP clients.
- R3.S4: `tests/guides.spec.ts`, the relay test checks "Message from Claude AI" and "the agent session" in the messages section.
- R4.S1: run `npm run share-cards`, then read `static/share/relay.png` and check the new summary.
- R4.S2: `tests/guides.spec.ts`, checks the alt text of `.proto[data-proto="window"]` contains "the agent session".
- R5.S1: `npm test` passes in full.

## Risks
- A guide sentence that names a Claude Code fact could turn wrong as "the agent" (for example the usage ring reads Claude Code's login). The plan keeps those sentences and the guard allows their names.
- The share-cards script can change PNG bytes of cards whose text did not change (font rendering). The commit then adds only the relay card and any card whose summary changed.
