# The concept

A text change in the guides. Each scene shows a place on the site before and after the change, in the order that a new reader meets it.

## 1. Get started: the first paragraph
Before: "Spec Studio is a Mac app for spec-driven development with Claude Code. You describe a change. Claude writes a spec and a plan, builds the change, opens draft pull requests and reviews them."

After: "Spec Studio is a Mac app for spec-driven development with your coding agent. You describe a change. The agent writes a spec and a plan, builds the change, opens draft pull requests and reviews them. Spec Studio runs the agent in a harness: Claude Code is the first."

The requirements still say "Claude Code, signed in. Spec Studio runs `claude` in its own terminals."

## 2. Get started: your first spec
Before: "Spec Studio starts a Claude session for the spec. In Autopilot, Claude writes the spec…"

After: "Spec Studio starts an agent session for the spec. In Autopilot, the agent writes the spec…"

## 3. The app guide: the window and the five stages
Before: "**The Claude session** of the selected spec, a real terminal that runs `claude`. You talk to Claude here." and "1. **Spec.** Claude writes `spec.md`…"

After: "**The agent session** of the selected spec, a real terminal that runs the agent (`claude` in Claude Code). You talk to the agent here. Its header shows the harness name." and "1. **Spec.** The agent writes `spec.md`…"

The picture of the window keeps the app's real labels (the pane title "Claude", "Claude is working"). Its alt text says "4 the agent session". The View menu item stays "Claude (⌃⌘C)", because the app names it so.

## 4. The app guide: chats, the studio command and the usage ring
- "A **chat** is a Claude session with no spec" becomes "A **chat** is an agent session with no spec".
- "its Claude sessions use it" becomes "its agent sessions use it".
- The usage ring keeps "your weekly Claude budget", Claude Code and `/usage`: these are facts about the Claude Code harness.

## 5. The relay guide
Summary before: "Reach your specs from claude.ai, the Claude app or another computer, also while the Mac is offline."

Summary after: "Reach your specs from any MCP client, such as claude.ai, the Claude app or another computer, also while the Mac is offline." The share card shows it too.

The first paragraph says "With it, an MCP client (for example claude.ai, the Claude app on your phone, or Claude Code on another computer) can list, read, make and start the specs…".

The diagram before and after:

```
Before:  Claude AI ──HTTPS (OAuth)──▶ relay ◀──WebSocket── studio agent (Mac)
After:   MCP client ──HTTPS (OAuth)──▶ relay ◀──WebSocket── studio agent (Mac)
```

"Step 6: Add the connector in Claude AI" stays, with a new last line: "Another MCP client adds the same URL as a remote MCP server, with its own steps." The message text "Message from Claude AI" stays, because the app types it so.

## 6. The videos
The app video and the relay video stay as they are, with their voice and their captions. They show Claude Code, the first harness, at work.

## What does not change
- The home page, which PR #30 made neutral.
- The app, the relay and the plugin.
- The labels inside the site's pictures of the app.
- Every command, tool and setting name, and technical names such as `npm run claude-tools`.
- The changelog.

## Decisions

### What happens to the two videos, whose voice says "Claude"?
- Options: leave the videos, their voice and their captions as they are; write a new narration with "the agent", and build both videos again with a new voice and captions; change only the captions.
- Recommended: leave the videos, their voice and their captions as they are, because the captions must say what the voice says, the videos really show Claude Code at work, and a new voice is a separate job with the video tool and a music file.
- Answer: leave the videos, their voice and their captions as they are.

### What do the site's pictures of the app show?
- Options: the labels that the app really shows ("Claude is working", "MCP URL for Claude AI"); neutral labels ("The agent is working").
- Recommended: the labels that the app really shows, because the pictures must match the app.
- Answer: the labels that the app really shows (from the description: keep each setting name exactly as the app has it).
