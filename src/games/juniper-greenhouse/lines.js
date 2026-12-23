// Every spoken and shown line of the game, in final wording. The builder copies this to src/games/juniper-greenhouse/lines.js.
// Voice: the narrator (F3) reads everything, including Juniper's letter, diary and margin notes. Only the neighbours in the
// finale use their own cast voices (who = cast id). Audrey never speaks. Sorrel never speaks; he nods, points and hums.
// Rules (linted by lint-lines.mjs): at most 12 words a line, no "wrong", no praise of the child, praise the effect.

export const OPENING = [ // tap anywhere to advance; Skip button always visible (84 px)
  'A parcel came for Audrey, tied with green string.',
  'Inside lay an iron key and a diary with torn pages.',
  'It was from Juniper. Her grandmother\'s greenhouse needed help.',
  'It needed someone kind, patient and curious.',
  'Audrey turned the key. The old door sighed open.',
  'Dust. Brambles. And one small tortoise, wide awake.',
];
export const LETTER = [ // from Juniper, on the letter card in the diary; the diary itself is her grandmother's (Grandmother Rue)
  'Dear Audrey,',
  'My grandmother has gone to live by the sea.',
  'She left me her greenhouse and her seed diary.',
  'The pages are torn. Please help me mend them.',
  'Grandmother says plants grow with care, not with hurry.',
  'Yours, Juniper',
];
export const TUTORIAL = { // prologue: the first bean. Cannot fail, no hint needed, Sorrel points at each target
  seed: 'This is a bean seed. Drag it to the pot.',
  soil: 'Now soil. Tap the scoop, then tap the pot.',
  water: 'Water it. Drag the can over the pot.',
  day: 'Now turn the day. Tap the brass key.',
  done: 'Roots go down. A shoot goes up. Hello, little bean.',
  tools: 'The lamp gives a hint. The arrow takes a step back.',
  sorrel: 'Sorrel nods. This will be a fine garden.',
};
export const UI = {
  title: "Juniper's Greenhouse",
  begin: 'Begin', cont: 'Continue', newGame: 'New game', freePlay: 'Free play', visit: 'Visit the greenhouse', diary: 'Diary',
  home: 'Home', hint: 'Hint', undo: 'Back', day: 'Turn the day', again: 'Hear it again', grownups: 'Grown-ups',
  stay: 'Stay and look', go: 'Go on', mended: 'Page mended', toTitle: 'The title', next: 'Next chapter', play: 'Free play', skip: 'Skip', yes: 'Yes, start again', no: 'No, keep my garden',
  newAsk: 'Start again? The old garden is put away. Your patterns stay.', voiceOn: 'Voice on', voiceOff: 'Voice off', soundOn: 'Sound on', soundOff: 'Sound off',
  saved: 'Kept in the diary.', mendPage: 'Mend this page', visitPage: 'Visit this page', hang: 'Hang here', week: 'A week passes', endpapers: 'From the first spring',
  pinMatters: 'This changed it', pinNot: 'No difference here', pinAsk: 'What did we find?', light: 'Light', water: 'Water', soil: 'Soil', backToBay: 'Back to the greenhouse', quiet: 'The greenhouse is quiet. Take your time.',
};
export const GENERIC = {
  hint1: 'Look at the glowing place.',
  hint2: 'A shadow shows where it goes.',
  hint3: 'Sorrel will show you the way.',
  nudge: 'Sorrel is looking at something.', // after about 25 quiet seconds; he wiggles, never nags
  dayOpen: 'Turn the day and see what grows.',
  notYet: 'Not quite ready. Look at the little plants.',
  undone: 'Put back. Try another way.',
  undoFirst: 'Take the last stop back first.',
  placed: 'Ready. Turn the day when you like.',
  pause: 'You have tended three chapters. Sorrel is sleepy. Rest, or carry on?',
  pauseBtnRest: 'Rest', pauseBtnOn: 'Carry on',
  bye: 'The greenhouse will keep everything safe.',
};
// What a plant's body says (shown as a short caption when she taps a plant, and as a tooltip while she holds it)
export const BODY = {
  pale: 'This one is pale and leaning. It wants more light.',
  scorched: 'Its leaf tips are brown. That is too much sun.',
  droop: 'It is drooping. It wants a drink.',
  soggy: 'Its feet are wet. That is too much water.',
  happy: 'It stands up straight and glossy.',
};

