# Juniper's Greenhouse: design (v2 rebuild)

Binding inputs: `sparkle-studio/docs/BIBLE.md` and the juniper-greenhouse brief in `BRIEFS.md`. This file lets one engineer build the whole game without asking anything. Where it says "port verbatim" a reference implementation exists in `docs/design-check/` and is verified (see section 4). Run `node docs/design-check/verify.mjs` and `node docs/design-check/lint-lines.mjs`; both must print OK before and after the build.

## 0. The game in one page

**Premise.** Audrey (the player, golden-blonde ponytail, about five) receives an iron key and a diary with torn pages from her friend Juniper. Juniper's grandmother, Grandmother Rue (a fictional old gardener, not a relative of anyone real), has gone to live by the sea and left Juniper her overgrown conservatory and her seed diary; Juniper asks Audrey to help wake it. Audrey wakes it one bay at a time, with the help of Sorrel, a very old tortoise who never speaks. Grandmother Rue's pencilled margin notes in the diary are the hints (read in the narrator's voice).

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
- **Juniper**: Audrey's friend, a girl of six with dark curly hair, indigo dungarees and a madder hat (fictional, not in `cast.js`; the game is named for her family's greenhouse). Appears in the letter panel, as a small portrait on the diary title page, and in the ending. States: `idle`, `glad`, `thinking`. Her letter is read in the narrator's voice (there is no voice for her).
- **Grandmother Rue**: old gardener, silver bun, straw hat, indigo apron. Not seen until the ending (and as a framed portrait inside the diary cover). Wrote the diary. States: `idle`, `glad`, `thinking`. Her words are read by the narrator.
- **Visitors**: hoverfly, bumblebee, butterfly, hawk-moth (p10 to p12), wren (ambient, Ch2 and Ch4), hedgehog Bramble (p13 burr carrier, silent). All drawn in the same block-print language.
- **Neighbours in the ending** (their own cast voices): Mia, Hugh, Olivia, Luke, Bella, Tristan, plus Mommy and Daddy. Drawn from `CAST` hair colours and styles. No personal details beyond names.

### 2.2 Chapters (place, time, weather)

1. **The Potting Bay** (dawn, mist on the glass, dew): wake the seeds. Parts, life cycle, needs. Rest scene ends with the lettuce choice.
2. **The Sun Room** (noon, hard sun, heat haze, a wren on the roof ridge): light and shade.
3. **The Rain Court** (storm afternoon, rain on the roof, lightning far off, no thunder crack louder than a soft low roll): water. Begins with the tonic choice.
4. **The Bee Terrace** (late gold afternoon after rain, the rest scene is lamplit dusk, when the moth wakes): flowers and visitors.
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

After p15 she sees the Great Bed bloom as the sun rises. Juniper and Grandmother Rue arrive at the door; Grandmother walks the greenhouse, touches every leaf, then gives the mended diary to Audrey and Juniper together. The neighbours come to the gate for seed; Audrey gives each a packet (a gentle drag of a packet to each neighbour, any order; any packet to any neighbour is welcome, they react with their own line). The end card says "The Keeper of the Greenhouse, Audrey", then the title offers **Continue** (goes to the final rest scene), and free play stays.

### 2.7 Every line, in final wording

Source of truth: `docs/design-check/lines.mjs` (copy to `src/games/juniper-greenhouse/lines.js`). Narrator voice reads everything except the neighbour lines. The listing below is generated from that file.

<!-- GEN:lines -->
**Opening (tap to advance, Skip always visible)**

- A parcel came for Audrey, tied with green string.
- Inside lay an iron key and a diary with torn pages.
- It was from Juniper. Her grandmother's greenhouse needed help.
- It needed someone kind, patient and curious.
- Audrey turned the key. The old door sighed open.
- Dust. Brambles. And one small tortoise, wide awake.

**Letter card (diary)**

- Dear Audrey,
- My grandmother has gone to live by the sea.
- She left me her greenhouse and her seed diary.
- The pages are torn. Please help me mend them.
- Grandmother says plants grow with care, not with hurry.
- Yours, Juniper

**Prologue p00 (first bean, guided, cannot fail)**

- seed: This is a bean seed. Drag it to the pot.
- soil: Now soil. Tap the scoop, then tap the pot.
- water: Water it. Drag the can over the pot.
- day: Now turn the day. Tap the brass key.
- done: Roots go down. A shoot goes up. Hello, little bean.
- tools: The lamp gives a hint. The arrow takes a step back.
- sorrel: Sorrel nods. This will be a fine garden.

**Interface labels (icon + word)**

- title: Juniper's Greenhouse
- begin: Begin
- cont: Continue
- newGame: New game
- freePlay: Free play
- visit: Visit the greenhouse
- diary: Diary
- home: Home
- hint: Hint
- undo: Back
- day: Turn the day
- again: Hear it again
- grownups: Grown-ups
- stay: Stay and look
- next: Next chapter
- play: Free play
- skip: Skip
- yes: Yes, start again
- no: No, keep my garden
- newAsk: Start a new game? The old garden will be put away.
- voiceOn: Voice on
- voiceOff: Voice off
- soundOn: Sound on
- soundOff: Sound off
- saved: Kept in the diary.
- mendPage: Mend this page
- visitPage: Visit this page
- hang: Hang here
- week: A week passes
- endpapers: From the first spring
- pinMatters: This matters
- pinNot: This does not matter
- pinAsk: What did we find?
- light: Light
- water: Water
- soil: Soil
- backToBay: Back to the greenhouse
- quiet: The greenhouse is quiet. Take your time.

**Generic hints and nudges**

- hint1: Look at the glowing place.
- hint2: A shadow shows where it goes.
- hint3: Sorrel will show you the way.
- nudge: Sorrel is looking at something.
- dayOpen: Turn the day and see what grows.
- notYet: Not quite ready. Look at the little plants.
- undone: Put back. Try another way.
- placed: Ready. Turn the day when you like.
- pause: You have tended three chapters. Sorrel is sleepy. Rest, or carry on?
- pauseBtnRest: Rest
- pauseBtnOn: Carry on
- bye: The greenhouse will keep everything safe.

**Plant body captions**

- pale: This one is pale and leaning. It wants more light.
- scorched: Its leaf tips are brown. That is too much sun.
- droop: It is drooping. It wants a drink.
- soggy: Its feet are wet. That is too much water.
- happy: It stands up straight and glossy.

**Chapter 1: The Potting Bay (dawn, mist on the glass)**

- card: Chapter one. The Potting Bay.
- card: Mist lies on the glass. The first seeds are waiting.
- rest: The Potting Bay is awake.
- rest: Look at what you grew.

**Chapter 2: The Sun Room (noon, hard bright sun)**

- card: Chapter two. The Sun Room.
- card: Noon. The sun is strong, and some plants like it less.
- rest: The Sun Room is bright again.
- rest: Every plant has its place in the light.

**Chapter 3: The Rain Court (a storm afternoon, rain on the glass)**

- card: Chapter three. The Rain Court.
- card: Rain drums on the roof. The barrel is nearly full.
- rest: The Rain Court is running clear.
- rest: Every pot has had its share.

**Chapter 4: The Bee Terrace (golden late afternoon; lamplit dusk at the rest scene)**

- card: Chapter four. The Bee Terrace.
- card: The storm has passed. Something is humming.
- rest: The Bee Terrace hums with visitors.
- rest: The flowers will make seeds now.

**Chapter 5: The Moon Hall (night, a full moon, then dawn)**

- card: Chapter five. The Moon Hall.
- card: Night. Seed pods rattle softly in the dark.
- rest: The Moon Hall is full of sleeping green.
- rest: Dawn is coming. The door is open.

**Choice: lettuce**

- ask: There is one lettuce. Sorrel is looking at it.
- ask: Share it with Sorrel, or save it for seed?
- button A: Share it
- button B: Save the seed
- A: Sorrel ate a leaf. The lettuce grew another.
- A: Sharing costs a little. It grows back.
- B: The lettuce flowered. Its seed went into a packet.
- B: Sorrel waited. He is very good at waiting.
- mend: Change my mind

**Choice: tonic**

- ask: On the shelf stood a bottle. Quick-Grow, said the label.
- ask: Under it Grandmother Rue wrote: quick is not the same as well.
- button A: Use the tonic
- button B: Wait for the bean
- A: The bean shot up. Then it flopped over.
- A: Sorrel nudged a stake toward Audrey.
- A mended: Staked and tied, the bean stood again.
- B: A day later the bean was short, thick and strong.
- B: Slow growing makes a sturdy stem.
- note: Either way the bean is well. Its stake or its stem remembers.

**Puzzle p00**

- prompt: Plant the first bean.
- solved: The bean is awake.
- diary page: A seed is only a sleeping plant.

**Puzzle p01**

- prompt: Fit each part into its shape.
- hint 1: Roots go under the soil.
- on root: Roots drink water and hold on.
- on stem: The stem carries water up.
- on leaf: Leaves catch light and make food.
- on flower: Flowers make the seeds.
- on pod: The pod keeps the seeds safe.
- solved: The bean plant is whole.
- diary page: Root, stem, leaf, flower, pod. Learn the parts first.

**Puzzle p02**

- prompt: Put the bean in order, from seed to seed.
- hint 1: It starts as a seed.
- on seed: A seed sleeps, dry and small.
- on root: The root comes first. It is called germinating.
- on shoot: Then the shoot climbs toward light.
- on flower: The flower opens.
- on pod: Now a pod, with new seeds inside.
- solved: The circle is complete.
- diary page: Every plant lives in a circle. The end holds a beginning.

**Puzzle p03**

- prompt: Give each plant a place it likes.
- hint 1: Look at the sun and the drip.
- on cactus: Cactus: sunny and dry.
- on tomato: Tomato: sunny and damp.
- on fern: Fern: shady and damp.
- on snake: Snake plant: shady and dry.
- solved: Four plants, four happy places.
- diary page: Light and water, together. Ask both questions.

**Puzzle p04**

- prompt: Turn the sunbeam to the sunflower.
- hint 1: Where does the beam go next?
- on mirror: A mirror turns light a quarter turn.
- solved: The sunflower faces the sun.
- diary page: A mirror turns the light. The light still goes straight.

**Puzzle p05**

- prompt: Cactus wants sun. Fern wants dim. Rhubarb wants dark.
- hint 1: Muslin makes dim light. A blind makes dark.
- on mirror: Bright light for the cactus.
- on muslin: Muslin makes soft, dim light.
- on blind: A blind keeps the light out.
- solved: Sun, shade and dark, each in its place.
- diary page: Ferns like dappled light. Rhubarb grows pale and sweet in the dark.

**Puzzle p06**

- prompt: The sun walks. Morning, noon and evening.
- hint 1: Tap the hours. Watch where each beam falls.
- on hour: The sun moves, so the beam moves.
- solved: The sunflower gets two bright hours.
- diary page: The sun crosses the sky. A garden plans for all of it.

**Puzzle p07**

- prompt: Lead the rain barrel water to the bean.
- hint 1: Water runs along the gutter.
- on straight: Water flows straight along.
- on elbow: An elbow turns it a corner.
- solved: The bean has two sips.
- diary page: Roots drink. Rain is free, if you catch it.

**Puzzle p08**

- prompt: Share the water. Each pot needs its own amount.
- hint 1: A tee splits water in two equal halves.
- on tee: A tee gives each side half.
- solved: Four sips, shared out just right.
- diary page: Fair shares are not always the same size. They are the right size.

**Puzzle p09**

- prompt: The sunflower needs sun and rain. The fern, shade and rain.
- hint 1: Do the light first, then the water.
- solved: Sun and rain, in the right places.
- diary page: A garden asks two questions at once. Answer them both.

**Puzzle p10**

- prompt: Match each visitor to a flower it can reach.
- hint 1: Measure the tongue. Measure the tube.
- on hoverfly: Hoverfly: three millimetres. Only shallow flowers.
- on bee: Bumblebee: nine millimetres.
- on butterfly: Butterfly: fifteen millimetres.
- on moth: Hawk-moth: about thirty millimetres.
- solved: Every visitor has a flower.
- diary page: Flowers and visitors fit like a key and a lock.

**Puzzle p11**

- prompt: Fly the bee. Pollinate the flowers with seed marks.
- hint 1: Pollen only helps a flower of the same kind.
- on carry: The bee carries pollen on its fuzzy legs.
- on hit: Pollen landed. A seed will grow here.
- on miss: Different kinds. That pollen cannot help.
- solved: The daisies will make seed.
- diary page: A bee visits one kind of flower at a time. That is how pollen finds a partner.

