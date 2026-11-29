# The new critters on the site, with life

The site shows old critters: raster stage art and a code critter that do not match the ten new drawn critters of the app (app PR #47). The site gets the new critters, the logo critter leads, the cast moves through the page, and the motion is light. The user chose direction A, the stage cast, from four mockups.

## The request

The user: "keep in mind the logo critter is the primary critter but we can use the others throughout the site, animate them and let them give the site some life. mockup some ideas."

- **The logo critter stays the primary critter.** It is the blue rounded-square critter with an antenna (`static/logo.png`, `static/logo-dark.png`, the app icon). It leads the hero, the header and the main moments. Do not change its look.
- **The other critters are the cast.** They show through the site in smaller roles, and they move.

## The critters

- **The ten new characters** (the app uses them since app PR #47):
  - The vectors: `Resources/critters/c01-round-bear.svg` … `c10-pear-cat.svg` in the app repo (`~/code/spec-studio`, main). These are Illustrator traces, with roles by fill (body, shade, ink, cheek, parts).
  - The app's code: `Sources/SpecStudio/Views/TracedCritter2.swift` and `SVGPaths.swift`. It recolors a body and draws the face in seven moods (asleep, waking, working, yours, permission, waiting, shipped), with small animations: asleep breathes and its "z" fades, working bobs, your turn hops, the eyes blink.
  - The drawings and the cutouts: `~/Library/Caches/Spec Studio/critter-refs/` (`drawn/`, `cutouts/`, `vectors/`, `moods-sheet.png`, `style.txt`).
- **The site's critters now:** `src/lib/protos/critter.ts` (used by the guides) and the stage art in `static/stages/` (spec, plan, build, check, merge, hero, light and dark), used by `Hero.svelte` and `Stages.svelte`. The demo video's poses are in `video/theme/critters/`. Keep what works, and replace what looks like the old critters.

## The chosen direction: A, the stage cast

The user chose A from four mockups (loop item L1, commit 952749c, pages at `/mockups/` in the test build). The other directions were B (the crowd), C (peek and play) and D (one spec's journey).

- **The hero:** the logo critter stands beside the intro, on a short rule, in the "your turn" mood, and hops from time to time. Two small cast critters stand at its sides and breathe.
- **The five stages:** each stage shows a different cast critter in the mood of that stage, in place of the raster stage art:
  - Spec: a cast critter in the "your turn" mood. It hops.
  - Plan: a cast critter that thinks, with three dots that pulse.
  - Build: the yellow antenna critter at its laptop. It bobs.
  - Check: a cast critter with a "!" that wiggles.
  - Merge: the logo critter in its party hat. It bounces.

## Ideas from the mockups

Mix, drop or add:
- **The hero:** the logo critter leads, and the cast moves through the five stages around it (Spec, Plan, Build, Check, Merge).
- **One critter for each section or stage**, in the mood of that stage (working in Build, the "!" for a permission, the party hat for Merge).
- **Small life:** blinks, breathing, a hop on hover, a critter that looks toward the cursor, a critter that peeks in from the edge of a section as it scrolls into view, a critter that sleeps in the footer.
- **The name-based variety of the app:** a strip of many critters with random colors and tops, like a crowd of specs.
- **An empty state or a 404** with a lost critter.

## Scope

### In scope
- The hero of the home page: the logo critter and two cast critters (direction A).
- The five stages of the home page: one cast critter for each stage, in the mood of that stage. The logo critter takes Merge.
- The guides: the app replicas in the guides show the new critters, picked by the spec's name as in the app.
- A "not found" (404) page with a lost cast critter.
- A small cast critter that sleeps in the footer.
- A hop when the pointer moves over a critter.
- The removal of the mockup pages (`/mockups/`) and their art before the PR is ready.

### Out of scope
- A change to the look of the logo critter.
- The demo video and its poses (`video/theme/critters/`), and the share cards (`static/share/`). They show the logo critter, which does not change.
- The other mockup directions: the crowd strip (B), the peek-in from the edge and the lean toward the pointer (C), and the journey (D).

## Requirements

### R1 The logo critter leads the hero
The hero of the home page shows the logo critter beside the intro, in the "your turn" mood, with one small cast critter at each side. The logo critter hops from time to time, and the cast critters breathe.

#### R1.S1 The hero on a desktop
- Given the home page at 1440 px wide
- When the page loads
- Then the logo critter stands on a short rule beside the intro, in the "your turn" mood
- And one smaller cast critter stands at each side of it
- And the raster hero art (`stages/hero.webp`) does not show

#### R1.S2 The hero on a phone
- Given the home page at 390 px wide
- When the page loads
- Then the logo critter and its two cast critters show under the intro, in one row
- And the page has no horizontal scroll

### R2 One cast critter acts out each stage
Each of the five stages shows a critter in the mood of that stage, in place of the raster stage art. Spec, Plan, Build and Check each show a different cast critter. Merge shows the logo critter.

#### R2.S1 The five stages and their moods
- Given the home page
- When the user scrolls to "The five stages"
- Then Spec shows a cast critter in the "your turn" mood, and it hops
- And Plan shows a different cast critter with three dots that pulse
- And Build shows the antenna critter at its laptop, and it bobs
- And Check shows a different cast critter with a "!" that wiggles
- And Merge shows the logo critter in its party hat, and it bounces

#### R2.S2 No old stage art
- Given the built site
- When someone searches the pages for the stage images
- Then no page loads `stages/*.webp`
- And the old stage images are not in the build

### R3 The critters are the app's critters
The site draws the critters as the app does: the ten traced characters, the faces and the seven moods (asleep, waking, working, your turn, permission, waiting, shipped). The eyes blink. A name gives the same character and color as in the app.

#### R3.S1 The same critter as the app for a name
- Given a spec name, for example `open-count`
- When the site and the app each draw the critter for that name
- Then both show the same character and the same body color

#### R3.S2 The eyes blink
- Given a critter with open eyes on the page, and motion allowed
- When the user watches it for 10 seconds
- Then its eyes close and open again at least once

#### R3.S3 The critters stay sharp
- Given the home page on a screen with 2x pixels
- When the critters show at any size from 24 px to 200 px
- Then their outlines are sharp, with no blur or pixels

### R4 The guides show the new critters
The app replicas in the guides draw each spec's critter with the new critters, by the spec's name.

#### R4.S1 A guide with a replica
- Given a guide that shows an app replica with specs, for example the first open with its crew
- When the guide loads
- Then each critter in the replica is a new traced critter, picked by its name
- And no critter in the replica uses the old code critter

### R5 A lost critter on the "not found" page
A request for a page that does not exist shows a "not found" page with a lost cast critter, a short text and links to the home page and the guides.

#### R5.S1 A page that does not exist
- Given the site
- When the user opens a path that does not exist, for example `/no-such-page/`
- Then the page shows a lost cast critter that looks around
- And it shows "This page is not here." and links to the home page and the guides
- And the response status is 404 where the host allows it

### R6 A critter sleeps in the footer
The footer shows a small cast critter that sleeps, with a "z" that fades in and out.

#### R6.S1 The footer
- Given any page with the footer
- When the user scrolls to the footer
- Then a small cast critter sleeps at the end of the footer row, and its "z" fades in and out

### R7 A critter hops when the pointer moves over it
Each critter of R1, R2, R5 and R6 hops once when the pointer moves over it.

#### R7.S1 Hover hop
- Given a critter on the page, and motion allowed
- When the pointer moves over the critter
- Then the critter hops one time
- And the text and the layout around it do not move

### R8 The motion is light and safe
All critter motion uses CSS or a small script, with no animation library. It stops with reduced motion and when the page is hidden, and it never moves the layout.

#### R8.S1 Reduced motion
- Given the system setting "reduce motion" is on
- When the user opens the home page
- Then every critter stands still: no hop, bob, breathe, blink, pulse or wiggle
- And each critter still shows its mood (the dots, the "!", the party hat, the "z")

#### R8.S2 A hidden page
- Given the home page in a tab
- When the user changes to another tab
- Then the critter motion stops until the page shows again

#### R8.S3 No layout shift
- Given the home page
- When the critters load and move
- Then the cumulative layout shift of the page is 0.01 or less

### R9 Light, dark and phone
The critters look right in the light and the dark theme, and at phone width.

#### R9.S1 The dark theme
- Given the system is in dark mode
- When the user opens the home page
- Then each critter's outline and face show clearly on the dark paper

#### R9.S2 Phone width
- Given a 390 px wide screen
- When the user scrolls the whole home page, a guide and the "not found" page
- Then each critter shows in full, and no page has a horizontal scroll

### R10 Screen readers do not hear the critters
The critters are decoration. A screen reader does not read them, and it reads no text twice.

#### R10.S1 A screen reader on the home page
- Given a screen reader
- When it reads the home page
- Then it reads no critter, mood badge or "z"
- And it reads each stage name and text one time

### R11 The page is lighter than now
The critter art of the home page loads less than the current stage art: under 150 KB compressed, for one theme.

#### R11.S1 The bytes of the home page
- Given the built site
- When someone measures the critter art that the home page loads, compressed, in one theme
- Then it is under 150 KB
- And the PR shows the bytes before and after

### R12 No mockup pages ship
The mockup pages and their art are removed before the PR is ready.

#### R12.S1 The built site
- Given the built site
- When someone opens `/mockups/`
- Then the page does not exist
- And the build has no `mock-critters` files

## Rules for the build

- Use SVG or code critters where possible, so they stay sharp and small. If the site uses raster art, keep it small (WebP), and check the page weight before and after.
- All motion is light: CSS or a small script, no large animation library. It is off with `prefers-reduced-motion`. It does not move the layout, and it stops when the page is hidden.
- Light and dark themes, phone width with no horizontal scroll, and the critters have no text that a screen reader reads twice (decorative critters are `aria-hidden`).
- The site tests and the Playwright tests pass. Add screenshots of each changed section, light and dark, desktop and phone, to the PR.

Mode: guided, because the user chooses a direction. Make the PR a draft. Write in ASD-STE100 Simplified Technical English.
