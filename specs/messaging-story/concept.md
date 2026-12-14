# The concept

[Open the prototype](design/prototype.html)

The last part of the home page's tools section. The other parts of the section stay as they are. The prototype went through three rounds of design and UX critique; the controls at its top (Play the tour, Dark, Phone, Reduced motion) are for the prototype only.

## The story

Three Claude sessions work on one invented shop: two spec sessions, **checkout-redesign** and **billing-fix**, and one **release chat**. **The user** is the fourth node.

| Beat | Sender | The sentence |
|---|---|---|
| 1 | checkout-redesign · billing-fix | Neither session knows of the other, so each one starts its own release and the two releases collide. |
| 2 | release chat | The release chat reads the state of both sessions and sees that one release can carry both changes. |
| 3 | release chat → both | “checkout-redesign, make the one release; billing-fix, wait until it ships.” |
| 4 | checkout-redesign → release chat → the user | “A release is hard to undo, so I ask the user first.” |
| 5 | the user → release chat → checkout-redesign | The user says yes once, and the release chat passes it on. |
| 6 | checkout-redesign · billing-fix → release chat | checkout-redesign makes one release with the fix of billing-fix in it, and both report back. |

The outcome line: **One release, no collision, and the user said yes once.**

## Walkthrough

### 1. The reader comes to the part
You scroll past "Why it is flexible". You see the title, one line that sets the scene ("An invented day in one shop, with three Claude sessions…"), and two columns. On the left: the diagram in a ruled box (the user at the top, the release chat in the middle, checkout-redesign and billing-fix at the sides), and under it a Play button and a bar of six segments. On the right: one beat at a time, with its number ("1 of 6"), its sender line in mono, its sentence in large serif type, and Back and Next buttons.

### 2. The collision
Nothing moves until you click Play (or Next, or the first segment). Then beat 1 plays. Each session's "release" tag, with a dot in that session's color, slides out from under its critter. The two tags meet in the middle with a jolt and a burst. Both critters show a "!" mark. The first segment of the bar fills.

### 3. The release chat reads the state
Beat 2: the release chat wakes, and dotted lines read the two sessions. The burst fades, the second tag slides into the first, and the one tag reads "release · 2 changes" with both dots.

### 4. One message to each session
Beat 3: two envelopes leave the release chat, one marked "go" to checkout-redesign, one marked "wait" to billing-fix. Each leaves a line behind, with a small tan "3" badge beside it.

### 5. A session asks first
Beat 4: an envelope goes from checkout-redesign to the release chat, then from the chat to the user. A "?" mark shows on the user.

### 6. The user says yes once
Beat 5: one envelope goes from the user to the release chat, then on to checkout-redesign. The "?" changes to a tick.

### 7. One release ships
Beat 6: the tag fills with tan from left to right. The critters put on party hats. Two envelopes go back to the release chat.

### 8. The end
The diagram keeps every line, each with the badges of the beats that used it. The panel shows beat 6, and the outcome line appears under it. The button reads Replay; nothing plays again until you click it.

### 9. Stepping back and forth
At any time you can click Back or Next, or a segment of the bar. The panel changes to that beat, the diagram plays that beat once, and the story waits there. Play goes on from there to the end. The story also waits when you scroll the diagram away or hide the tab, and goes on when you come back.

### 10. Reduced motion, no script, a phone, a screen reader
- With reduced motion, or with no script, you see scene 8 at once, with no Play button and no bar. Back and Next still show each beat, with no movement.
- On a phone, the diagram is at the full width, and the controls and the panel follow it. A step with the diagram out of view scrolls it back first. The line badges do not show on a phone.
- A screen reader reads the six beats as one list and the outcome line; it does not hear each beat while the story plays.

## What does not change
- The section title "What Spec Studio gives your coding agent", its lede, the counts and the versions line.
- The channel board, "Every tool has one job" and "Why it is flexible".
- The links "The relay guide" and "The app guide" after the part.
- The rest of the home page.

## Decisions

### Show the beats one at a time, or all in a list?
- Options: one at a time, with Back and Next; all six in a list, the current one highlighted.
- Recommended: one at a time, with Back and Next, because the reader looks at one beat and its diagram together.
- Answer: one at a time, and the reader can click back and forth (from your message).

### What does the progress bar look like?
- Options: one segment for each beat; one continuous bar.
- Recommended: one segment for each beat, because it shows where you are in the story and each segment goes to its beat.
- Answer: one segment for each beat (from your message).

### Does the story start by itself?
- Options: it plays by itself when the diagram is in view, and the reader can pause and step; it waits until the reader presses Play or Next.
- Recommended: it plays by itself when the diagram is in view, and the reader can pause and step, because most readers do not press a button on a home page, and the motion is what leads the eye.
- Answer: it waits until the reader presses Play or Next.

### What are the nodes of the diagram?
- Options: the site's critters with a name under each, and a mood for each beat; plain cards with a name.
- Recommended: the site's critters with a name under each, and a mood for each beat, because the site and the app already use them for sessions, and a mood ("!", waiting, working, party hat) tells the state with no text.
- Answer: the site's critters with a name under each, and a mood for each beat.

### What is the title of the part?
- Options: Two specs, one release; Three sessions, one release; Sessions that talk to each other.
- Recommended: Two specs, one release, because it names the problem and the result in four words.
- Answer: Two specs, one release.

### Do the lines in the diagram carry numbered badges?
- Options: yes, a tan number for each beat that used the line, on a desktop only; no badges.
- Recommended: yes, a tan number for each beat that used the line, on a desktop only, because at the end the diagram then reads as the full flow; on a phone they are too small to read.
- Answer: yes, a tan number for each beat that used the line, on a desktop only.
