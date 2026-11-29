# The new critters on the site, with life

The site shows old critters: raster stage art and a code critter that do not match the ten new drawn critters of the app (app PR #47). The site gets the new critters, the logo critter leads, the cast moves through the page, and the motion is light. The user chooses one direction from 3 or 4 mockups before the build.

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

## Ideas for the mockups

Mix, drop or add:
- **The hero:** the logo critter leads, and the cast moves through the five stages around it (Spec, Plan, Build, Check, Merge).
- **One critter for each section or stage**, in the mood of that stage (working in Build, the "!" for a permission, the party hat for Merge).
- **Small life:** blinks, breathing, a hop on hover, a critter that looks toward the cursor, a critter that peeks in from the edge of a section as it scrolls into view, a critter that sleeps in the footer.
- **The name-based variety of the app:** a strip of many critters with random colors and tops, like a crowd of specs.
- **An empty state or a 404** with a lost critter.

## Scope

### In scope
- (being decided with the user)

### Out of scope
- A change to the look of the logo critter.

## Requirements

(being written with the user)

## Rules for the build

- Use SVG or code critters where possible, so they stay sharp and small. If the site uses raster art, keep it small (WebP), and check the page weight before and after.
- All motion is light: CSS or a small script, no large animation library. It is off with `prefers-reduced-motion`. It does not move the layout, and it stops when the page is hidden.
- Light and dark themes, phone width with no horizontal scroll, and the critters have no text that a screen reader reads twice (decorative critters are `aria-hidden`).
- The site tests and the Playwright tests pass. Add screenshots of each changed section, light and dark, desktop and phone, to the PR.

Mode: guided, because the user chooses a direction. Make the PR a draft. Write in ASD-STE100 Simplified Technical English.
