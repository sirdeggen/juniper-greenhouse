# Juniper's Greenhouse: design (v2 rebuild)

Binding inputs: `sparkle-studio/docs/BIBLE.md` and the juniper-greenhouse brief in `BRIEFS.md`. This file lets one engineer build the whole game without asking anything. Where it says "port verbatim" a reference implementation exists in `docs/design-check/` and is verified (see section 4). Run `node docs/design-check/verify.mjs` and `node docs/design-check/lint-lines.mjs`; both must print OK before and after the build.

## 0. The game in one page

**Premise.** Audrey (the player, golden-blonde ponytail, about five) receives an iron key and a diary with torn pages from Juniper, an old gardener who has gone to live by the sea. The conservatory behind the key is overgrown. Audrey wakes it one bay at a time, with the help of Sorrel, a very old tortoise who never speaks. Juniper's diary margin notes are the hints.

**Virtue: stewardship and patience.** It shows in what Audrey does: she turns the day only when she has tended, she shares water fairly, she waits for a bean instead of using a hurry-tonic (or uses it, and mends the floppy bean), she gives seed away at the end. Nothing is ever lost, nothing times out. Time moves only when she turns the brass key ("Turn the day").

**The one material: the Bed.** A small glass-covered grid. Each chapter adds exactly one rule to the same material, and the later puzzles combine the rules:

| Chapter | Place and hour | New rule on the Bed | Late combination |
|---|---|---|---|
| 1 Potting Bay | dawn, mist | plants have needs (light and water) | p03 asks both at once |
| 2 Sun Room | noon, hard sun | beams, mirrors, blinds, dim muslin, the sun walks | p06 three hours |
| 3 Rain Court | storm afternoon | gutters, elbows, tees share water equally | p09 light and water together |
| 4 Bee Terrace | gold afternoon, dusk | flowers, depth in mm, visitors carry pollen of one kind | p12 flowers open only where lit |
| 5 Moon Hall | night, then dawn | seeds travel, fair tests, plants shade each other | p15 whole Great Bed |

15 puzzles (p01 to p15) plus a guided prologue (p00, the first bean). Difficulty 1 to 10. Every puzzle is verified solvable by script, and every bed puzzle is unsolvable without its new piece (section 4).

**What she builds.** The Conservatory (five bays that wake, then the Great Bed she plants herself), the Diary (15 pages, each mended with a pressed plant from her own bed), and in free play the Pattern Table (block-printed wallpaper hung on the Pattern Wall).

**Look.** William Morris block prints: flat, matte, hand-cut, tone-on-tone indigo repeats, madder red, olive, old gold, cream. No glow, no metal shine, no gradients except dawn and dusk skies painted as stepped flat bands.

## 1. Audit of the current build

I built and played the live game (screenshots of the gate, the shop, and the hub tile). It is a plant shop: choose a price (1 to 5 coins), plant a seed, water, wait for real-time timers (`GROW_MS` 3.2 s, `REST_MS` 2.4 s), sell to a neighbour, count coins into a jar, buy upgrades. Two thirds of the screen is an empty pale window. The people are the shared peg dolls; "Juniper" is a dark-braided girl, not Audrey. The palette is the shared beige. It has no story, no puzzle, no chapter, no building that matters.

| Piece | Verdict | Why |
|---|---|---|
| Coins, price, jar, change, upgrades (pots, shelves, helper, window, wagon), `buyUpgrade`, `UPGRADES`, `PRICES`, the "hmm" mood on a high price | **Goes** | Bible: no currencies to grind, no locked-thing teasing; money maths is not this game's lesson. Pricing teaches haggling, not stewardship. |
| `growTick`, `restTick`, `GROW_MS`, `HELP_MS`, `REST_MS`, neighbours "browsing" | **Goes** | Brief: plants grow by her care, not by waiting in real time. Timers also make the screen move without her. |
| `view.js`, `art.js`, `game.css`, `play.js`, `logic.js`, `lines.js`, `layout.js` contents | **Replaced** | Peg people, beige toy look, one empty room, no story. |
| `layout.js` constants `MIN_TAP = 84`, `BAR = 84` and the `IPAD_VIEWS` list | **Stays** (move into new `layout.js`) | Correct sizes and the eight test viewports are useful. |
| `kit/touch.js` `hits()` and `FINGER`/`SLOP`; `press.js` `bindPress`, `hushPointers` | **Stays** | Generous snapping, tap-after-drag guards. Not game-specific. |
| `save.js` pattern (`whole`, `plain`, per-field clean functions, `loadSession`, never throws) and the key `sparkle-juniper-greenhouse` | **Stays as a pattern**, new schema v2 (section 8) | The sanitiser style survives hostile saves, which the gate tests. |
| `speech.js` (`createSpeech` wrapper, `who`) | **Stays** | `speak()` never rejects; narrator entry `juniper-greenhouse` in `src/voice/speakers.js` already exists (F3, 0.78). Do not edit `src/voice`. |
| `sound.js` cue shape (`withMix`, debounce `GAP`, `body()` synth helper) and cue kinds `soil`, `water`, `bell` | **Stays as a shape**, new cue table (section 7) | The debounce and mixer discipline are right. |
| `src/cast.js` | **Stays, used** | Neighbours and Audrey. Audrey hair `#E2BD5F`, ponytail. Skin `#F2D0B1`. |
| `public/fonts/fredoka-700.woff2`, `OFL.txt` | **Goes** | Replaced by IM Fell English and Andika (section 6). |
| Existing test `test/juniper-greenhouse.test.js` | **Replaced** | It tests the shop. New tests in section 9. |