export const CHAPTERS = [
  { id: 1, name: 'The Potting Bay', place: 'dawn, mist on the glass',
    intro: ['Chapter one. The Potting Bay.', 'Mist lies on the glass. The first seeds are waiting.'],
    rest: ['The Potting Bay is awake.', 'Look at what you grew.'] },
  { id: 2, name: 'The Sun Room', place: 'noon, hard bright sun',
    intro: ['Chapter two. The Sun Room.', 'Noon. The sun is strong, and some plants like it less.'],
    rest: ['The Sun Room is bright again.', 'Every plant has its place in the light.'] },
  { id: 3, name: 'The Rain Court', place: 'a storm afternoon, rain on the glass',
    intro: ['Chapter three. The Rain Court.', 'Rain drums on the roof. The barrel is nearly full.'],
    rest: ['The Rain Court is running clear.', 'Every pot has had its share.'] },
  { id: 4, name: 'The Bee Terrace', place: 'golden late afternoon; lamplit dusk at the rest scene',
    intro: ['Chapter four. The Bee Terrace.', 'The storm has passed. Something is humming.'],
    rest: ['The Bee Terrace hums with visitors.', 'The flowers will make seeds now.'] },
  { id: 5, name: 'The Moon Hall', place: 'night, a full moon, then dawn',
    intro: ['Chapter five. The Moon Hall.', 'Night. Seed pods rattle softly in the dark.'],
    rest: ['The Moon Hall is full of sleeping green.', 'Dawn is coming. The door is open.'] },
];

// The two choices. Both are kind, both are mended if she changes her mind, nothing is lost. Equal picture buttons.
export const CHOICES = {
  lettuce: { // end of chapter one, in the rest scene
    ask: ['There is one lettuce. Sorrel is looking at it.', 'Share it with Sorrel, or save it for seed?'],
    optA: 'Share it', optB: 'Save the seed',
    a: ['Sorrel ate a leaf. The lettuce grew another.', 'Sharing costs a little. It grows back.'],
    b: ['The lettuce flowered. Its seed went into a packet.', 'Sorrel waited. He is very good at waiting.'],
    mend: 'Change my mind', // the choice stays open: the lettuce button on the bay can be tapped again. Both paths end with seed packets for the finale.
  },
  tonic: { // start of chapter three, in the Potting Bay, tied to the first bean
    ask: ['On the shelf stood a bottle. Quick-Grow, said the label.', 'Under it Grandmother Rue wrote: quick is not the same as well.'],
    optA: 'Use the tonic', optB: 'Wait for the bean',
    a: ['The bean shot up. Then it flopped over.', 'Sorrel nudged a stake toward Audrey.'],
    aMend: 'Staked and tied, the bean stood again.',
    b: ['A day later the bean was short, thick and strong.', 'Slow growing makes a sturdy stem.'],
    mendNote: 'Either way the bean is well. Its stake or its stem remembers.',
  },
};