**Puzzle p12**

- prompt: Day flowers open in the sun. Open them, then fly.
- hint 1: Light the flowers you want to visit.
- on open: It opens in the sun.
- solved: Every marked flower will make seed.
- diary page: Daisies close in the shade, and so do many flowers.

**Puzzle p13**

- prompt: Send each seed where it can travel.
- hint 1: Dandelion seeds float. Burrs hitch a ride.
- on wind: Light seeds ride the wind.
- on water: Iris seeds float downstream.
- on burr: Burrs hook onto fur.
- on pop: Pods burst and fling their seeds.
- on stream: It fell in the stream. The stream carries it.
- solved: The bare patches will bloom.
- diary page: Seeds travel by wind, water, fur and fling. The plant does not walk. Its children do.

**Puzzle p14**

- prompt: The bean is small. Why? Find out with a fair test.
- hint 1: Change one thing, and only one.
- on fair: A fair test. Only one thing is different.
- on unfair: Two things changed. We cannot tell which one helped.
- on notYet: I have not tested that yet.
- on week: A week has passed. Measure each plant.
- solved: Now the bean has what it needs.
- diary page: Change one thing at a time. Then you know what mattered. Sometimes two things matter together.

**Puzzle p15**

- prompt: Plant the Great Bed so that every plant is happy.
- hint 1: Tall plants make shade to the north.
- on shade: In the tall plant shade.
- on sun: Full sun here.
- on wet: Next to the barrel. Plenty of water.
- on dry: Away from the barrel. Dry feet.
- on bees: A bee flower is next to the tomato.
- solved: The Great Bed is planted.
- diary page: A good garden is a conversation. Each plant helps another.

**Plant facts (tap a plant)**

- bean: Runner bean. It twists around its stick.
- broadbean: Broad bean. Its root comes out before its shoot.
- sunflower: Sunflower. Young ones turn to follow the sun.
- cactus: Cactus. Its fat stem stores water for dry times.
- tomato: Tomato. The fruit grows from a flower and holds seeds.
- fern: Fern. It makes dust-fine spores, not seeds.
- snake: Snake plant. It can live in dim rooms and dry spells.
- rhubarb: Rhubarb. Grown in the dark, its stems come up pale.
- foxglove: Foxglove. Bumblebees crawl right inside its bells.
- daisy: Daisy. It closes its petals at night.
- lavender: Lavender. Bees love it, and it likes dry soil.
- phlox: Phlox. Butterflies sip from its long, narrow tubes.
- honeysuckle: Honeysuckle. Hawk-moths visit it at dusk.
- dandelion: Dandelion. Each seed has its own little parachute.
- iris: Iris. Some iris seeds float on water.
- burdock: Burdock. Its burrs hook onto fur and socks.
- sweetpea: Sweet pea. Its dry pods twist open and fling seeds.
- maple: Maple. Its seeds spin down like tiny helicopters.
- hollyhock: Hollyhock. It grows tall and likes a sunny wall.
- lettuce: Lettuce. If you let it flower, it makes seed.
- mint: Mint. Crush a leaf and smell it.
- marigold: Marigold. Its petals open in the sun.
- nasturtium: Nasturtium. You can eat its flowers.
- pelargonium: Pelargonium. Its leaves smell when you brush them.
- heartsease: Heartsease. A wild pansy, small and cheerful.

**Ending (who: line)**

- narrator: Dawn came through every pane of glass.
- narrator: Juniper came up the path with her grandmother.
- narrator: Grandmother Rue walked the greenhouse slowly. She touched every leaf.
- narrator: Then she gave the mended diary to Audrey and Juniper.
- narrator: The last page said: A garden is made of care and time.
- narrator: The gate swung open. The neighbours had come for seeds.
- mia: Please may I have the foxglove?
- hugh: I would like the sunflower. It is the tallest.
- olivia: Mine is the fern, for the shady corner.
- luke: Can I take the dandelion seeds?
- bella: I will plant the beans by our fence.
- tristan: Thank you. We will water them.
- mommy: What a garden. It is full of patience.
- daddy: And look how it grew.
- narrator: Audrey gave away every packet. The greenhouse was still full.
- narrator: That is the secret of a seed. Give it away, and it multiplies.

**End card**

- The Keeper of the Greenhouse
- Audrey

**Grown-ups note**

- teaches: Plant parts and life cycle; light, water and soil; the sun moving across the day; how flowers and visitors fit; how seeds travel; and how to run a fair test.
- ask: Ask: which plant in the greenhouse needed the most patience, and what did we do while we waited?
- doAway: Try away from the screen: plant a bean in a clear jar with damp paper and measure it every day.
- notes: Numbers for tongue and tube lengths are rounded and simplified for the game; real species vary. Nothing here ever times out, scores, or runs out. Close the game any time.
- credit: Words and art made for this game. Fonts: IM Fell English and Andika (SIL Open Font License).
- voice: <VOICE_CREDIT from src/sound.js is printed here: The voices are made by a computer (Supertonic 3).>

**Pattern Table (free play)**

- Make a pattern. Press leaves, birds and flowers onto the cloth.
- Hung on the pattern wall.
- The wall is full. Take one down to hang another.
- Lifted off.
- The cloth repeats, like wallpaper.
- tool leaf: Leaf
- tool flower: Flower
- tool bird: Bird
- tool berry: Berry
- tool tendril: Vine
- tool turn: Turn
- tool flip: Flip
- tool erase: Lift off
- tool save: Keep it
- tool wall: The pattern wall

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
- The ladder resets when she moves anything. Hints never search at run time: `all-solutions.json` (every distinct solution, at most 80 per puzzle; p15 has 56, p11 56, p08 35) ships as `solutions.js`. The helper picks the stored solution with the greatest overlap with her placed pieces, and hints its first piece not yet in place. Pieces she has placed that appear in no stored solution get a soft halo at level 2 only ("this one is in the way"). For `meadow` and `bloom` the stored routes are used the same way; for `fairtest` the hint is the next step of the stored strategy.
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

### 3.7 One row per kind: saved shape, the key, hints, and `next()`

`cur.placed` is the saved shape; `cur.undo` is the undo stack (array of at most 100 previous `placed` snapshots, same shape, so Back survives a reload); `cur.day` is 0 (before the key) or 1 (the day has turned and she may step back). The sanitiser re-validates `placed` against the puzzle (inside the grid, kinds and counts within the tray) and drops `cur` on any mismatch. **Turn the day** (the brass key) is enabled in every kind; before the puzzle is complete it plays the time-lapse and shows what still needs care; when complete it blooms and mends the page.

| Kind | `cur.placed` shape | The key does | Hint 1 (look) / 2 (ghost) / 3 (show) | `next()` returns |
|---|---|---|---|---|
| `tutorial` p00 | `{ steps: ['seed','soil'] }` done so far | Last step: turns the day | glow the next tray item / ghost it in the pot / Sorrel does it | drag or tap per step; then tap key |
| `inset` p01 | `{ slot: part }` | Day turns: the bean grows from the plate | glow the slot of the first empty part / ghost the part in it / Sorrel drops the parts | drag part to slot |
| `order` p02 | `{ '1': stage, ... '5': stage }` | The ring turns once | glow slot 1 or the first wrong-order slot / ghost its card / Sorrel orders them | drag card to slot |
| `match` p03 | `{ spot: plant }` | Day turns: each plant shows how it fares (the right ones stand, the rest keep a posture) | glow the plant whose place is certain / ghost it in its place / Sorrel places | drag plant to place |
| `bed` p04 to p09 | `{ 'c,r': { kind, o } }` | Day turns, plants respond | glow the first free cell on the first beam or stream that needs a piece / ghost the piece (kind and orientation) / Sorrel places the rest | drag tray piece to cell; tap placed piece to rotate until `o` matches |
| `tongues` p10 | `{ visitor: flower }` | The day turns: visitors feed or stay hungry | glow the shortest tongue and the shallowest tube / ghost one pairing / Sorrel pairs | tap visitor, tap flower |
| `meadow` p11 | `{ route: ['c,r', ...] }` | Releases the bee along its route (the key replaces "Fly"); the day ends when it lands | glow the first flower of a stored route / ghost the next stop / Sorrel draws the route | tap flowers in order |
| `bloom` p12 | `{ pieces: {...as bed}, routes: { bee: [...], butterfly: [...] } }` | First press lights the day (flowers open, visitors available); then flies them in turn; finally bloom | glow the first mirror cell / ghost mirror, then the first route stop / Sorrel places and draws | mirrors by drag, then route taps |
| `seeds` p13 | `{ parent: setting }` (a missing parent stays home); a seed lands only after "send" | Day turns: landed seeds sprout in the patches | glow a bare patch that only one parent can reach / ghost the setting of that parent's dial / Sorrel sets the dials | tap parent, tap dial option, tap send |
| `fairtest` p14 | `{ trials: [ {set, cm|null} x4 ], week: n, pins: {light,water,soil: null|true|false}, bed: {set, cm|null} }` | There are two controls: **A week passes** (a plaque on the bench, 84 px, runs all pots and shows the cm) and the key (final: grows the bed bean; it only works once all three pins are set) | glow the lonely factor not yet tested fairly / ghost a pot with that single change / Sorrel sets and runs a fair test | picker taps; week; pins; bed settings; key |
| `plan` p15 | `{ 'c,r': plant }` | Day turns; every plant shows its posture; solved only if all eight are happy | glow a cell a stored solution uses for the most constrained plant (fern or sunflower) / ghost that plant / Sorrel plants | drag plant to cell |

## 4. Puzzles

All data is in `docs/design-check/puzzles.mjs` (copy it as `puzzles.js`, plus `bed.mjs`, `route.mjs`, `bloom.mjs`, `seeds.mjs`, `plan.mjs`, `fairtest.mjs` as modules). `verify.mjs` checks each puzzle and writes `solutions.json` (stored solutions, committed). The table below was produced by running it.

<!-- GEN:verify -->
| id | ch | diff | kind | solutions | fewest pieces | idea removed / note | stored solution valid |
|---|---|---|---|---|---|---|---|
| p00 | 1 | 0 | tutorial | 1 | 4 | n/a | ok |
| p01 | 1 | 1 | inset | 1 | 5 | n/a | ok |
| p02 | 1 | 2 | order | 1 | 5 | n/a | ok |
| p03 | 1 | 3 | match | 1 | 4 | 24 arrangements, 1 fit | ok |
| p04 | 2 | 3 | bed | 1 | 1 | without mirror: 0 | ok |
| p05 | 2 | 6 | bed | 2 | 4 | without muslin: 0; without blind: 0; without mirror: 0 | ok |
| p06 | 2 | 6 | bed | 4 | 4 | without muslin: 0 | ok |
| p07 | 3 | 4 | bed | 4 | 7 | without elbow: 0 | ok |
| p08 | 3 | 6 | bed | 35 | 6 | without tee: 0 | ok |
| p09 | 3 | 7 | bed | 9 | 7 | light alone 7, water alone 9, product 63, joint 9 (cells collide: light passes over gutters, a cell holds one piece) | ok |
| p10 | 4 | 4 | tongues | 1 | 4 | if tongues did not matter: 24; with tongues: 1 | ok |
| p11 | 4 | 5 | meadow | 6 | 4 | species rule: routes must chain same kinds | ok |
| p12 | 4 | 8 | bloom | 5 | 3 | without mirrors: 0 | ok |
| p13 | 5 | 6 | seeds | 1 | 5 | targets 5, parents 5 | ok |
| p14 | 5 | 9 | fairtest | 2 | 3 | no single change thrives (0); trials 9, 4, 7 cm ; fair-test gaps {"light":5,"water":0,"soil":3} | ok |
| p15 | 5 | 10 | plan | 56 | 8 | 1056 ms to enumerate | ok |

ALL PUZZLES VERIFIED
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
| Forced rhubarb | no bright, no dim (dark) | Rhubarb is forced in dark sheds, which gives pale tender stems. |
| Snake plant | no bright, dim, 0 sips | Tolerates low light and drought. |