Montessori and calm check of what remains: drag/tap-tap placement and forgiving snapping are good and are kept. Everything with a counter, a price or a clock is cut. The new game has no timers (only a soft 25-second wiggle from Sorrel), no score, no star, no streak, no red cross. Errors are shown by the material itself: a plant leans toward light, pales in the dark, droops when dry, goes soggy when over-watered (section 3).

## 2. Story bible

### 2.1 Cast and how each is drawn

- **Audrey** (heroine, never speaks): from `CAST.audrey` (`#E2BD5F` golden blonde, ponytail, skin `#F2D0B1`). A girl of five or six. Madder-red smock with an olive apron printed with a tiny gold sprig, indigo boots, a tied-back ponytail with a madder ribbon. About 40 percent of screen height in landscape play (so at least a quarter in every layout, section 6.5). Same girl in every scene, including the pressed-flower diary (a small portrait on the title page).
- **Sorrel** (the tortoise, companion, never speaks): olive shell with scutes block-printed in madder and gold, cream under-shell, patient face. States: `idle` (head out, slow blink every 5 s), `glad` (neck stretches up, tiny hop of the front feet), `thinking` (head tilts, eyes on the target of the current hint), `asleep` (withdrawn, only the nose; used in the pause and at the very end of each chapter), `point` (nose toward a cell: used by hints and the tutorial).
- **Juniper**: old gardener, silver bun, straw hat, indigo apron. Appears as a small framed portrait on the diary title page and in the ending. States: `idle`, `glad`. Her words are read in the narrator's voice (there is no separate voice for her).
- **Visitors**: hoverfly, bumblebee, butterfly, hawk-moth (p10 to p12), wren (ambient, Ch2 and Ch4), hedgehog Bramble (p13 burr carrier, silent). All drawn in the same block-print language.
- **Neighbours in the ending** (their own cast voices): Mia, Hugh, Olivia, Luke, Bella, Tristan, plus Mommy and Daddy. Drawn from `CAST` hair colours and styles. No personal details beyond names.

### 2.2 Chapters (place, time, weather)

1. **The Potting Bay** (dawn, mist on the glass, dew): wake the seeds. Parts, life cycle, needs. Rest scene ends with the lettuce choice.
2. **The Sun Room** (noon, hard sun, heat haze, a wren on the roof ridge): light and shade.
3. **The Rain Court** (storm afternoon, rain on the roof, lightning far off, no thunder crack louder than a soft low roll): water. Begins with the tonic choice.
4. **The Bee Terrace** (late gold afternoon after rain, then a lamplit dusk for the moth): flowers and visitors.
5. **The Moon Hall** (night, full moon through the roof, owls far off, then dawn): seeds, fair tests, the Great Bed, the ending.

### 2.3 How the virtue shows in play

- **Patience**: the only way time passes is the brass key, which she turns when she is ready. Pressing it early is never punished: the plants show what they still need (leaning, pale, droop) and she can step back with Back. The tonic choice (Ch3) is the story's version: hurry gives a tall floppy bean she must stake (and the stake stays in her conservatory); waiting gives a short strong stem. Sorrel is the model: he does not hurry and he is never late.
- **Stewardship**: care is concrete (water shared out equally in p08, plants arranged so each helps another in p15), and the greenhouse remembers what she did (bays wake, pressed plants fill the diary).
- **Kindness**: the lettuce choice (Ch1) and the ending (giving seed away). Both lettuce options are kind; neither is better.
- **Effort**: p14 rewards doing the slow careful test rather than guessing: the pins in the diary unlock only after a fair test.

