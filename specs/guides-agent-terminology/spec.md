# Guides: harness-neutral agent terminology

Clean up the agent terminology on the site, so that nothing reads as Claude specific. Spec Studio is harness agnostic: the app talks to the coding agent through a harness adapter, and Claude Code is the first (today the only) harness.

Follow-up of the spec home-claude-tools (PR #30), which made the home page neutral: "What Spec Studio gives your coding agent", "One agent session", "the agent" in the hero and the five stages, "messaging between sessions" (not "mail"), and the relay as "a remote MCP server into your studio" for any MCP client (not "a remote line to Claude AI").

What to change:
- The guides in src/guides/ (get-started, app, relay, backends, backend-plugins): "Claude" as the actor becomes "the agent" or "your coding agent"; "a Claude session" becomes "an agent session"; "Claude AI" as the only relay client becomes "an MCP client" (Claude AI may stay as one example where the steps are specific to it, for example adding the connector).
- The front matter summaries of the guides, and the share cards that come from them (npm run share-cards).
- Any other page text, alt text, meta description or video caption that says Claude where it means the agent.

Rules:
- Keep "Claude Code" where it is a fact about today: the requirement "Claude Code installed", the harness setting, the plugin of the Claude Code harness, and steps that only work in Claude Code (Remote Control, its slash commands). Say once, where it fits, that Claude Code is the first harness.
- Keep each command, tool and setting name exactly as the app and the relay have it.
- Use the same terms as the home page: "your coding agent", "the agent", "agent session", "harness", "messaging between sessions", "MCP client".
- The existing tests (Playwright) pass; update tests that check old texts.

## Summary

The five guides and a few site texts still say "Claude" where they mean the coding agent, and "Claude AI" as if it were the only client of the relay. After this change they use the home page's terms ("the agent", "your coding agent", "agent session", "MCP client"), and keep "Claude Code" and "Claude AI" only where a fact or a step is specific to them. Pictures of the app keep the labels that the app really shows.

## Repos
- spec-studio-site (home): the guides (`src/guides/*.md`), their share cards (`static/share/*.png`), the comment of `src/lib/protos/critter.ts`, the alt texts in the guides, and the tests that check old texts (`tests/guides.spec.ts`). The need: 50 "Claude" mentions in `src/guides/`, most of them as the actor.
- spec-studio (the app): no change. Its window says the harness name ("Claude is working", "MCP URL for Claude AI"), so the site's pictures of the app keep those labels (`Sources/SpecStudio/App/TurnRules.swift`, `Views/Settings/RemoteRelayPane.swift`).
- spec-studio-relay: no change. The relay's tool names and the text "Message from Claude AI" stay as they are.

## Scope

### In scope
- The text of the five guides in `src/guides/`: get-started, app, relay, backends, backend-plugins.
- The front matter `summary` of each guide that names Claude, and the share cards made from the summaries (`npm run share-cards`).
- The alt text of the pictures in the guides, where it says Claude for the agent.
- Code comments with user-facing wording in `src/lib/protos/critter.ts`.
- The Playwright tests that check the old texts.

### Out of scope
- The home page, which PR #30 made neutral.
- The app, the relay and the plugin, and their texts.
- The labels inside the site's pictures of the app (`src/lib/protos/index.ts`): "Claude is working", the pane title "Claude", "MCP URL for Claude AI", "Message from Claude AI". The app shows them with the Claude Code harness.
- Technical names in the site's code: `claude-tools.ts`, `claude-tools.json`, `npm run claude-tools`, the test ID `claude-tools`.
- The two videos, their voice and their captions (`static/video/*.vtt`): the captions must say what the voice says.
- The changelog entries (`src/lib/releases.json`): they are the history of each release.

## Requirements

### R1 The guides name the agent, not Claude
In the five guides, the actor that writes, plans, builds, reviews and runs commands is "the agent" (or "your coding agent" where it is introduced). A session is an "agent session". "Claude" stays only inside a name: Claude Code, Claude AI, claude.ai, the Claude app, a Claude account, the weekly Claude budget.

#### R1.S1 The stages in the app guide
- Given the app guide at `/guides/app/`
- When a reader reads "The five stages"
- Then each stage says "The agent writes…", "The agent studies…", "The agent builds…", "The agent runs…"
- And the text has no "Claude writes", "Claude studies", "Claude builds" or "Claude runs"

#### R1.S2 The sessions
- Given the app guide and the get-started guide
- When a reader reads about the window, chats and the `studio` command
- Then the window part is "the agent session" of the selected spec, a chat is "an agent session with no spec", and the `studio` command is used by "its agent sessions"
- And no guide has the words "Claude session" or "Claude sessions"

#### R1.S3 No "Claude" as the actor
- Given the HTML of every guide page
- When a test removes the allowed names (Claude Code, Claude AI, claude.ai, claude.com, the Claude app, a Claude account, the Claude budget, `claude` in code) from the text
- Then no word "Claude" is left

### R2 Claude Code is the first harness, said once
The get-started guide says that Spec Studio runs your coding agent in a harness, and that Claude Code is the first harness. The requirement "Claude Code, signed in" stays. Steps that only work in Claude Code keep its name.

#### R2.S1 Get started
- Given the get-started guide
- When a reader reads the first paragraph and the requirements
- Then the first paragraph says "spec-driven development with your coding agent" and that Claude Code is the first harness
- And the requirements still list Claude Code, signed in, and the `claude` command that Spec Studio runs

#### R2.S2 The facts about Claude Code stay
- Given the app guide
- When a reader reads "The harness" and "The weekly budget"
- Then "Spec Studio 0.11 has one harness: Claude Code" stays
- And the usage ring still names Claude Code, the Claude account and `/usage`, because those facts are specific to Claude Code

### R3 The relay works with any MCP client
The relay guide and its summary describe the relay as a remote MCP server that any MCP client can use. Claude AI stays as the example in the steps that are specific to it.

#### R3.S1 The summary and the first paragraph
- Given the relay guide
- When a reader reads its summary and its first paragraph
- Then they say that an MCP client reaches your specs, with claude.ai, the Claude app and Claude Code on another computer as examples
- And the share card of the relay guide shows the new summary

#### R3.S2 The diagram
- Given the diagram of how the relay connects
- When a reader looks at the left end of it
- Then it starts with "MCP client", not "Claude AI"

#### R3.S3 The connector step keeps Claude AI
- Given the relay guide
- When a reader reaches step 6
- Then the heading is still "Step 6: Add the connector in Claude AI", with the steps for Claude AI
- And a sentence says that another MCP client adds the same URL in its own way

#### R3.S4 The message prefix stays
- Given the section about messages
- When a reader reads how a message reaches a session
- Then the text "Message from Claude AI" stays as the app types it, and the sentence around it says "the agent session" and "the agent"

### R4 Summaries, share cards and alt text agree with the text
Each guide's summary, its share card and the alt text of its pictures use the same terms as its text.

#### R4.S1 Share cards
- Given the guides with a changed summary
- When `npm run share-cards` runs
- Then the share card of each of those guides shows its new summary

#### R4.S2 Alt text of the window
- Given the picture of the window in the app guide
- When a screen reader reads its alt text
- Then the fourth part is "the agent session", not "the Claude session"

### R5 The tests pass
The Playwright tests pass. A test that checks an old text checks the new text.

#### R5.S1 The test run
- Given the changed guides and tests
- When `npm test` runs
- Then every test passes, with a test for R1.S3 and for the relay's MCP client text
