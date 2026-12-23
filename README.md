# Juniper's Greenhouse

A story of seeds, light and patience, for a curious five-year-old and the grown-up beside her. Juniper's
grandmother left an overgrown conservatory and a seed diary with torn pages. Audrey wakes it one bay at a
time, with Sorrel the tortoise, and mends the diary with the plants she grows.

- **Five chapters, sixteen puzzles** (a guided first bean, then fifteen pages): plant parts and the life
  cycle, light and shade, water, flowers and visitors, how seeds travel, and a fair test. Every puzzle is
  verified solvable, and every Bed puzzle is unsolvable without its new piece.
- **Nothing is timed or scored.** Time passes only when she turns the brass key. The plants show what they
  still need (pale, drooping, scorched, wet-footed); there is no buzzer, no red cross, no lost progress.
- **Builds something**: the Conservatory (five bays wake, then the Great Bed) and the Diary (a pressed plant
  for every page). **Free play**: the Pattern Table, block-printed wallpaper hung on the Pattern Wall.
- **Look**: William Morris block prints in indigo, madder, olive and old gold, drawn entirely in code
  (SVG, no images). Fonts: IM Fell English and Andika, both SIL Open Font Licence (`public/fonts/OFL-*.txt`).
- Every instruction is shown and spoken (voice can be switched off); help is graded and free.

## Run

```
npm install
npm run dev        # development
npm run build      # production build into dist/
npm test           # rules, puzzles, save, layout, lines, hints
node docs/design-check/verify.mjs   # re-proves all sixteen puzzles
node scripts/play.mjs               # exported play() is what the acceptance gate runs
npm run icons      # redraws the icons from the game's art code (needs sharp: SHARP_PATH)
```

`docs/DESIGN.md` is the specification and records every change made while building. The save lives under one
key, `sparkle-juniper-greenhouse`, versioned (v2); the old plant-shop save is migrated (only the plants she sold
are kept, as endpapers in the diary).