### 2.4 Two choices (equal picture buttons; any choice can be mended)

- **Lettuce** (end of Ch1, rest scene): share it with Sorrel (he nibbles, the lettuce grows another leaf), or save it for seed (it flowers, seed goes in a packet; Sorrel waits). The lettuce stays on the bay; tapping it offers the other choice at any time ("Change my mind"). Both paths give her seed packets in the finale.
- **Tonic** (start of Ch3): use the Quick-Grow tonic on the first bean (it shoots up and flops; Sorrel nudges a stake; she drags the stake to the bean and ties it: mended, the stake stays), or wait (a day later the bean is short, thick and strong). She may revisit and pick the other at any time; the bean simply shows the other state. Neither changes any puzzle.

### 2.5 Chapter order, pacing, rest scenes

Chapter flow: chapter card (full-bleed, 4 seconds or tap) then puzzle after puzzle (each ends with the page mending) then the **rest scene**: the whole conservatory panorama with that bay now awake, Audrey and Sorrel in front, and three equal-weight picture buttons: **Stay and look** (free exploration: tap plants to hear their name and one fact, tap Sorrel, tap the wren), **Next chapter**, **Free play**. Never auto-advances. After about three chapters in one sitting (in memory count, reset on load, shown once) the rest scene adds the pause card (`GENERIC.pause`): Sorrel falls asleep (state `asleep`), buttons **Rest** (returns to the title, saved) and **Carry on**. It never appears again that sitting.

### 2.6 Ending

After p15 she sees the Great Bed bloom as the sun rises. Juniper arrives (portrait first at the door), walks the greenhouse, returns the diary. The neighbours come to the gate for seed; Audrey gives each a packet (a gentle drag of a packet to each neighbour, any order; any packet to any neighbour is welcome, they react with their own line). The end card says "The Keeper of the Greenhouse, Audrey", then the title offers **Continue** (goes to the final rest scene), and free play stays.

### 2.7 Every line, in final wording

Source of truth: `docs/design-check/lines.mjs` (copy to `src/games/juniper-greenhouse/lines.js`). Narrator voice reads everything except the neighbour lines. The listing below is generated from that file.

<!-- GEN:lines -->
<!-- /GEN:lines -->

Line rules (enforced by `lint-lines.mjs` and a unit test): at most 12 words a line; never "wrong", "failed", "score"; praise is for the effect ("The sunflower faces the sun."), never the child.

## 3. Core interaction

### 3.1 The screen grammar (every puzzle)

- **Board**: the glass-framed Bed (grid or slots) in the best-fitting rectangle (section 6.5).
- **Tray**: a shallow tray of the pieces she may use, below or beside the board. Each piece is at least 84 px square (64 at 390 wide, with 10 px extra hit slop from `kit/touch.js`).
- **Audrey and Sorrel** beside the board, reacting.
- **Controls** (icon + word, 72 px, in the same corners every time): Home (top left, always), Diary (book), Voice (speaker, tap to hear the line again), Sound (note, ambient and cues on/off), Back (arrow, undo), Hint (lamp, 84 px), **Turn the day** (brass key, 96 px, bottom right).
- **Line ribbon**: the current instruction in 24 px Andika on a block-printed ribbon, aria-live polite. Tapping the ribbon or the speaker repeats it.

### 3.2 Placing: forgiving and tactile