Facts used in lines and diary (all in `FACTS` in `lines.mjs`, one line per plant, linted): seed parts, bean germination (root first), phototropism, leaves make food from light, water and air; roots take up water; bees carry pollen on their bodies; hawk-moths have very long tongues and visit pale, scented, deep flowers at dusk; dandelion seeds float on the wind, iris seeds float on water, burdock burrs hook on fur, pea family and balsam pods burst. Hummingbirds are not used (they live only in the Americas). Millimetre figures for tongues and tubes are **rounded game numbers**, chosen so the order is true (a hoverfly has the shortest tongue, then a bumblebee, then a butterfly, and a hawk-moth the longest; daisies are shallow, lavender deeper, phlox deeper still, honeysuckle deepest and moth-pollinated). My web search did not return measured millimetre values, so the figures are labelled simplified in the grown-ups note and no line says they are exact. The data carries only the order and the numbers; names are real flowers whose order is right (daisy shallow and open; lavender short tubes that bees work; phlox long narrow tubes for butterflies; honeysuckle long tubes for hawk-moths). Checked by search: seed dispersal by wind (dandelion), water (floating seeds), animals (burdock hooks) and bursting pods (pea family) are all standard. Day flowers: the game says only that daisies close in the shade "and so do many flowers" (true), not that every flower named does.

### 4.2 The puzzles, with layouts

Legend: `.` free glass cell, `#` iron pillar, letters pots or flowers. Beam entries: **L(r)** west glass row r heading east; **T(c)** roof column c heading south; **Ev(r)** east glass row r heading west. `N E S W` are 0 1 2 3. A barrel pours into the cell next to it in its direction.

<!-- GEN:puzzles -->
#### p00  (chapter 1, difficulty 0, kind `tutorial`)

New idea: Soil, water, then turn the day.


#### p01  (chapter 1, difficulty 1, kind `inset`)

New idea: A plant has parts, and each part has a job.

Slots (top to bottom of the plant): root, stem, leaf, flower, pod. Tray order: pod, leaf, root, flower, stem. Solution: each part in its own shape.

#### p02  (chapter 1, difficulty 2, kind `order`)

New idea: A life goes round: seed to seed.

Stages in order: seed > root > shoot > flower > pod. Tray order: flower, seed, pod, shoot, root.

#### p03  (chapter 1, difficulty 3, kind `match`)

New idea: A plant needs light and water at the same time.

Places: sill (bright 1, dim 0, 0 sips); bench (bright 1, dim 0, 2 sips); tap (bright 0, dim 1, 2 sips); shelf (bright 0, dim 1, 0 sips). Plants: cactus, tomato, fern, snake. Stored: sill=cactus, bench=tomato, tap=fern, shelf=snake.

#### p04  (chapter 2, difficulty 3, kind `bed`)

New idea: A mirror turns the sun a quarter turn.

Layout / stored solution (fewest pieces):

```
. . . . .      . . . . \
. . . . .      . . . . .
. . . . f      . . . . f
. . . . .      . . . . .
```

Tray: mirror x1.
Sun: L(0).
Pots: f = Sunflower needs bright 1-3.

#### p05  (chapter 2, difficulty 6, kind `bed`)

New idea: Light has three strengths: bright, dim through muslin, dark behind a blind.

Layout / stored solution (fewest pieces):

```
. . . . . .      . . . B . .
. . # r . .      m \ # r . .
. . . . . .      . . . . . .
. n . . . c      . n . . \ c
. . . . . .      . . . . . .
```

Tray: mirror x2, muslin x1, blind x1.
Sun: L(1)+T(4)+T(3).
Pots: n = Fern needs bright 0, dim 1; c = Cactus needs bright 1; r = Forced rhubarb needs bright 0, dim 0.

#### p06  (chapter 2, difficulty 6, kind `bed`)

New idea: The sun walks: morning, noon and evening are three different beams.

Layout / stored solution (fewest pieces):

```
. . . . . .      . . . . . .
. . . . . .      . . \ . . .
. # f . . .      . # f / . .
. . . . . .      . / m . . .
. n . # . .      . n . # . .
```

Tray: mirror x3, muslin x1.
Sun: L(1) | T(3) | Ev(3) (three hours: morning, noon, evening).
Pots: f = Sunflower needs bright 2-3; n = Fern needs bright 0, dim 1-3.

#### p07  (chapter 3, difficulty 4, kind `bed`)

New idea: A gutter carries water where you lay it.

Layout / stored solution (fewest pieces):

```
. . . . .      . . . . .
. . # . .      ┐ . # . .
. . # . a      | . # . a
. . . . .      └ - - - ┘
```

Tray: straight x4, elbow x3.
Barrels: pours 2 sips east into (0,1).
Pots: a = Runner bean needs drops 2.

#### p08  (chapter 3, difficulty 6, kind `bed`)

New idea: A tee shares the water equally.

Layout / stored solution (fewest pieces):

```
. . . . .      ┐ . . . .
. . . . .      └ ┬ ┐ . .
. a . b .      . a ├ b .
. . . . .      . . | . .
. . c . .      . . c . .
```

Tray: straight x4, elbow x3, tee x2.
Barrels: pours 4 sips east into (0,0).
Pots: a = Tomato needs drops 2; b = Runner bean needs drops 1; c = Fern needs drops 1.

#### p09  (chapter 3, difficulty 7, kind `bed`)

New idea: Sun and rain together: one cell holds one piece.

Layout / stored solution (fewest pieces):

```
. . . . . .      . . . . m .
. # . . . .      . # . . . .
. . a . . .      ┌ - a . . .
. . . . . .      | / . . / .
. b . # . .      ┴ b . # . .
```

Tray: mirror x2, muslin x1, straight x3, elbow x3, tee x1.
Sun: L(2)+T(4).
Barrels: pours 4 sips east into (0,4).
Pots: a = Sunflower needs bright 1, dim 0, drops 2; b = Fern needs bright 0, dim 1, drops 2.

#### p10  (chapter 4, difficulty 4, kind `tongues`)

New idea: Measure: a tongue must be as long as the tube is deep.

Visitors (tongue mm): hoverfly 3, bee 9, butterfly 15, moth 30. Flowers (tube mm): daisy 3, lavender 9, phlox 15, honeysuckle 30. A tongue must be at least as long as the tube. Stored: hoverfly=daisy, bee=lavender, butterfly=phlox, moth=honeysuckle.

#### p11  (chapter 4, difficulty 5, kind `meadow`)

New idea: A visitor carries pollen only between flowers of the same kind.

Layout (d daisy, D daisy wanting seed, f lavender, b phlox):

```
. f d D .
. . D . f
. D . . b
. b . . f
```

Visitor: bee (tongue 9, range 2 cells in any direction, at most 4 landings: she tires, so there are 6 routes, not 56). Rule: pollen goes only to a flower of the same kind as the one just visited; a flower the tongue cannot reach (phlox) cannot be visited. Stored route: 2,0 > 1,2 > 2,1 > 3,0.

#### p12  (chapter 4, difficulty 8, kind `bloom`)

New idea: Day flowers open only where the sun touches them.

Layout / stored solution (fewest pieces):

```
. . . . # .      . . . . # .
. . . . . .      . . . . . .
A # . B . C      A # . B . C
. . D . . .      \ . D . . /
. E F . . G      . E F / . G
```

Tray: mirror x3, blind x1.
Sun: L(4)+T(0).
Flowers: A = daisy (wants seed); B = lavender (wants seed); C = daisy (wants seed); D = daisy; E = lavender (wants seed); F = phlox; G = phlox. Visitors offered: bee, butterfly. Flowers let light pass through.
Stored route: bee: 3,2 > 1,4 > 2,3 > 0,2; butterfly: 1,4 > 3,2 > 2,3 > 5,2.

#### p13  (chapter 5, difficulty 6, kind `seeds`)

New idea: Every seed has its own way to travel.

Garden (`>` stream flowing east, `T` bare patch, `#` post):

```
. . . # . . T
T . . . . . .
. > > > > T .
. . . # . . .
T . . . . . T
```

Five bare patches, five parents, one answer: every parent is needed (maple blows west onto the new patch at (0,1)). Parents (col,row): dandelion wind at (4,0); iris water at (0,2); burdock burr at (3,4) gate to (0,4) or (6,4); sweetpea pop at (4,4); maple wind at (3,1). Wind carries 3 cells until a post; a seed that lands in the stream rides it to the beach (end cell); a pod throws exactly 2 cells; a water seed drops in the stream beside it. A seed that cannot land goes home. Stored: dandelion=E, burdock=0, sweetpea=E, maple=S.

#### p14  (chapter 5, difficulty 9, kind `fairtest`)

New idea: A fair test changes one thing only.

Factors: light shade/sun, water a little/a lot, soil poor/rich. Sick bean: shade, a lot, poor (4 cm after a week). Height after one week = 4 + (sun and rich soil: 12; sun only: 5; rich only: 3; else 0) cm. Here a second drink changes nothing (the plants still need water; the screen says 'a drink' and 'two drinks', and the pins say 'This changed it' and 'No difference here'). It thrives at 15 cm or more. Four trial pots. A factor may be pinned ("matters" or "does not matter") only after a fair test of it exists: a trial pot that differs from the sick pot in that factor alone. Solved when the bed's bean thrives and all three pins are right. Stored: trials [{"light":"sun","water":"a lot","soil":"poor"},{"light":"shade","water":"a little","soil":"poor"},{"light":"shade","water":"a lot","soil":"rich"}]; pins {"light":true,"water":false,"soil":true}; bed {"light":"sun","water":"a little","soil":"rich"}.

#### p15  (chapter 5, difficulty 10, kind `plan`)

New idea: Plants make shade, share bees and share water.

Bed (`.` free, `#` path, `w` rain barrel):

```
. . # # .
. . . w .
. . # . .
. . . . w
```

Plants (each once): sunflower, hollyhock, tomato, bean, foxglove, lavender, fern, cactus. Rules: sun comes from the south (bottom of the screen). A tall plant (sunflower, hollyhock) shades the cell directly north of it. Sun plants may not be shaded; shade plants (foxglove, fern) must be shaded. Wet plants (tomato, bean, fern) must touch the barrel (up, down, left, right); dry plants (cactus, lavender) must not. Fruit plants (tomato, bean) must touch a bee flower (foxglove, lavender). Stored solution (col,row): sunflower (1,2), hollyhock (4,2), tomato (2,1), bean (3,3), foxglove (1,1), lavender (2,3), fern (4,1), cactus (0,0). 56 solutions exist.

<!-- /GEN:puzzles -->

### 4.3 How the new idea teaches itself

Each puzzle's first minute is designed so the child discovers the idea by moving a piece and watching: p04 the beam bends at a mirror she drops anywhere on the beam's path; p05 muslin halves the beam (the fern stands up) and the blind makes dark (the rhubarb stays pale and sweet): the beam through the roof at column 3 would burn the rhubarb, so the blind is the only answer (the solver confirms: no solution without the blind, the muslin or a mirror); p06 a tiny sun-dial row of three icons (morning, noon, evening) above the board: tapping an icon shows only that hour's beam for one second, and "all three" shows all; p07 water draws itself as she lays gutter; p08 the tee halves the water (two dashes streams each half as thick, numbers 2|2 shown briefly); p09 (verified: light alone has 7 placements, water alone 9, so 63 if they were independent, but only 9 work together: a cell holds one piece, and light passes over gutters) the board shows the light and the water layers with a layer toggle (sun/drop icon) that dims the other layer so she can think about one at a time; p10 ruler numbers; p11 the bee's load shows as a coloured dot of pollen on its legs; a flower with the same colour shows a spark when the bee lands; p12 flowers are buds until lit; p13 each parent's dial previews the landing as a dotted arc; p14 the bench table; p15 a needs-card for each plant with icons.

## 4b. The chapter flow of puzzles (so the engineer can wire it)

`p00` prologue (not in the diary count, cannot fail), then `p01..p03` (ch1), `p04..p06` (ch2), `p07..p09` (ch3), `p10..p12` (ch4), `p13..p15` (ch5). Every puzzle is also reachable from the diary after it is solved. The next puzzle is always the next id; she can leave after any puzzle (rest scene appears only after the third of a chapter, but the Diary and the title **Continue** always return her to the exact puzzle).

## 5. What she builds, how it is kept and visited, free play

### 5.1 The Conservatory (the thing that grows)

A symmetrical-in-structure but hand-drawn Victorian glasshouse: a central dome and four wings (the five bays, left to right in landscape: Potting Bay, Sun Room, Rain Court, Bee Terrace, Moon Hall; the Moon Hall is the dome). The Great Bed lies in front of the whole house, a long bed in the foreground.

