# Home: an animated story of session messaging

The home page's tools section ends with "Two releases, three sessions": a copy of a real chat, with real spec slugs, versions and a date. The owner does not want real chats in marketing material, and the part reads as a log. This change replaces it with an invented story of a problem and its solution, told by an animated diagram that leads the eye through the flow, beat by beat.

## Repos
- spec-studio-site (home): the story part of the tools section changes (`src/lib/sections/Tools.svelte`, the `story` data in `src/lib/claude-tools.ts`, its test in `tests/tools.spec.ts`).

## Scope

### In scope
- An invented story of six beats: one beat shows the problem (two sessions that do not know of each other start two releases, and the releases collide), five beats show the solution (the release chat reads the state, sends messages, a session asks the user, the user answers once, each session finishes and reports back).
- An outcome line after the last beat.
- A diagram of the sessions as critters and the user, with a message that travels from the sender to the receiver in each beat, and release tags that collide, then merge into one release.
- A panel next to the diagram that shows one beat at a time, with Back and Next buttons.
- A Play, Pause and Replay button and a progress bar with one segment for each beat.
- The story waits for the reader: it plays when the reader clicks Play, Next or a segment, pauses when the diagram leaves the view, and does not loop.
- Reduced motion, no script, phone layout, light and dark, screen readers.
- Playwright tests, and shots in light and dark, desktop and phone, start, middle, end and reduced motion.

### Out of scope
- The section title, the lede, the counts, the channel board, "Every tool has one job", "Why it is flexible", and the two guide links. They do not change.
- Other sections of the home page, the guides, and the app.
- Sound, video, or a new animation library.

## Requirements

### R1 An invented story of a problem and its solution
The part tells an invented story in six beats, each one plain sentence: first the problem, then the solution, then one outcome line. No real spec slug, version, date or person shows.

#### R1.S1 The problem comes first, the outcome last
- Given a reader on the home page
- When the reader steps through the story part of the tools section
- Then the panel shows six beats in order, each with its number, its sender line and one sentence
- And beat 1 tells how two releases collide when the two sessions do not know of each other
- And after beat 6 the outcome line shows: one release, no collision, and the user said yes once

#### R1.S2 No real chat stays in the page
- Given the built site
- When someone searches the home page for chats-replace-benches, cmd-w-closes-shell, 0.10.0, 0.11.7 or 7 December
- Then the search finds none of them
- And the part names "the user" and no person

### R2 The animation leads the eye, one beat at a time
When the reader starts the story, the beats play one after the other. In each beat the diagram shows the sender, the message travels to the receiver, and the panel shows the text of that beat only.

#### R2.S1 The story waits, then plays when the reader starts it
- Given a reader with no preference for reduced motion
- When the diagram comes into view
- Then nothing moves: the panel shows beat 1 and the button reads Play
- When the reader clicks Play
- Then beat 1 plays: the panel shows its text, and the two release tags slide together and clash
- And each later beat plays after the one before, its message travels from its sender to its receiver, and the panel changes to its text

#### R2.S2 A finished beat stays in the diagram
- Given the beats play
- When a beat ends
- Then its message line stays in the diagram, with a numbered badge for that beat beside the line
- And at the end the diagram shows all the lines and the one shipped release, and the outcome line shows under beat 6

#### R2.S3 Back and Next
- Given the story at any beat
- When the reader clicks Next or Back
- Then the panel shows the next or the previous beat, the diagram plays that beat once, and the story waits there
- And Back is off at beat 1, and Next is off at the end

#### R2.S4 A segment for each beat
- Given the progress bar under the diagram
- When a beat plays
- Then its segment fills, the segments before it are full, and the segments after it are empty
- And a click on a segment goes to that beat

#### R2.S5 Pause, no loop, and a replay
- Given the story plays
- When the reader clicks Pause, scrolls the diagram out of view, or hides the tab
- Then the story stops where it is, and it goes on when the reader clicks Play or (if the reader did not pause) when the diagram comes back
- And after the last beat nothing plays again until the reader clicks Replay, which plays from beat 1

### R3 Reduced motion shows the end
With prefers-reduced-motion, the part shows its final state and nothing moves.

#### R3.S1 The final state with no movement
- Given a reader with prefers-reduced-motion: reduce
- When the part comes into view
- Then the diagram shows its final state, the panel shows beat 6 and the outcome line
- And there is no Play button and no progress bar, and nothing moves
- And Back and Next still change the beat, and the diagram shows the end of that beat with no movement

#### R3.S2 Without script
- Given a browser that does not run the page's script
- When the page loads
- Then the part shows its final state, as with reduced motion, and shows no control that does nothing

#### R3.S3 A screen reader hears the whole story
- Given a screen reader
- When it reads the part
- Then it reads all six beats as one list and the outcome line, and the diagram is hidden from it
- And it does not announce each beat while the story plays by itself

### R4 A phone reads it too
On a narrow screen the diagram stacks above the panel, and the animation still reads.

#### R4.S1 The diagram above the panel
- Given a screen 390 px wide
- When the part comes into view
- Then the diagram shows at the full width of the column, with every critter and its name in view, and the controls and the panel follow it
- And the page does not scroll sideways

#### R4.S2 A step with the diagram out of view
- Given a phone where the diagram is out of view
- When the reader clicks Next, Back or Play
- Then the page scrolls the diagram back into view, and the beat plays when the diagram is in view

### R5 The site's own look
The part uses the site's paper, ink, rules, tan, type and critters, in light and in dark.

#### R5.S1 Light and dark
- Given a reader in the light scheme, then in the dark scheme
- When the part shows
- Then its colors come from the site's colors of that scheme, and text has a contrast of at least 4.5:1

### R6 The rest of the section stays
The section title area, the rest of the tools section and the two guide links after the part do not change.

#### R6.S1 The links after the part
- Given the home page
- When the reader comes to the end of the tools section
- Then "The relay guide" and "The app guide" follow the story part and open their guides