- **Drag**: pointerdown on a tray piece lifts it (scale 1.08, soft ink shadow 6 px lower-right, held 10 px above the finger so the finger never hides it). Cells within 0.7 of a cell width snap. Valid cells get a cream outline. Release on a valid cell: the piece drops with a short press and a soft paper "tok". Release elsewhere: the piece glides home in 180 ms with a quiet tuck sound. No error sound, ever.
- **Tap-tap**: tap a piece (it bobs, gold ring), tap a cell to place it. Tap a different piece to change the selection. Tap the selected piece again to put it down.
- **Rotate or flip**: tap a placed piece (mirror: flips `/` and `\`; elbow, straight, tee: next orientation). A small curved arrow shows on the piece for 1 second after placing.
- **Lift**: drag a placed piece off the board, or long-press 500 ms, to return it to the tray.
- **Back** undoes the last action (stack of 100, survives reload with the puzzle state). A cell holds one piece. A fixed pot or pillar refuses pieces by gently shaking 3 px once.
- All handlers use Pointer Events with `setPointerCapture`; a mouse works like a finger (this is what the gate uses). No handler may depend on touch events.

### 3.3 Feedback and control of error (the material shows it)

The live readout updates within 100 ms of every placement, before she turns the day.

| Rule layer | What she sees live | What the plants show |
|---|---|---|
| Light | The beam draws itself cell by cell in 250 ms as a flat cream-gold band with a dotted core. Bright beam: wide. Dim beam: half width and paler. A blind or pillar ends it with a small dark shadow. | Plant leaning toward the beam; pale and stretched with no light (`pale`); brown leaf tips with too much (`scorched`). |
| Water | Water appears as moving indigo dashes in the gutter, splitting at tees. Spills: a puddle forming on the floor where an open end faces nothing; a clash: two streams meeting make a small whirl. | Plant droops with too little (`droop`), soggy with too much (`soggy`): a saucer fills. |
| Flowers | A flower closed (a bud) is dim; a lit flower is open. A visitor that cannot reach a flower stretches its tongue and stops short with a small shrug, then returns. | |
| Seeds | The seed's path shows in dots as it travels; a seed that cannot land goes home to its pod, nothing lost. | |
| Fair test | The pots show heights against a printed ruler in cm. | |
| Plan | Each plant in the Great Bed shows its own body language (pale, droop...) and a small icon pair of what it needs. | |

**Turn the day** plays a 1.6 s time-lapse (dial hand moves one notch, light slides, plants stretch). Happy plants grow a stage; unhappy plants stay and keep their posture. If every goal is met, they bloom, the pressed-plant animation starts and the page mends. If not, nothing is lost: the line `notYet` is spoken once and the plants' postures remain the clue. Back undoes the day.

### 3.4 Hint ladder (no penalty, no counting)

- **Level 1, "look here"** (lamp tap 1): the next useful place glows with a cream halo breathing at 0.5 Hz, Sorrel `point`s, and the puzzle's `h1` margin note is spoken.
- **Level 2, "a partial step"** (lamp tap 2): a shadow (ghost) of one correct piece appears at its correct cell (`GENERIC.hint2`).
- **Level 3, "show me"** (lamp tap 3): Sorrel places the remaining pieces one by one every 700 ms. He never turns the day: the key pulses and she does it.
- The ladder resets when she moves anything. Hints use the solver on her current state: pick the stored solution with the greatest overlap with her placed pieces, hint its first piece not yet in place; pieces she has placed that are not in any solution are called out as "this one is in the way" by a soft halo on that piece only at level 2. The solver (`bed.js` plus kind modules) ships in the bundle; it is small.
- **Quiet nudge**: after 25 s of no input Sorrel does one slow `thinking` wiggle (head tilt toward the lamp). Never repeated more than once per 60 s, never spoken.

### 3.5 The kinds of puzzle surface (UI per kind)

| Kind | Board | Interaction |
|---|---|---|
| `inset` (p01) | A pressed-bean outline plate with five shaped recesses | Drag each wooden-block part into its recess. Wrong shape: it will not sink (control of error by form). |
| `order` (p02) | A ring of five card slots 1 to 5 around a small bean | Drag stage cards to slots. Each card shows a picture; the number and the circular arrow help. |
| `match` (p03) | Four places (sun-and-dry sill, sun-and-damp bench, shade-and-drip tap shelf, shade-and-dry shelf) and four plant pots in the tray | Drag each plant to a place. |
| `bed` (p04 to p09) | The grid, pillars, pots | Pieces from the tray (mirror, muslin, blind, straight, elbow, tee). |
| `tongues` (p10) | Four visitors left, four flowers right, a brass ruler | Tap a visitor then a flower, or drag a visitor onto a flower. The ruler shows both millimetre numbers. |
| `meadow` (p11) | A bed with flowers; the bee waits at the edge | Draw the route: tap flowers in order (or drag from flower to flower). The bee flies it. Back removes the last stop. |
| `bloom` (p12) | The bed plus the meadow, mirrors in the tray | First place mirrors (flowers open when lit), then route bee and butterfly, one after the other. |
| `seeds` (p13) | A garden with five parent plants; each has a small dial | Tap a parent, set its dial (a wind-vane arrow, an arrow for the pod, a gate for the burr) and tap the seed to send. A landed seed on a patch stays; tap it to take it home. |
| `fairtest` (p14) | A trial bench with four pots, the diary with a table of results | Tap pot settings (three icon pickers: light, water, soil). Tap "A week passes". Pin findings in the diary. |
| `plan` (p15) | The Great Bed, 20 cells | Drag eight plants onto cells. The barrel and the path are fixed. |

### 3.6 What "solved" means

A puzzle is solved when she turns the day and every goal is met. The solved state is stored with her placement; Back after solving is disabled; the page is mended; she may re-open any earlier puzzle from the diary ("Visit this page"): it replays with her stored solution laid out as a sandbox (pieces free to rearrange; no new reward).

## 4. Puzzles

All data is in `docs/design-check/puzzles.mjs` (copy it as `puzzles.js`, plus `bed.mjs`, `route.mjs`, `bloom.mjs`, `seeds.mjs`, `plan.mjs`, `fairtest.mjs` as modules). `verify.mjs` checks each puzzle and writes `solutions.json` (stored solutions, committed). The table below was produced by running it.

<!-- GEN:verify -->
<!-- /GEN:verify -->

Reading the numbers: "solutions" counts distinct effective placements (a piece nothing reaches is not counted). "Fewest pieces" is the shortest stored solution. "idea removed" shows that the puzzle cannot be solved without its new piece: with that piece banned the solver finds 0. Difficulty 1 to 10 is my rating from: number of rules in play, depth of the search the solver needs, number of solutions (fewer is harder), and how far a child must look ahead. Late chapters are for a bright seven-year-old: p12, p14 and p15 should make an adult pause (p12: place mirrors and plan a route at once; p14: one-at-a-time tests hide an interaction; p15: eight plants, three rules, 56 valid arrangements out of millions).

### 4.1 Plants, needs and the Bed rules (all ported from `bed.mjs`)

Needs are counted over the hours of the day: `bright` (hours of full beam), `dim` (hours of half beam), `drops` (sips of water). `happy(need, tally)` is true when every named count lies within its `[lo, hi]`. `ailments()` yields `pale`, `scorched`, `droop`, `soggy`.

| Plant | Needs | Real reason (check each before teaching it) |
|---|---|---|
| Runner bean | bright 1 to 3 hours, 2 sips | Climbers need sun to make food and steady water. |
| Sunflower | bright | Full sun; it follows the sun as a seedling (heliotropism). |
| Cactus | bright, 0 sips | Stores water in its stem; dry feet. |
| Tomato | bright, 2 sips | Sun and steady water. |
| Fern | no bright, dim 1 to 3 | Woodland plant; scorches in strong sun. |
| Snake plant | no bright, dim, 0 sips | Tolerates low light and drought. |

Facts used in lines and diary, each safe: seed parts, bean germination (root first), phototropism, leaves make food from light, water and air; roots take up water; bees carry pollen on their bodies; hawk-moths have very long tongues and visit pale, scented, deep flowers at dusk; dandelion seeds float on the wind, iris seeds float on water, burdock burrs hook on fur, pea family and balsam pods burst. Hummingbirds are not used (they live only in the Americas). Millimetre figures for tongues and tubes are rounded game numbers (hoverfly 3, bumblebee 9, butterfly 15, hawk-moth 30; daisy 3, foxglove 9, buddleia 15, honeysuckle 30) and the grown-ups note says so.

### 4.2 The puzzles, with layouts

Legend: `.` free glass cell, `#` iron pillar, letters pots or flowers. Beam entries: **L(r)** west glass row r heading east; **T(c)** roof column c heading south; **Ev(r)** east glass row r heading west. `N E S W` are 0 1 2 3. A barrel pours into the cell next to it in its direction.

<!-- GEN:puzzles -->
<!-- /GEN:puzzles -->

### 4.3 How the new idea teaches itself

Each puzzle's first minute is designed so the child discovers the idea by moving a piece and watching: p04 the beam bends at a mirror she drops anywhere on the beam's path; p05 muslin: the beam widens to half and the fern stands up; p06 a tiny sun-dial row of three icons (morning, noon, evening) above the board: tapping an icon shows only that hour's beam for one second, and "all three" shows all; p07 water draws itself as she lays gutter; p08 the tee halves the water (two dashes streams each half as thick, numbers 2|2 shown briefly); p09 the board shows the light and the water layers with a layer toggle (sun/drop icon) that dims the other layer so she can think about one at a time; p10 ruler numbers; p11 the bee's load shows as a coloured dot of pollen on its legs; a flower with the same colour shows a spark when the bee lands; p12 flowers are buds until lit; p13 each parent's dial previews the landing as a dotted arc; p14 the bench table; p15 a needs-card for each plant with icons.

## 4b. The chapter flow of puzzles (so the engineer can wire it)

`p00` prologue (not in the diary count, cannot fail), then `p01..p03` (ch1), `p04..p06` (ch2), `p07..p09` (ch3), `p10..p12` (ch4), `p13..p15` (ch5). Every puzzle is also reachable from the diary after it is solved. The next puzzle is always the next id; she can leave after any puzzle (rest scene appears only after the third of a chapter, but the Diary and the title **Continue** always return her to the exact puzzle).