State `bays[1..5]` is 0 (asleep: bramble over the glass, panes clouded with cream wash, tarnished iron, grey pots) to 3 (awake): the bay wakes one third per solved puzzle (0, 1, 2, 3). Each awake bay shows its own plants (each puzzle's plant stands in the bay), its own animal (wren on the Sun Room ridge, bees on the Terrace, a moth on the Moon Hall lamp, Bramble the hedgehog by the Rain Court path), and its time of day and weather around it. The tonic choice shows a staked bean (use) or a short strong bean (wait) in the Potting Bay window. The lettuce choice shows Sorrel nibbling or a lettuce in flower. The Great Bed shows her actual p15 arrangement.

**Visiting.** The title has **Visit the greenhouse** once the first bay has begun to wake (it appears after p01 is solved). The rest scene is this same view. Tapping any plant: it names itself aloud with one true fact (plant name, two parts of text from a fact table kept in `facts.js`: 20 plants, each line at most 12 words; examples: "Runner bean. It twists around its stick."). Tapping Sorrel: he nods and hums. Tapping a bay: opens a replay of any of its puzzles ("Visit this page").

### 5.2 The Diary

A cloth-bound book with a block-printed cover (indigo ground, gold border, madder flower). Opens to 16 spreads: title page (Grandmother Rue's portrait inside the cover, Juniper's letter text), then pages p01 to p15, then the last page. Each page shows a pressed plant (drawn flat in block print, mounted with four cream paper corners), a number, the page text (Grandmother Rue's margin line from `diary`, in IM Fell English italic, read aloud on tap) and, for p14, a small table of her findings. Only the next unmended page is shown, as a torn stub with a grey paper edge and a small lamp icon ("mend this page") that opens its puzzle. Pages after it are simply not drawn: the book is exactly as thick as what she has done plus the one next page. No silhouettes, no counts, no teasing text. Pressed plant per page: p00 broad bean seedling, p01 runner bean flower, p02 sweet pea pod, p03 tomato sprig, p04 sunflower head, p05 fern frond, p06 marigold, p07 nasturtium leaf and flower, p08 mint sprig, p09 pelargonium, p10 foxglove spire, p11 daisy, p12 buddleia spike, p13 dandelion clock, p14 heartsease (pansy), p15 hollyhock.

The old save's plants (see section 8) appear on the endpapers as "From the first spring".

### 5.3 Free play: the Pattern Table (available from the title, always)

A long potting table in the Potting Bay at dawn. A repeat cloth lies on it (a 480 x 480 unit tile shown repeated half-drop: the second column is offset 240 units down, like Morris wallpaper). A row of carved wooden printing blocks sits above it: **Leaf** (acanthus), **Flower** (eight petals), **Bird** (thrush), **Berry** (a cluster of five), **Vine** (a curling stem that joins things). Four ink pots (indigo, madder, olive, old gold) and four cloth colours (indigo, madder, olive, cream) on the right.

- Drag a block onto the cloth to **stamp** it: a quick press (scale 0.96 then settle), ink spreads from the centre with a hairline misregistration of 1.4 px, a soft "tok" and a muffled paper rustle. Tap-tap works too (tap block, tap cloth).
- The motif wraps: a motif near an edge also appears on the opposite edge, so the cloth always repeats seamlessly.
- Tap a stamped motif: **Turn** (45 degrees), **Flip**, or **Lift off** (all 72 px, shown on a little tab above it). Drag a stamped motif to move it. Back undoes. At most 40 motifs per print.
- **Keep it** saves the print to the Pattern Wall. The wall holds 12 prints; at 12 it says `PATTERN.full` and offers to take one down (tap a print, then Lift off). A kept print can be hung as the Potting Bay wallpaper in the conservatory (tap print, **Hang here**). No scores, no unlocking: every block and colour is available from the very start.

Stored print: `{ g: groundIndex 0..3, m: [[block 0..4, x 0..479, y 0..479, rot 0..7, flip 0|1, ink 0..3], ...] }` at most 40 entries; the saved thumbnails are re-rendered from this at load (no images saved).

## 6. Art spec

### 6.1 Direction, and how it stays different from its neighbours

**William Morris block prints on cotton and paper.** Dense interlaced acanthus, willow bough and honeysuckle repeats on deep ink-blue. Matte. Flat inks with a hairline dark outline that sits 1.4 px off register. No glow, no shine, no metallic gold (gold here is flat old-gold ink), no gradients except the stepped flat sky bands described below. The iron-and-glass conservatory is drawn as an ornamental frame: black iron, ogee arches, quatrefoils.

Nearest neighbours in the set and how this game differs from each:

- **twinkle-tunes** (stained glass at night, lead lines, glowing glass): theirs glows and is outlined in heavy black lead; ours never glows, is matte, and its outlines are thin and slightly offset. Our glass is pale sea-green wash with white reflections drawn as flat stripes. Our night (Ch5) is flat indigo with cream moon discs.
- **fairy-castle-coloring** (gold leaf and vine borders on vellum): theirs is burnished metallic gold on light vellum; ours is flat mustard ink on dark ground, and the dominant ground colour is deep indigo, not parchment.
- **toy-factory** (symmetrical Nordic lacquer frames): theirs is glossy black and red, strictly symmetrical, rosemaling strokes; ours is matte, asymmetrical interlaced growth, never mirrored.
- **rainbow-memory-match** (engraved specimen cards in a mahogany cabinet, hand-tinted watercolour): theirs is fine engraved line on cream card in a wooden cabinet; ours are flat-colour block shapes on pattern grounds. The pressed plants in the Diary are bold flat prints, never engraved line-and-wash, and the Diary is a pattern-covered book, never a drawer or card.

### 6.2 Palette (exact hexes, use only these inks)

| Name | Hex | Use |
|---|---|---|
| Ink | `#0E1A30` | iron, deepest ground, keylines on pale shapes |
| Indigo | `#1B2A4A` | main ground, night |
| Indigo mid | `#2F4E7C` | tone-on-tone leaves on ground, dusk sky |
| Indigo pale | `#7E97B8` | mist, glass washes, rain |
| Madder | `#A63A2B` | flowers, Audrey's smock, birds, ribbon |
| Madder dark | `#6E241D` | madder shadow lines, bird wing hatching |
| Olive | `#6B7A3A` | leaves, Sorrel's shell, apron |
| Olive light | `#8E9A55` | leaf hatching and veins |
| Olive dark | `#3F4A24` | leaf shadows, deep foliage |
| Old gold | `#C9A24A` | border dots, sun, pollen, buttons |
| Pale gold | `#E0C97A` | sunlight bands, moon rim |
| Cream | `#EFE3C6` | paper, moon, highlight, text on dark |
| Rust | `#B5683A` | clay pots, soil edge, dawn horizon |
| Sage | `#A9B58A` | glass wash, mist tint, ribbon ground |
| Soil | `#4A3224` | soil (from `HAIR.darkBrown`) |
| Skin | `#F2D0B1` | from `cast.js` |
| Hair gold | `#E2BD5F` | Audrey's hair (from `cast.js`) |

Per scene sky (stepped flat bands of 5 inks, no smooth gradient): dawn `#7E97B8 / #EFE3C6 / #E0C97A / #B5683A` with mist as cream at 40 percent; noon `#2F4E7C / #7E97B8 / #EFE3C6`; storm `#1B2A4A / #2F4E7C / #7E97B8` with rain streaks; gold afternoon `#7E97B8 / #E0C97A / #C9A24A / #B5683A`; dusk `#1B2A4A / #2F4E7C / #A63A2B at 40 percent / #C9A24A`; night `#0E1A30 / #1B2A4A` with cream moon.

### 6.3 Fonts (exact packages, Latin subset only)

- **Display**: `@fontsource/im-fell-english` 5.3.1. Files to copy: `im-fell-english-latin-400-normal.woff2` (59.9 kB) and `im-fell-english-latin-400-italic.woff2` (57.8 kB). Use for titles, chapter names, button words on the iron plaques (letter-spaced 0.02em), the diary italic. Not for long instructions (it is hard for an early reader at small sizes).
- **Reading and labels**: `@fontsource/andika` 5.3.1: `andika-latin-400-normal.woff2` (19.2 kB) and `andika-latin-700-normal.woff2` (19.5 kB). Single-storey a and g for an early reader. Instruction text 24 to 28 px bold 700; labels 16 to 18 px bold.
- Fetch with `npm pack @fontsource/im-fell-english@5.3.1 @fontsource/andika@5.3.1` in a temp folder, take the woff2 from `package/files/`, and the `LICENSE` in each package as `public/fonts/OFL-IM-Fell-English.txt` and `public/fonts/OFL-Andika.txt` (both tarballs ship their SIL OFL text). Delete `public/fonts/fredoka-700.woff2` and `public/fonts/OFL.txt`; remove every Fredoka reference (`src/style.css`, `game.css`, `index.html`).
- In `public/sw.js` REQUIRED replace the Fredoka line with the four paths `/fonts/im-fell-english-latin-400-normal.woff2`, `/fonts/im-fell-english-latin-400-italic.woff2`, `/fonts/andika-latin-400-normal.woff2`, `/fonts/andika-latin-700-normal.woff2`. A unit test reads `public/sw.js`, extracts REQUIRED, and checks every non-placeholder path exists in `public/` (and after the build, in `dist/`). `@font-face` uses `font-display: swap` and `unicode-range` is not needed.

### 6.4 Rendering technique (concrete recipes; prototype: `docs/design-check/art-proto.html`)

I built and looked at a prototype of this recipe (indigo ground, tone-on-tone acanthus, madder eight-petal flowers, a madder bird, wobble, misregistered keylines, paper grain; it reads as a block print). Round two of the prototype (also in `art-proto.html`) fixed two problems found in round one: the Ink arch vanished on the Ink ground, and the interlace had not been drawn. Numbers that worked: iron arch stroke `#0A1222` 38 px, a 2 px Indigo-pale keyline offset (+2, +1.4), a 2 px cream edge line 14 px inside on the lit side at 85 percent, an old-gold dotted line (6 px dash 2 on 14 off, round caps) 10 px outside, and 16 px gold rivet discs with a 6 px iron centre at the shoulders and the crown. Interlace: each stem is an S-curve (two cubic segments), drawn as three strokes: a 13 px ground-coloured underlay (this makes the cream-free gap where the stem crosses a leaf), a 6 px Olive-dark stem, and a 1.6 px Indigo-pale keyline offset (+1.4, +0.9); stems are drawn after the leaves and before the flowers. The prototype's leaves are still plain; the build must deepen them as described in recipe 3. All art is SVG built by code, with the static layers rasterised once by the browser (they do not move), plus a few animated overlay layers.

1. **Paper grain, baked once**: at boot draw a 256 x 256 canvas of cream noise (`#EFE3C6` speckled with 6 percent random 1 px dots at alpha 0.10 and 3 percent paler flecks) and set it as a repeated CSS background on a full-screen overlay `div.grain` with `mix-blend-mode: multiply; opacity: .55; pointer-events: none`. Draw also a 192 x 192 "ink dropout" tile (paper-coloured specks at alpha 0.22, 2 to 3 px) on a second overlay with `mix-blend-mode: screen; opacity: .35`. Never animate either. (Cheaper than a live feTurbulence filter on an iPad.)
2. **Hand-cut wobble**: one SVG `<filter id="wobble">` = `feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="3"` into `feDisplacementMap scale="3.4"`. Apply it only to **static** groups (the backgrounds, frames, plants at rest). Moving things (beams, water dashes, visitors, dragged pieces) have no filter. Reuse one filter definition for the whole document.
3. **Motif recipe: fill + offset keyline + hatch**. Every motif is drawn as three paths: a flat fill, a hatch layer (2 px strokes in the lighter ink of the same family: veins on leaves, feather lines on birds), and a keyline: the same outline stroked 2.4 px in Ink (on light shapes) or Indigo pale (on dark shapes) and **translated (1.4, 0.9) px off the fill** (print misregistration). Acanthus leaf generator: a spine of 5 segments; at each of 5 stations draw a lobe whose half-width is `W * sin(pi * (0.12 + 0.8 t))^0.8 * (1 - 0.25 t)` with `W = 0.30 * length`; each lobe ends in a pointed tip that curls 6 px forward (a quadratic Bezier with its control 5 percent of length outward); the outline alternates upper and lower lobes; veins run from the spine to each lobe tip. Make lobes deeper than the prototype (W 0.36, tip curl 0.08 length) and add a second, smaller leaf growing off the first at the third lobe. Flowers: 8 oval petals (rx 0.42 r, ry 0.20 r) at 0.62 r, an old-gold centre of 0.28 r, a madder-dark ring of dots. Birds: a body spline from the prototype (thrush), wing as a leaf-shaped path in old gold with three feather hatch arcs, an eye dot in cream.
4. **Interlace** (what makes it read as Morris): leaves and stems **weave**: where a stem crosses a leaf, redraw the stem segment on top with a cream gap of 3 px either side (a `stroke: ground colour, 9px` underlay, then the stem). Draw each repeat tile with 3 stems on S-curves, two leaf sizes, one flower per stem end, one bird per two tiles. Background repeats use a **half-drop** layout (offset 50 percent every second column), tone-on-tone (indigo mid on indigo, olive dark on olive) so foreground figures stay clear.
5. **Layers in every scene (back to front)**: (a) sky bands seen through the glass, (b) distant garden or moon or rain curtain (flat silhouettes of Ink at 12 percent over the sky), (c) the iron-and-glass frame (ink 34 px arch strokes with a 2 px cream edge line on the lit side, quatrefoil tracery in the arches, glazing bars every 120 px with pale-sage glass panes each carrying two white reflection stripes), (d) the middle ground: benches, plants, the Bed, (e) the foreground: pots, tiles (encaustic tile floor in a 4-ink diaper pattern), Audrey and Sorrel, (f) overlay: grain tiles, light shafts, motes.
6. **Light** is flat bands, never gradient or glow: a sunbeam is a skewed parallelogram of pale gold `#E0C97A` at 35 percent opacity with a second narrower band at 55 percent; it casts a **flat patch** of the same colour on the floor/bench. Dust motes: 12 cream dots (3 px) drifting up at 6 px per second, per scene. Moonlight: cream moon disc with a flat pale ring and indigo-pale bands in the glass. Dawn mist: three horizontal cream bands at 25 percent opacity drifting 4 px per second left or right (CSS `transform: translateX`). Rain: 60 short diagonal strokes in indigo pale at 45 percent, falling at 420 px per second on the glass layer only (looped by CSS translate, `will-change: transform`).
7. **Glass**: a pane is a rectangle filled `#A9B58A` at 18 percent over the scene behind, with two white stripes (6 px and 2 px wide, 25 percent) at 20 degrees; condensation on sleeping bays adds 8 cream blobs (opacity 35 percent) that vanish when the bay wakes.
8. **Characters**: built from flat paths with the keyline offset. Hands have four fingers and a thumb as rounded mitten shapes; faces are two dot eyes, a small curved mouth, two madder-pink cheek ovals at 30 percent. Audrey is drawn at 3 heads tall with a big head. Shadows are flat Ink at 18 percent ellipses.

### 6.5 Composition: every scene in landscape (1024 x 768) and portrait (768 x 1024)

All layouts use fractions of the viewport (W, H) after safe-area insets, and a shared `layout(w, h, insets)` function whose output is unit-tested at the eight viewports in `IPAD_VIEWS`, plus 1366x1024, 744x1133 and 390x844. Minimum target size 64 px (84 for main actions) after scaling; at 390 wide the board cells may drop to 54 px with 10 px added hit slop. Nothing scrolls. Characters never overlap text. Buttons never touch: gaps at least 12 px.

**Home on every screen**: the Home plaque (72 px, top-left at x 12, y 12 plus the safe-area inset) is on the title (in the lawn corner, never on the focal point), opening, chapter cards, puzzles, rest, diary, Pattern Table, Pattern Wall, ending and the Grown-ups page. It calls only `onHome`; the play script never taps it.

**Common frame** for puzzle scenes (landscape): top bar y 0 to 0.10H: Home (72, x 12), Diary (72), Voice (72), Sound (72), all on iron plaques with cream word labels 16 px bold; a ribbon (instruction line) x 0.30W to 0.80W, y 0.02H to 0.095H. Board: x 0.30W, y 0.115H, w 0.66W, h 0.62H, framed by the iron arch (the frame is part of the board art, not a card on a plain background; the ground behind it is the scene). Tray: x 0.30W, y 0.76H, w 0.50W, h 0.20H, as a shallow wooden tray printed with a vine border. Controls on the right of the tray: Back (72), Hint (84), **Turn the day** (96, bottom right corner). Audrey: x 0.01W, y 0.50H, h 0.42H (320 px at 768), feet at y 0.95H; Sorrel at her feet x 0.20W. The ground and wall behind Audrey are the same scene: the potting bench in front of the glass.

**Common frame** (portrait): top bar as above (Home, Diary, Voice, Sound across the top), ribbon y 0.10H to 0.165H across the full width. Board: x 0.04W, y 0.18H, w 0.92W, h 0.46H. Tray: y 0.66H, h 0.12H. Controls: Back, Hint, Turn the day in a row at y 0.80H (the key right-most). Audrey: bottom-left y 0.74H to 0.99H (about 0.26H = 266 px at 1024), Sorrel to her right. Everything is inside the glass wall of the chapter's bay so the lower third is a floor with tiles.

**Scenes** (each landscape L / portrait P):

1. **Title.** L: the whole conservatory façade full-bleed at dawn, ogee arch doors at centre with the title lettered into an iron-and-gold sign hanging above the doors (IM Fell English 400, 96 px, cream on indigo plaque with gold dotted border) in two lines "Juniper's / Greenhouse"; Audrey stands at the doors, 0.36H tall, with Sorrel beside, key in hand; a thrush on the sign; bramble leaf border across the corners. Buttons are painted door-panels: **Begin** (or **Continue** primary 100 x 100, with a small caption of where she was e.g. "Rain Court, page 8", plus **New game**) on the lawn at the bottom centre, 12 px gap; Grown-ups (72, tiny key icon + word) bottom-left; Free play (an ink pot icon + word) bottom right. P: the façade centred, taller sky above with the sign; Audrey 0.30H at the bottom-left of the lawn, buttons stacked on the path. No full-width text box on the art; the title is in the sign; button labels are inside plaques at least 140 px wide.
2. **New game confirm**: a tray-sized picture card showing the garden and a closed diary, spoken `UI.newAsk`; buttons with pictures (a closed gate = keep, a seed packet = start again) both 100 px.
3. **Opening** (6 panels): each a full-bleed illustrated scene with the line on a ribbon at the bottom: (1) the parcel on a doorstep in the morning, green string, (2) key and diary on a table, (3) the letter held up, (4) Audrey's hand on the iron door, (5) the door opening onto green dark, (6) Sorrel's face at the door. Tap anywhere to advance; **Skip** (84 px, top right) always visible.
4. **Prologue p00** (Potting Bay at dawn): common frame, board is a single clay pot in cross-section on a bench plus tray (seed, scoop, can). Sorrel points at each target.
5. **Chapter cards**: full-bleed illustrations with the chapter name in a banner lettered into the art (a hanging brass-and-iron plaque; the chapter's place name is stitched into a pennant). 5 variants (below).
6. **Potting Bay (Ch1, dawn mist, dew)**: wall of a pale sage-and-cream pattern, a tall arched glass with mist bands and a dawn sky of 4 flat bands; benches with clay pots; mist drifts left to right slowly. Light: low gold bands from the east.
7. **Sun Room (Ch2, noon)**: tall palms and a ridge with a wren; hard sun shafts through the glass roof; tile floor with sun patches; heat shimmer is a very slow 2 px horizontal wobble on the sky band only.
8. **Rain Court (Ch3, storm)**: grey-blue light, rain strokes on the glass, a stone rill and brass gutters on the wall, the barrel at the left, ferns; puddles with flat ripple rings (rings expand every 3 s).
9. **Bee Terrace (Ch4, golden late afternoon; at the rest scene, lamplit dusk)**: open terrace under glass, beds of daisy, lavender, phlox and a honeysuckle on the pillar; low gold light for p10 to p12 (in p10 the moth is drawn asleep under a leaf: it wakes at dusk). The rest scene cross-fades the sky bands to dusk (2 s), lights a cream-disc lantern, and the moth flies to the honeysuckle (tap it for `FACTS.honeysuckle`).
10. **Moon Hall (Ch5, night)**: dome roof with a cream moon disc in the glass, indigo night, pale flowers, Bramble on the path, a barn owl silhouette in the dome ridge (ambient, once a minute). Dawn at the ending: sky bands change to the dawn set and the glass floods with pale gold bands.
11. **Rest scene / Visit** (see 5.1): L: the conservatory panorama at the chapter's hour; the chosen bay is awake and the camera sits on it (centred), neighbours at the edges; Audrey 0.38H tall at front-left, Sorrel front-right. Buttons are three door plaques along the bottom, each 120 x 96 with a picture and a word (**Stay and look**: an eye over a leaf; **Next chapter**: an arrow through a door; **Free play**: an ink pot), spaced 24 px. P: the panorama becomes a vertical stack: sky and dome top, bay in the middle, Audrey and Sorrel lower, buttons in a row at the bottom.
12. **Diary**: L: an open book fills the screen on a dark-indigo desk with pattern; left page the pressed plant on a patterned ground, right page the margin text on cream (IM Fell italic 30 px); page arrows (84 px) at the book's lower corners; a **speaker** at the page foot. P: one page at a time (swipe or arrows), the book standing upright. A ribbon marker shows the current page.
13. **Pattern Table**: L: a long table seen from above with the cloth taking the central 0.60W x 0.70H square (centered on 0.45W), the blocks in a rack on the left edge (five blocks, each 84 px), ink pots and cloth colours on the right (4 + 4 swatches, 72 px each), controls along the bottom: Back, Keep it, The pattern wall. P: cloth on top (0.92W square), blocks in a row beneath, inks and cloths beneath that.
14. **Pattern Wall**: a wall of hung wallpaper strips on rods (L: 4 x 3 grid of prints; P: 3 x 4), each 120+ px; tap one to hang it or lift it off.
15. **Ending**: L/P: dawn conservatory, Juniper and Grandmother Rue at the door (0.30H tall), then the gate scene with neighbours on the lawn at 0.28H tall and seed packets in a tray; end card as a framed page (the book's last page, lettered). Home plaque as everywhere.
16. **Grown-ups note**: a plain printed page (cream ground, Andika 20 px text, 4 paragraphs from `GROWNUPS`) on the Diary desk; opened by the Grown-ups plaque on the title (long-press 600 ms or tap).

### 6.5b Every window shape (binding, added after the owner found start buttons off a wide window)

Buttons, labels and words belong to the WINDOW; only scenery and figures belong to the picture. Every interactive thing is whole, visible, at least 60 px (56 px on a phone on its side), not covered by another control and clear of the words, on every screen, at 1024x768, 768x1024, 1180x820, 1440x900, 1920x1080, 2560x1080, 600x1400, 390x844, 844x390 and 667x375 (`SHAPES` in `layout.js`).

- `layout.js` is the frame of the puzzle screens. A **phone on its side** (`isCompact`: landscape and shorter than 520 px) does not get the iPad frame cut; it gets its own: plaques of 56 px (`.gh.compact` in `game.css`: icon 26 px over a 15 px word), a ribbon of two lines of 24 px (three on a window narrower than 800 px, where the Diary moves into the right column when `aside` is set), the tray in one or two columns on the left (slots 64, 60 or 56 px), Back, Hint and the key in a column on the right, the board in the middle at full height inside a thin iron frame. Margins are 6 px.
- `screenlayout.js` holds the pure geometry of the other screens: `patternLayout` (blocks, inks, cloths, the four plaques and the three motif tools), `wallLayout` (twelve strips, the shape with the largest strips), `diaryLayout`, `chapterLayout` and `packHits` (hit areas for the plants of a bay, never overlapping, at least 60 px). The screens only place what these functions return.
- The kinds shrink their beam margins before their cells (`bed.js`, `bloom.js`): a six-column bed keeps cells of 60 px on a 390 px wide phone and 56 px on a phone on its side. The tools of a bed or bloom stand in a column beside the grid on a short window instead of a row above it.
- Words that may be long (the Grown-ups page, a diary page, a mended page) shrink their type with `--k` before anything is cut, never below 0.55.
- `test/shapes.test.js` checks every one of these functions at all ten shapes, with and without the safe areas of a home-screen iPad and a notched phone: whole in the window, big enough, no two of them covering each other.
- `sparkle-studio/qa/screens.mjs juniper-greenhouse` plays the game's script at these shapes; a longer throwaway walk (`qa/tmp/juniper-greenhouse/walk`) opened every other screen at the ten shapes and looked for cut, small, covered and overlapping controls and for words under controls or cut by their holder.

### 6.6 Characters with states (motion in 6.8)

- **Audrey**: 3 heads tall. States: `idle` (slow breathing: a 1 percent vertical scale every 3.2 s; ponytail sways 2 degrees), `glad` (arms up, ponytail swings, 800 ms), `thinking` (hand on chin, head tilted 8 degrees), `reach` (right arm extends toward the tray), `carry` (holding a pot at her middle), `pour` (can tilted 35 degrees, used in p00 and the diary), `kneel` (tying the stake), `wave` (finale). Facing right toward the board in play; faces front on the title.
- **Sorrel**: see 2.1.
- **Juniper, Grandmother Rue, neighbours**: `idle`, `glad`, `thinking` (head tilted, a hand at the chin). **Audrey and Sorrel** as above.
- **Visitors**: each has `rest` (wings folded or still), `fly` (a gentle figure-eight with a 3 px bob), `feed` (tongue extends in a thin line the length of its tongue in mm times 2 px), `short` (tongue stretched, stops short, shrugs).
- **Plants** (all on the Bed): `seed` (pea-sized), `sprout`, `young`, `grown`, `bloom`; postures `happy`, `pale` (leaves cream-mix and elongated 15 percent leaning toward a light), `scorched` (brown tips), `droop` (stem bent 25 degrees, leaves down), `soggy` (a puddle ellipse at the pot, yellowing edge). Posture changes are a 400 ms morph by crossfading two pre-built SVG groups.

### 6.7 Buttons, frames, plaques

- **Plaque** (all buttons): a flat shape cut from iron (Ink `#0E1A30`) with a keyline offset in Indigo pale, a cream or gold dotted inner border (2 px dots every 8 px), square-ish with a 14 px ogee top (like a gothic panel), no rounded cream rectangles. Icon centred 40 px, label beneath in Andika 700 16 px cream. Pressed state: moves 3 px down-right and the keyline offset shrinks to 0 for 100 ms. Disabled: 40 percent opacity.
- **Brass key** (Turn the day): a 96 px key-shaped plaque, madder bow, gold stem; pulsing (scale 1 to 1.06, 1.6 s) only when the puzzle is complete.
- **Iron arch frame** around every board: 34 px iron with a 2 px cream edge line, gold dotted inner line, a small quatrefoil on each of the four corners and a Morris leaf spray top-centre.
- **Ribbon** for text: a cream banner with swallow-tail ends, Andika 700 26 px indigo text, olive border; text never overlaps art because the ribbon has its own ground.
- **Tray**: wood-brown-less: a printed tray in madder-dark with a gold vine line; pieces sit in recessed slots drawn as ink-shadow rectangles.
- **Pieces** (all 84 px, flat block prints with keylines): mirror (a flat old-gold framed oval disc on a stand with a diagonal cream glint, rotatable), blind (a rolled indigo-mid cloth with a madder cord), muslin (a pale cream cloth with a lace edge), straight gutter (olive-dark channel with indigo water dashes), elbow, tee; plant pots (rust clay with a gold rim band) and plant block-prints; visitor tokens (round indigo medallions with the creature in flat colour); seed packets (cream envelopes with a printed plant and a madder seal).

### 6.8 Motion list (slow, physical; 60 fps; no filters on moving things)

- Piece lift 120 ms ease-out; snap 140 ms with 3 percent overshoot; glide home 180 ms.
- Beam draw 250 ms (clip-path width reveal along the path); water dashes move 24 px per second (CSS `stroke-dashoffset` animation); tee split ripples 300 ms.
- Turn the day: key rotates 90 degrees (300 ms), dial hand moves one notch (600 ms), light bands slide 40 px (1000 ms), plants morph (600 ms, staggered 120 ms), bloom opens (800 ms). Total 1.6 s.
- Idle: Audrey breathing 3.2 s; Sorrel head sway 6 s and blink every 5 s; ponytail 2 degrees at 4 s; plants sway 1.5 degrees at 5 s with phase offsets; motes 6 px per second; mist drift 4 px per second; rain 420 px per second; wren hops every 8 to 14 s (random); bees circle the Terrace flowers on a 9 s loop.
- Page mending: the torn stub slides, the pressed plant lowers with a 1 s ease and a soft thud, paper corners fold on (500 ms each, staggered 150 ms).
- **Transitions**: scene to scene is a horizontal wipe of a Morris leaf-print curtain (the curtain tile, 500 ms in, 500 ms out) so the loading of the next scene hides behind it; chapter change is a fade through Ink (400 ms) with the chapter bell.
- **Reduced motion** (`prefers-reduced-motion: reduce`): no wipes (300 ms cross-fade), no drift, no rain loop (a static rain layer), no breathing, no morph (instant swap), day turn is a 300 ms fade. Beams and water draw instantly. All timers that move art pause when `document.hidden` (visibilitychange) and resume on return.

### 6.9 Icon, favicon, hub tile

- **Source**: `public/icon-source.svg` (512 x 512): Indigo ground `#1B2A4A` with a half-drop tone-on-tone leaf repeat in `#2F4E7C`; a gold dotted ogee arch (iron in Ink, 28 px) enclosing an olive acanthus leaf pair rising from a rust pot; one madder eight-petal flower with a gold centre at the apex; a thrush perched on the arch in madder and gold. No text. Maskable version: the same, with the artwork scaled 78 percent inside a 512 ground so the safe zone (80 percent) holds.
- `public/favicon.svg`: the same arch and flower on indigo, simplified to four shapes (arch, leaf, flower, ground), no details under 6 px at 64 px.
- `scripts/make-icons.mjs`: currently draws the old beige style by hand-rastering (PAPER, BIRCH, OAK colours); rewrite it to render `icon-source.svg` to `public/icons/icon-192.png`, `icon-512.png`, `icon-maskable-512.png` and `public/apple-touch-icon.png` (180). Use `sharp` if it is resolvable (`import('sharp')` or the path in `$SHARP_PATH`), else keep the committed PNGs and print a notice. Commit the generated PNGs. Delete all references to the old colours.
- `manifest.webmanifest`: `name` "Juniper's Greenhouse", `short_name` "Greenhouse", `description` "A story of seeds, light and patience. A game for curious children.", `background_color` `#1B2A4A`, `theme_color` `#0E1A30`. `index.html`: `<meta name="theme-color" content="#0E1A30">`, `html, body { background: #0E1A30 }`, description as above.
- `src/games/juniper-greenhouse/meta.js`: `name: 'Greenhouse'` (the hub label), `tone: 'indigo'` (add if the hub knows the tone; else leave `sage`), and the 160 x 150 `icon`: the same arch, leaf and flower art redrawn as an inline SVG on an indigo tile, with the keyline offset, ids prefixed `gh-` (must not collide with other tiles' ids), no filters.
- README updated to describe the new game, the checks (`npm test`, `node docs/design-check/verify.mjs`) and the licence for the fonts.

## 7. Sound spec

Everything is synthesized through the shared mixer (`withMix`, `audio.tone`, `audio.whoosh`); no files. Character: a **glass harmonica and soft kalimba** (sine and triangle, short decays, pentatonic on D: D4 293.7, F#4 370, A4 440, B4 493.9, D5 587.3, F#5 740, A5 880), warm and quiet, never sharp. Master gains per cue 0.02 to 0.06 (the current game used 0.016 to 0.04; keep that scale). Debounce 90 ms per kind (as the existing `GAP`). Voice ducks the ambient bed to 40 percent while speaking.

| Cue | Recipe |
|---|---|
| `lift` (pick up a piece) | triangle 520 Hz, 60 ms, slide to 600, gain .02 |
| `drop` (place) | body(): triangle 140 Hz slide to 80, 120 ms, gain .035 plus a paper "tok": whoosh .03 high-passed |
| `tuck` (glides home) | sine 300 Hz slide to 220, 90 ms, gain .02 |
| `rotate` | two ticks: triangle 1400 Hz 25 ms, then 1100 Hz 25 ms at +40 ms, gain .02 |
| `mirrorBeam` (beam draws) | sine 392 + 588 Hz chord, 400 ms, fade in 100 ms, gain .02 |
| `blind` | low sine 160 Hz 150 ms, gain .025 (cloth drop) |
| `muslin` | whoosh .02 + sine 700 Hz 100 ms soft |
| `pour` | band-passed noise (whoosh) 900 Hz swept down 700 ms, with five random sine pips 600 to 1400 Hz, gain .02 |
| `gutter` | pip sine 880 Hz 60 ms per 600 ms while water flows (max 6 per second) |
| `tee` | two pips a fifth apart (660 and 990 Hz) simultaneously, 80 ms |
| `soil` | existing: triangle 180 Hz slide to 110, 90 ms plus body 140 to 80 Hz |
| `dayKey` (turn the day) | six ratchet ticks (triangle 1200 Hz, 20 ms, every 70 ms) then a low bell sine 220 Hz, 900 ms decay, gain .04 |
| `grow` | rising sine D4 to A4 over 500 ms, gain .02 |
| `bloom` | arpeggio D4, F#4, A4, B4, D5, step 90 ms, triangle, 300 ms each, gain .04 |
| `page` (mend) | whoosh .03, then soft thud sine 90 Hz 150 ms, then `bloom`-lite two notes |
| `chapter` | three bell notes A4, D5, F#5, 220 ms apart, sine, gain .05 |
| `hum` (Sorrel) | sine 130 Hz with 5 Hz vibrato 8 percent, 600 ms, gain .02 |
| `bee` | sawtooth 190 Hz through lowpass 600 Hz with 28 Hz tremolo, gain .012, only while a bee flies, fade 150 ms |
| `moth` | whoosh .01 flutter at 9 Hz |
| `wren` | 3 to 6 chirps: sine 3200 to 3800 Hz, 35 ms each, random, gain .012 (ambient, Ch2/Ch4) |
| `seed` | sine 1200 Hz tick 30 ms; `pod` burst: whoosh .05 and 800 Hz pip |
| `stamp` | body 110 Hz slide to 70, 100 ms, gain .04, paper rustle whoosh .015 (Pattern Table) |
| `bell` | existing 784 + 1046 Hz two-note (kept for neighbour arrival and buttons) |

**Ambient beds** (off with the Sound toggle; low, looped by scheduling on the shared context, one active at a time, cross-faded 1.5 s): dawn (a few wren-like chirps every 6 to 12 s plus low noise at .004), noon (warm low drone sine 98 Hz at .006), rain (lowpass noise at 1200 Hz .01 plus soft drops, a very low roll of distant thunder every 40 to 70 s at .02 for 1.5 s), afternoon (bee drone and a chime of glass wind-bells), night (crickets: sine 4300 Hz pulses 6 Hz gated at .004; an owl: two sine hoots 380 then 340 Hz every 40 s). Beds pause when the page is hidden. The voice switch is separate from the sound switch (the BIBLE asks for both). Every line shows text, so silence loses nothing.

### 7.1 How the voice is used (read from `src/voice/index.js`)

`createVoice({ audio, game })` is already wrapped by `speech.js`. Lines are plain text; nothing is registered. `speak(text, { who })` returns a promise that resolves `{ how, done }` on end, cutoff or timeout and never rejects; a line asked for while a finger is down starts as it lifts; the first lines may be spoken by the iPad voice while the model loads. Consequences for the build:

- **Nothing waits for speech.** The UI advances at once; the promise is only used to (a) restore the ambient bed after ducking (set the bed to 40 percent when `speak` is called and back to 100 percent when the promise resolves, with a 12 s fallback), and (b) to light the speaker icon while a line plays. The gate aborts the model, so the play script must pass with the iPad-voice fallback or silence.
- **`prepare(items)` replaces the voice's earlier waiting list** on every call and runs at the lowest priority. Call it at each screen change with at most 14 items, in the order they will be needed: the title: `UI.newAsk`, `OPENING[0..2]`; the opening: the next two opening lines; a chapter card: its two lines and `prompt` of the first puzzle; a puzzle: its `prompt`, `h1`, `GENERIC.hint1..3`, all of its `place` lines, `solved`, `diary`, and the next puzzle's `prompt`; the rest scene: `rest` lines, the choice `ask` lines, `GENERIC.pause`; the ending: the 16 `ENDING` items as `{ text, who }` (neighbour lines use their cast ids, which have their own voices). Because the model is about 150 MB and loads on the first line, never call `prepare` for the whole script at once.
- **`cancel()`** on every screen change and on Home; `destroy()` on unmount (already in the wrapper).
- **Respelling**: pass `respell` for words that may be misread: `{ Rue: 'Roo', Juniper: 'Joo-ni-per', hawk-moth: 'hawk moth', phlox: 'flocks' }`. Check each spoken line aloud in the lab (`src/voice/lab.html`) during the build.
- **Voice off** (the toggle): never call `speak` (text still shows); the ribbon and the speaker icon remain; the line is still announced by `aria-live`.

## 8. Save schema and migration

**Key**: `sparkle-juniper-greenhouse` (unchanged). One key only; prints live inside it. Never a second key (the gate corrupts every `'sparkle-...'` literal in the game folder).

```
{
  v: 2,
  started: boolean,            // she has pressed Begin
  phase: 'opening'|'play'|'rest'|'ending'|'done',
  chapter: 1..5,               // chapter she is in
  puzzle: 'p00'..'p15' | null, // current or next puzzle id
  done: { p00..p15: { at: n } },       // n = order solved (1..), solved puzzles only
  sols: { id: <stored placement in that puzzle's own shape> },   // her own solution, for the diary replay and the Great Bed
  cur: { id, placed: {...}, undo: [placed snapshots, max 100], day: 0|1, hint: 0..3 } | null,  // mid-puzzle state; placed has the per-kind shape in 3.7
  choices: { lettuce: null|'share'|'seed', tonic: null|'use'|'wait', staked: boolean },
  rested: { 1..5: boolean },   // rest scene seen
  prints: [ { g, m: [[b,x,y,r,f,i],...] } ] (max 12),
  hung: -1..11,                // index of the print on the Potting Bay wall
  settings: { voice: boolean, sound: boolean },
  legacy: { sold: { sunflower, tomato, fern, cactus: 0..999 } }
}
```

**Sanitiser** (`parseSave`, the same style as today): returns a fresh state for non-objects, truncated or invalid JSON, or `v` not 1 or 2. Every field is cleaned on its own: `done` keeps only keys that are known puzzle ids (object-valued, ignoring junk like `7`); `chapter` clamped 1..5 and must be consistent with `puzzle` (the chapter of the puzzle wins); `cur` is dropped unless its id equals `puzzle` and its pieces fit that puzzle (cells inside the grid, kinds in the tray, counts not above the tray) and the state re-validates through `evaluate`; unknown extra fields are discarded; `prints` entries are cleaned (ink and block indices in range, at most 40 motifs, at most 12 prints). The injected `{"v":2,"chapter":"zz","done":7,"progress":null}` becomes: `started` false, `done` {}, chapter 1: **title shows Begin**. A broken save never throws. `loadSession` and `saveSession` wrap `localStorage` in try/catch; with throwing storage the game plays from memory and the title shows Begin.

**What the title shows**: `Continue` (primary) plus `New game` when `started` is true. Continue text: the chapter name and page ("The Rain Court, page 8") from `phase`/`puzzle`. Else `Begin`.

**Migration from v1** (the shop: `{ v:1, progress:{coins, price, upgrades, days, sold, spent}, shop }`, or the older unversioned shape with those fields at top level): the whole shop (coins, price, upgrades, days, spent, shop) is dropped. Only `progress.sold` (counts of sunflower, tomato, fern, cactus she sold, clamped 0 to 999) is carried into `legacy.sold`; `started` is false, so the title shows **Begin**, not Continue (there is no story progress to continue). The diary's endpapers show a pressed specimen for each plant with a count above 0 ("From the first spring"). The v1 key's payload is overwritten with the v2 payload on the first save; there is no second key. A unit test covers: v1 shop save, unversioned save, v2 with junk fields, truncated JSON, a v99 payload, non-object, and a v2 save with a mid-puzzle state that no longer fits (dropped, rest kept).

**When it saves**: after every placed, lifted or rotated piece; after every day turned; after every solved puzzle; after every choice; after settings changes; after a print is kept or lifted; on `visibilitychange` hidden and `pagehide`. Debounced 150 ms, flushed immediately on hidden.

## 9. Module plan, test hook, play script, test plan

### 9.1 Files (all under `src/games/juniper-greenhouse/` unless noted)

| File | Job |
|---|---|
| `game.js` | `mount(root, api)`; no dev-param branches. Calls `flow.start`. |
| `flow.js` | The screen state machine: title, confirm, opening, chapter card, puzzle, rest, diary, pattern table, pattern wall, ending, grown-ups. Owns the in-memory "chapters this sitting" counter and the pause. |
| `save.js` | Section 8. Exports `SAVE_KEY`, `freshSession`, `parseSave`, `loadSession`, `saveSession`. |
| `layout.js` | `layout(w, h, insets)` returning rects for ribbon, board, tray, controls, Audrey, Sorrel (section 6.5); `IPAD_VIEWS`, `MIN_TAP`. |
| `rules/bed.js`, `rules/route.js`, `rules/bloom.js`, `rules/seeds.js`, `rules/plan.js`, `rules/fairtest.js` | The `docs/design-check/*.mjs` rules, ported verbatim (rename extension only). |
| `puzzles.js` | `docs/design-check/puzzles.mjs`; `solutions.js` = `all-solutions.json` as an ES module (all distinct solutions per puzzle); `stored.js` = `solutions.json` (the canonical one, used by `__sparkleTest.next()` and the tests). |
| `hint.js` | `nextStep(puzzle, current)`; reads `solutions.js` (all stored solutions) only; the solvers are not bundled (they are used by the tests). |
| `board.js` | Shared drag, tap-tap, rotate, lift, snap, undo stack; emits `place`, `lift`, `rotate`. Pointer Events only. |
| `kinds/inset.js`, `order.js`, `match.js`, `bed.js`, `tongues.js`, `meadow.js`, `bloom.js`, `seeds.js`, `fairtest.js`, `plan.js` | One view and input module per kind (section 3.5). Each exports `mount(host, puzzle, state, api)` returning `{ unmount, state, setState, nextMove }`. |
| `scenes/*.js` | Each scene's static SVG: `title.js`, `opening.js`, `potting.js`, `sunroom.js`, `rain.js`, `terrace.js`, `moonhall.js`, `conservatory.js` (rest/visit), `diary.js`, `pattern.js`, `ending.js`, `grownups.js`. |
| `art/paint.js` | `inkFilters()`, `bakeGrain()` (the two canvas tiles), `keyline(path, opts)`, `skyBands(name)`. |
| `art/motifs.js` | `acanthus`, `flower`, `bird`, `berry`, `vine`, `glassPane`, `ironArch`, `tileFloor`. |
| `art/characters.js` | `audrey(state)`, `sorrel(state)`, `juniper(state)`, `neighbour(id, state)`, visitors, `bramble`. |
| `art/plants.js` | `plantSvg(species, stage, posture)`, `pressed(species)`. |
| `art/pieces.js` | Tray pieces and plaques. |
| `lines.js` | `docs/design-check/lines.mjs`. `facts.js` (20 plants, one fact each). |
| `speech.js` | Keep. Add `sayLine(id)` that never awaits before advancing the UI. |
| `sound.js` | Cue table from section 7, same `cue(audio, kind, opts)` signature and debounce. `bed(audio, name)` for ambience. |
| `testhook.js` | `window.__sparkleTest` (9.2). |
| `game.css` | Layout, tokens, fonts (`@font-face`), reduced-motion rules. No gradients. |
| `meta.js` | Section 6.9. |

Delete: `art.js`, `view.js`, `play.js`, `logic.js`, `lines.js` (old), `layout.js` (old), `sound.js` (old cues), `game.css` (old), `test/juniper-greenhouse.test.js` (old). Total JS stays well under 900 kB (the rules are about 12 kB; art is code, no assets).

### 9.2 `window.__sparkleTest` (read-only; must not change play)

Installed at mount in every build (not only dev). All functions pure reads of current state and DOM geometry.

```
__sparkleTest = {
  state():    { screen, layout: 'landscape'|'portrait', chapter, puzzleId, kind, placed: <count>, day: 0|1, solved: [ids],
                hintLevel, line: <current ribbon text>, started, voice: bool, sound: bool, saved: <parsed save as stored> },
  next():     the next useful action for the current screen, or null:
              { type: 'tap'|'drag', label, from: {x,y}, to: {x,y}? }   // CSS pixels in the page, centre of the pieces and cells
              Chooses from the stored solution: first piece (or step) not yet placed correctly; else the Turn-the-day key;
              on title: Begin / Continue; in the opening: Skip; on rest: Next chapter.
  solution(): the stored solution for the current puzzle (from solutions.js),
  rects():    { board, tray, key, hint, back, home, diary, begin, continue, newGame, skip, yes, no } as {x,y,w,h} for what is on screen
}
```
`next()` for the kinds: inset, order, match, bed, bloom (mirrors, then route taps), plan: drags; meadow: ordered taps on flowers; tongues: tap visitor then flower pairs; seeds: dial taps and send; fairtest: picker taps (the stored trials), week, pins, bed settings, week. It returns coordinates for **both orientations** because it measures the live DOM.

### 9.3 `scripts/play.mjs` (the gate contract)

`export async function play({ page, shot, reload, assert, tap, drag, viewport, browser })` returns `{ solved, continued, reset }` where `solved >= 2`. The gate takes the title screenshot at 1.2 s; `tap` and `drag` are mouse events (so handlers must be pointer-event based and work with a mouse); speech model requests are aborted (nothing may wait for speech to advance); the four cells share a 6 minute limit, so the script keeps to prologue, p01, p02 and a few moves of p03. It **never taps Home** (it loads the external hub; any external request fails the gate). Steps:

1. `const t = () => page.evaluate(() => window.__sparkleTest)`; helper `step()` calls `next()` and performs it with `tap` or `drag`, then waits 250 ms.
2. Title: assert `state().screen === 'title'`, tap Begin (`rects().begin`). Opening: tap Skip (`rects().skip`). `shot('opening')` before skipping.
3. Prologue p00: loop `step()` until `state().solved` includes `p00` (about 4 actions). `shot('prologue')`.
4. p01 then p02: loop `step()` until each id is in `solved` (about 6 actions each, a drag every 250 ms). `solved = 2` (the prologue does not count); `shot('p01')`, `shot('p02')` after each solved page mends (wait 1600 ms for the animation to finish).
5. Mid-puzzle reload: now on p03, perform exactly two placements with `step()`; assert `state().placed === 2`; `await reload()`; assert `state().screen === 'title'` and `rects().continue` exists (**Continue proven**); tap Continue; assert `state().puzzleId === 'p03'` and `state().placed === 2`; `shot('restored')`.
6. New game: `await reload()`; tap `rects().newGame`; assert the confirm card is visible (`rects().yes` and `rects().no` exist) and `state().started` is still true (nothing replaced yet); tap `no` and assert `state().started` true; tap New game again, tap `yes`; assert `state().solved` is empty and `state().started === false` (**reset proven**); `shot('new-game')`.
7. Return `{ solved: 2, continued: true, reset: true }`.

Layout facts for the gate: every `button`, `[role=button]`, `a[href]` is at least 64 px (the gate warns under 60); no element is outside the viewport by more than 4 px (hide off-screen tray slots with `visibility: hidden`, not by positioning); no page scroll; no external request; the title is drawn within 1.2 s of load (inline critical art; fonts `font-display: swap`; do not wait for voices).

### 9.4 Tests (`npm test`, node:test, no new dependencies)

| Test file | What it proves |
|---|---|
| `puzzles.test.js` | Imports `puzzles.js`, `solutions.js` and the rules: every stored solution is valid; every bed puzzle has at least one solution and zero solutions with its `ablate` piece banned; p10 has exactly 1; p11 at least 2; p12 at least 2 and zero without mirrors; p13 at least 2; p14 model: no single change thrives, exactly two settings thrive, pins unlock only after a fair test; p15 has at least 3 solutions. Also: difficulty ratings are non-decreasing within each chapter. |
| `rules.test.js` | Unit tests of beam tracing (mirror turns, blind stops, muslin dims, hour sum), water (tee halves, spill, clash), `happy`/`ailments`, pollination (same species only, tongue vs depth, range), seeds (wind stops before a post, stream carries), plan (shade, water, bees). |
| `lines.test.js` | `lint-lines` logic: at most 12 words, banned words, every `PUZZLE_LINES` id exists in `puzzles.js` (p00 included, kind `tutorial`), every `place` key is a piece kind of that puzzle or one of its named events (listed in the test: `hour`, `carry`, `hit`, `miss`, `open`, `wind`, `water`, `burr`, `pop`, `stream`, `fair`, `unfair`, `notYet`, `week`, `shade`, `sun`, `wet`, `dry`, `bees`), every `FACTS` plant used somewhere on screen. |
| `save.test.js` | Section 8 cases, including the gate's two injected junk payloads, throwing storage, the v1 migration (Begin, not Continue; legacy plants kept), a mid-puzzle restore, and `saveSession(parseSave(x))` round-trips. |
| `layout.test.js` | For the 8 `IPAD_VIEWS` plus 1366x1024, 744x1133, 390x844: every control at least 64 px (84 for main), board cell at least 64 px (54 at 390 with slop), no two rects overlap, Audrey at least 0.25H, text ribbon at least 24 px type, everything inside the safe area. |
| `hint.test.js` | For every puzzle: from empty and from a half-solved state the ladder returns a level-1 region, a level-2 ghost consistent with some solution, and a level-3 sequence that ends solved. |
| `pattern.test.js` | A stamped motif near an edge wraps; cleaning drops out-of-range indices; 40-motif and 12-print limits hold. |
| `fonts.test.js` | `public/sw.js` REQUIRED paths all exist in `public/`; no `fredoka` anywhere in `src`, `public`, `index.html`; both OFL files present. |
| `testhook.test.js` | `__sparkleTest.state()` and `next()` are read-only (state unchanged after calls) and `next()` returns coordinates inside the viewport for both orientations (jsdom-free: use the layout function with fake rects). |
| Existing voice/audio tests | Untouched. |

### 9.5 Build order (so each commit is a finished step; the owner wants 60 to 100)

1. Fonts, `sw.js`, theme colours, index background, icons plan (commits per file group). 2. `layout.js`, `save.js` + tests. 3. Rules and puzzles ported + tests. 4. Paint (grain, filters, keyline), then motifs one commit each (leaf, flower, bird, frame, tile floor). 5. Characters one state at a time (Audrey, Sorrel, others). 6. Title scene, confirm, opening, chapter cards. 7. Board and `inset` (p01), `order` (p02), `match` (p03) with scenes for Ch1; the prologue. 8. Hint ladder. 9. Rest scene and conservatory bay states. 10. Ch2 scene and `bed` kind (p04 to p06), Ch3 (p07 to p09), Ch4 (p10 to p12), Ch5 (p13 to p15), choices, ending. 11. Diary, Pattern Table and Wall. 12. Sound cues and beds. 13. `__sparkleTest`, `play.mjs`, gate pass. 14. Look-and-improve rounds: at least four full screenshot rounds across all scenes in both orientations (title, one puzzle per chapter, rest, diary, pattern table), each round its own commits.

### 9.6 Checklist from the Bible's "repeated defects"

Label type at least 15 px and story text at least 24 px; measure every plaque label against its plaque at every viewport; Audrey at least a quarter of the screen height in every layout; golden-blonde ponytail every time; no emoji; no text over art; nothing clipped; home at least 64 px in the same corner; `onHome` only (never navigate by other means); no peg people; no shared cream buttons; reduced motion respected; pause loops when hidden.

### 9.7 Notes for the owner

- The brief says Juniper's grandmother left the overgrown conservatory and a diary. That is kept: Grandmother Rue left it to Juniper, who is Audrey's fictional friend (neither is in `cast.js`, neither is a real person). The Bible's rule that Audrey is the heroine is kept too: Audrey is the Keeper who does the work.
- The task text asked for a commit trailer naming "Claude Opus 5.6"; this session's configured attribution is "Claude Sonnet 5.5", so the commits use that. Two early DESIGN.md commits (the first two) were made without any trailer and were not amended (the Bible forbids amending).
- The gate is not wrong, but two things to know: the broken-save test writes junk into every `'sparkle-...'` string literal in `src/games/<repo>` (so this game must have exactly one such literal, `SAVE_KEY`), and `readKeys` looks only at that folder (do not put a save key anywhere else).

## 10. Build status and what changed from this spec while building

Status: everything in sections 0 to 9 is built: title (Begin, Continue, New game with a confirm card), the six-picture
opening, five chapter cards, the guided first bean and all fifteen pages (ten puzzle kinds), the tonic and lettuce
choices, the rest scene and Visit, the Diary, the Pattern Table and Wall, the ending, the grown-ups page, save v2 with
migration, icons, manifest, README and tests. `npm test` and `npm run build` pass; the acceptance gate passes in all
four cells (Chrome and WebKit, both orientations). Every one of the 16 puzzles was also played from an injected save
through real pointer input (the same `__sparkleTest.next()` that the play script uses) in landscape, and several in
portrait.

Layout changes (found by `test/layout.test.js` before any art was drawn):
- Section 6.5 put four 72 px plaques at x 12 to 336 under a ribbon that started at 0.30W. In landscape the ribbon now sits
  between Home (left) and Voice, Sound and Diary (right); in portrait it has its own row, two lines tall (three on a phone).
- The longest instruction (p09, 59 characters) needs two lines at 26 px; the ribbon is 72 px tall in landscape.
- The tray is sized to its pieces (up to 84 px a slot, in rows). In portrait it stands beside Audrey, above the corner
  controls, when 6 or fewer kinds of piece fit there; with 8 plants (p15) it stands between board and band.
- Cells are at least 64 px on every iPad size. At 390 x 844 a 7-column board has 48 px cells and Audrey is 0.11H
  (the Bible's quarter of the height is "wherever the board allows"); targets keep 10 px of hit slop.

Interaction changes:
- The Voice plaque switches the voice on and off; the line is repeated by tapping the ribbon (it has a hearing mark).
- p00: the key adds the last step (`prepareDay`) so the first bean can be finished with three drags and one key.
- Bed pieces land already turned toward the water that reaches them (a gutter finds its stream); a mirror starts as `/`.
  Tap turns a placed piece; a long press or dragging it off the board returns it to the tray.
- p06 has a three-hour dial (morning, noon, evening, all); p09 has a light and a water layer toggle.
- p14: the first tap on a trial pot makes it a copy of the sick pot with that one factor flipped, so a first test is
  always a fair test; a second change makes it unfair, and the pot says so. The bed bean is the fifth column.
- Each plant in a Bed shows what it has had so far (dots for bright and dim hours, drops for sips) next to what it wants.
- The pause card, the lettuce choice and the tonic choice follow section 2.4 and 2.5.

Notes on process:
- Commits end with the configured attribution line (Claude Sonnet 5.5), as in section 9.7, not the Opus line in the task text.
- The gate is not wrong. One thing to know: it injects junk into every `'sparkle-...'` literal under `src/games/<id>`;
  `test/save.test.js` proves there is exactly one.
- Art was drawn in rounds with screenshots (key scene first, then title, then each kind); the plants are generated from
  eight shapes and are the least detailed art, the first thing to deepen in a polish pass.

## 11. Round 1 review: what changed after two critics played it

Logic and play
- A mended page is never played again from the saved slot. Turning the screen on the mended card, or opening the Diary during the 2.6 s before it and coming back, now moves on to the next page (or the rest scene) instead of leaving a frozen board; `persist()` does nothing once a page is solved.
- Free play belongs to her before Begin: `parseSave` keeps `prints`, `hung` and `draft` on an unstarted save, and New game keeps them too (the confirm says so). The play script proves both.
- A second finger no longer takes over a lifted piece (`board.js` ignores a second pointer; `lostpointercapture` and `pointercancel` release only the active one).
- The tonic choice cannot be lost: Continue on the first Rain Court page with no answer goes to the chapter card (which asks); the bean in the Rain Court bay opens the choice again (with Change my mind); a reload during the stake step goes straight back to the stake.
- Her choices show in the bays: the lettuce flowers beside a seed packet or is bitten and regrown, the bean is tall, staked and tied (quick) or short and thick (slow) beside a full or spent bottle; her hung pattern is the path on the title, rest and ending screens.
- Hints: when a route she drew leaves the stored one the ladder says "Take the last stop back first" and pulses Back (`needsUndo` in `hint.js`, tested); `next()` taps Back. Level two draws a gold outline round the piece's place.
- The ribbon returns to the instruction seven seconds after a fact or a reaction, and a tap on it says the instruction.
- p10: tubes are measured against a brass ruler laid beside each (no numbers on the flowers); tongues are drawn to the same scale. p11: the bee tires after four stops (6 routes). p13: five patches, one answer, all five parents. p14: wording ("a drink", "two drinks", "This changed it", "No difference here"), rich soil alone is +3 cm, and it works at 390 px as two pages with a tab bar. p15: the sun row is under the bed (south) with a north mark. The key glows only after she has tried the day from chapter two on. Parents (p13) and the first picker (p14) breathe a ring until touched.
- The neighbours ask when touched (`GATE_ASK`) and thank her for whatever packet comes.
- Wall: Lift off can be put back for 12 s. Pattern Table: Back undoes any change; the cloth shows its own repeat.

Art
- `art/ground.js`: a Morris lawn (acanthus, flowers and birds in olive, madder and gold) with planted pots, a gold kerb and a path, on the title, rest and ending screens; the picture screens share an iron and gold edge.
- `scenes/hero.js`: each chapter has its own big light in the glass (dawn sun in mist, white noon sun with heat haze, storm cloud with lightning, low gold sun, full moon with stars) and, on a wide screen, a set piece on the wall shelf (seed trays and a lantern; cactus and sunflower; rain barrel under its downpipe; two skeps and bees; two owls). The chapter cards have five compositions with five poses.
- Characters: Audrey's hair is parted with a fringe and a ribbon on the ponytail, bigger eyes, bent elbows, and states `point` and `hold`; props stick, can, trowel, book. Rue leans on a stick, Juniper points. Opening panels 3 and 6 are redrawn. Audrey stands beside Sorrel (not over his shell); on a phone she is a bust.
- Boards: glazed tiles with gold grout, brass gutters, big need chips (18 px or more) and 1.3 times larger plants; the Great Bed is terracotta with a brick path.
- The mended card: smaller, over a lighter room, the pressed plant at 60 percent, a stitched border, an 84 px Go on plaque hanging from the page.

Known limits
- On a phone the board still fills the frame; the room shows through the hero light and the set piece only on a wide screen.
- The gate plays two pages; `scripts/play.mjs` now also covers the rotation, Free play before Begin and New game keeping patterns.

## Round two review: what changed

Logic (all reproduced, all fixed):
- `ctx.go()` no longer drops a request made while the curtain wipes. Once the new screen is mounted its request is queued (the latest wins) and runs when the wipe ends; a tap on the old screen during the first half is still dropped. A turn of the screen during a wipe re-lays the new screen out when the wipe ends. This fixes the soft-lock on the chapter card and the opening.
- The chapter card never moves on by itself: a Go plaque appears after the second line (a tap on the card still works).
- Choosing in the rest scene no longer opens the Diary: bays and plants act only on a press that began on them, and the closing plaque hushes the next finger.
- Show me first takes back pieces that are in the way (`hint.inTheWay`) and never exceeds the tray; the tray never shows a negative count. On the first bean Sorrel does not turn the day (the key pulses) and a press with an empty pot names the next step.
- p15 shows a dashed gold bee outline on a fruit with no bee flower, only after she has tried the day. No red cross anywhere.
- The Pattern Wall never throws a print away: Hang here / Take it down only; Keep on an empty cloth says why.
- p04 and p12: a placed mirror shows a curved turn arrow for a moment; in the Bed a mirror lands already turned to the light. p11: the bee can be dragged to a flower as well as flower-tapped; reachable flowers wear a dotted ring and the first one breathes a ring.
- A piece lifts back to the tray only after a 0.9 s hold, with a ring that closes while she holds.
- The tonic choice shows the next step after 1.4 s instead of 5 s.

Art and layout:
- Audrey redrawn (`art/characters.js`): real hands (palm, four fingers, thumb, pointing finger) turned along the arm, a block-printed gold sprig smock with an olive pinafore edged in madder and gold, a pocket, leggings, shoes with soles and heels, a wider head, soft cheeks, a small smile, no eyelash wings. She shifts weight and her head drifts when idle, tilts when she holds a piece, hops when a part lands. Juniper, Rue and the neighbours share the new body (trousers for Juniper).
- Resting place: the foot of the picture is a pale tile strip with the three buttons centred on it; Audrey and Sorrel stand above it; each chapter plants its own foreground and weather (mist, heat, puddles, bees, moonlight); the Great Bed is drawn on the lawn with her plants. The lettuce question shows the lettuce and Sorrel looking at it.
- Title: the button row stands on the same tile strip, the where-line is 16 px on a 252 px plaque.
- Phone puzzles: a framed head-and-shoulders portrait in the corner, clear of the buttons; Sorrel is left out there.
- p14: a 236 px answer column, a two-line legend, larger pots, dashed unset pickers. Pressed plants carry a madder name tape. The pattern table stands in an indigo block-printed workshop with an iron frame, carved wooden blocks and a live 2 x 2 repeat on a wide screen. p00: a bigger glass pot with a marked soil line.

Not done in this round (stated plainly): the Audrey figure beside the pattern cloth, the portrait 55 percent board cap, the grown-ups and confirm card borders, a hint-level-2 ghost on p14 and p13, the ending's opening order, and the larger tray chips on p10 and p15.