// Puzzle lines. prompt = shown and spoken on entering. h1 = hint level one (look here). solved = after the day turns.
// diary = the page text that Audrey's pressed plant mends. place = spoken as a part or piece lands. All lines are final.
export const PUZZLE_LINES = {
  p00: { prompt: 'Plant the first bean.', solved: 'The bean is awake.', diary: 'A seed is only a sleeping plant.' },
  p01: { prompt: 'Fit each part into its shape.', h1: 'Roots go under the soil.',
    place: { root: 'Roots drink water and hold on.', stem: 'The stem carries water up.', leaf: 'Leaves catch light and make food.', flower: 'Flowers make the seeds.', pod: 'The pod keeps the seeds safe.' },
    solved: 'The bean plant is whole.', diary: 'Root, stem, leaf, flower, pod. Learn the parts first.' },
  p02: { prompt: 'Put the bean in order, from seed to seed.', h1: 'It starts as a seed.',
    place: { seed: 'A seed sleeps, dry and small.', root: 'The root comes first. It is called germinating.', shoot: 'Then the shoot climbs toward light.', flower: 'The flower opens.', pod: 'Now a pod, with new seeds inside.' },
    solved: 'The circle is complete.', diary: 'Every plant lives in a circle. The end holds a beginning.' },
  p03: { prompt: 'Give each plant a place it likes.', h1: 'Look at the sun and the drip.',
    place: { cactus: 'Cactus: sunny and dry.', tomato: 'Tomato: sunny and damp.', fern: 'Fern: shady and damp.', snake: 'Snake plant: shady and dry.' },
    solved: 'Four plants, four happy places.', diary: 'Light and water, together. Ask both questions.' },
  p04: { prompt: 'Turn the sunbeam to the sunflower.', h1: 'Where does the beam go next?',
    place: { mirror: 'A mirror turns light. Tap it to turn it.' }, solved: 'The sunflower faces the sun.', diary: 'A mirror turns the light. The light still goes straight.' },
  p05: { prompt: 'Cactus wants sun. Fern wants dim. Rhubarb wants dark.', h1: 'Muslin makes dim light. A blind makes dark.',
    place: { mirror: 'Bright light for the cactus.', muslin: 'Muslin makes soft, dim light.', blind: 'A blind keeps the light out.' }, solved: 'Sun, shade and dark, each in its place.', diary: 'Ferns like dappled light. Rhubarb grows pale and sweet in the dark.' },
  p06: { prompt: 'The sun walks. Morning, noon and evening.', h1: 'Tap the hours. Watch where each beam falls.',
    place: { hour: 'The sun moves, so the beam moves.' }, solved: 'The sunflower gets two bright hours.', diary: 'The sun crosses the sky. A garden plans for all of it.' },
  p07: { prompt: 'Lead the rain barrel water to the bean.', h1: 'Water runs along the gutter.',
    place: { straight: 'Water flows straight along.', elbow: 'An elbow turns it a corner.' }, solved: 'The bean has two sips.', diary: 'Roots drink. Rain is free, if you catch it.' },
  p08: { prompt: 'Share the water. Each pot needs its own amount.', h1: 'A tee splits water in two equal halves.',
    place: { tee: 'A tee gives each side half.' }, solved: 'Four sips, shared out just right.', diary: 'Fair shares are not always the same size. They are the right size.' },
  p09: { prompt: 'The sunflower needs sun and rain. The fern, shade and rain.', h1: 'Do the light first, then the water.',
    place: {}, solved: 'Sun and rain, in the right places.', diary: 'A garden asks two questions at once. Answer them both.' },
  p10: { prompt: 'Match each visitor to a flower it can reach.', h1: 'Measure the tongue. Measure the tube.',
    place: { hoverfly: 'Hoverfly: three millimetres. Only shallow flowers.', bee: 'Bumblebee: nine millimetres.', butterfly: 'Butterfly: fifteen millimetres.', moth: 'Hawk-moth: about thirty millimetres.' },
    solved: 'Every visitor has a flower.', diary: 'Flowers and visitors fit like a key and a lock.' },
  p11: { prompt: 'Fly the bee. Pollinate the flowers with seed marks.', h1: 'Pollen only helps a flower of the same kind.',
    place: { carry: 'The bee carries pollen on its fuzzy body.', hit: 'Pollen landed. A seed will grow here.', miss: 'Different kinds. That pollen cannot help.' }, solved: 'The daisies will make seed.', diary: 'A bee visits one kind of flower at a time. That is how pollen finds a partner.' },
  p12: { prompt: 'Day flowers open in the sun. Open them, then fly.', h1: 'Light the flowers you want to visit.',
    place: { open: 'It opens in the sun.' }, solved: 'Every marked flower will make seed.', diary: 'Daisies close in the shade, and so do many flowers.' },
  p13: { prompt: 'Send each seed where it can travel.', h1: 'Dandelion seeds float. Burrs hitch a ride.',
    place: { wind: 'Light seeds ride the wind.', water: 'Iris seeds float downstream.', burr: 'Burrs hook onto fur.', pop: 'Pods burst and fling their seeds.', stream: 'It fell in the stream. The stream carries it.' },
    solved: 'The bare patches will bloom.', diary: 'Seeds travel by wind, water, fur and fling. The plant does not walk. Its children do.' },
  p14: { prompt: 'The bean is small. Why? Find out with a fair test.', h1: 'Change one thing, and only one.',
    place: { fair: 'A fair test. Only one thing is different.', unfair: 'Two things changed. We cannot tell which one helped.', notYet: 'I have not tested that yet.', week: 'A week has passed. Measure each plant.' },
    solved: 'Now the bean has what it needs.', diary: 'Change one thing at a time. Then you know what mattered. Plants need water, but here a second drink made no difference.' },
  p15: { prompt: 'Plant the Great Bed so that every plant is happy.', h1: 'Tall plants make shade to the north.',
    place: { shade: 'In the tall plant shade.', sun: 'Full sun here.', wet: 'Next to the barrel. Plenty of water.', dry: 'Away from the barrel. Dry feet.', bees: 'A bee flower is next to the tomato.' },
    solved: 'The Great Bed is planted.', diary: 'A good garden is a conversation. Each plant helps another.' },
};

export const ENDING = [ // chapter five rest scene, dawn, and the seed-share morning (neighbours speak in their own cast voices)
  { who: 'narrator', text: 'Dawn came through every pane of glass.' },
  { who: 'narrator', text: 'Juniper came up the path with her grandmother.' },
  { who: 'narrator', text: 'Grandmother Rue walked the greenhouse slowly. She touched every leaf.' },
  { who: 'narrator', text: 'Then she gave the mended diary to Audrey and Juniper.' },
  { who: 'narrator', text: 'The last page said: A garden is made of care and time.' },
  { who: 'narrator', text: 'The gate swung open. The neighbours had come for seeds.' },
  { who: 'mia', text: 'Please may I have the foxglove?' },
  { who: 'hugh', text: 'I would like the sunflower. It is the tallest.' },
  { who: 'olivia', text: 'Mine is the fern, for the shady corner.' },
  { who: 'luke', text: 'Can I take the dandelion seeds?' },
  { who: 'bella', text: 'I will plant the beans by our fence.' },
  { who: 'tristan', text: 'Thank you. We will water them.' },
  { who: 'mommy', text: 'What a garden. It is full of patience.' },
  { who: 'daddy', text: 'And look how it grew.' },
  { who: 'narrator', text: 'Audrey gave away every packet. The greenhouse was still full.' },
  { who: 'narrator', text: 'That is the secret of a seed. Give it away, and it multiplies.' },
];
// What each neighbour says when Audrey first touches them, and what they say when they get a packet that is not theirs.
export const GATE_ASK = {
  mia: 'Please may I have the foxglove?', hugh: 'I would like the sunflower. It is the tallest.', olivia: 'Mine is the fern, for the shady corner.',
  luke: 'Can I take the dandelion seeds?', bella: 'May I have the beans, for our fence?', tristan: 'Could we have the lavender? The bees love it.',
  mommy: 'May I have the hollyhock? It grows so tall.', daddy: 'And a daisy, for the little ones?',
};
export const GATE_ANY = 'Thank you! I will find it a good place.';
export const END_CARD = ['The Keeper of the Greenhouse', 'Audrey'];
export const GROWNUPS = {
  teaches: 'Plant parts and life cycle; light, water and soil; the sun moving across the day; how flowers and visitors fit; how seeds travel; and how to run a fair test.',
  ask: 'Which plant in the greenhouse needed the most patience, and what did we do while we waited?',
  doAway: 'Plant a bean in a clear jar with damp paper, and measure it every day.',
  notes: 'Numbers for tongue and tube lengths are rounded and simplified for the game; real species vary. Nothing here ever times out, scores, or runs out. Close the game any time.',
  credit: 'Words and art made for this game. Fonts: IM Fell English and Andika (SIL Open Font License).',
};
// free play: the Pattern Table
export const PATTERN = {
  prompt: 'Make a pattern. Press leaves, birds and flowers onto the cloth.',
  tools: { leaf: 'Leaf', flower: 'Flower', bird: 'Bird', berry: 'Berry', tendril: 'Vine', turn: 'Turn', flip: 'Flip', erase: 'Lift off', save: 'Keep it', wall: 'The pattern wall' },
  saved: 'Hung on the pattern wall.', full: 'The wall is full. Press more on one of your prints.', takeDown: 'Take it\ndown', empty: 'Press a block onto the cloth first.', lift: 'Lifted off.', hello: 'The cloth repeats, like wallpaper.',
};

// One true thing about each plant in the greenhouse. Shown and spoken when she taps the plant in the rest scene or the diary.
export const FACTS = {
  bean: 'Runner bean. It twists around its stick.',
  broadbean: 'Broad bean. Its root comes out before its shoot.',
  sunflower: 'Sunflower. Young ones turn to follow the sun.',
  cactus: 'Cactus. Its fat stem stores water for dry times.',
  tomato: 'Tomato. The fruit grows from a flower and holds seeds.',
  fern: 'Fern. It makes dust-fine spores, not seeds.',
  snake: 'Snake plant. It can live in dim rooms and dry spells.',
  rhubarb: 'Rhubarb. Grown in the dark, its stems come up pale.',
  foxglove: 'Foxglove. Bumblebees crawl right inside its bells.',
  daisy: 'Daisy. It closes its petals at night.',
  lavender: 'Lavender. Bees love it, and it likes dry soil.',
  phlox: 'Phlox. Butterflies sip from its long, narrow tubes.',
  honeysuckle: 'Honeysuckle. Hawk-moths visit it at dusk.',
  dandelion: 'Dandelion. Each seed has its own little parachute.',
  iris: 'Iris. Some iris seeds float on water.',
  burdock: 'Burdock. Its burrs hook onto fur and socks.',
  sweetpea: 'Sweet pea. Its dry pods twist open and fling seeds.',
  maple: 'Maple. Its seeds spin down like tiny helicopters.',
  hollyhock: 'Hollyhock. It grows tall and likes a sunny wall.',
  lettuce: 'Lettuce. If you let it flower, it makes seed.',
  mint: 'Mint. Crush a leaf and smell it.',
  marigold: 'Marigold. Its petals open in the sun.',
  nasturtium: 'Nasturtium. You can eat its flowers.',
  pelargonium: 'Pelargonium. Its leaves smell when you brush them.',
  heartsease: 'Heartsease. A wild pansy, small and cheerful.',
};
