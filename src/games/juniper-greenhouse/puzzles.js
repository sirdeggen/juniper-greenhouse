// Every designed puzzle, as data. The builder copies this file to src/games/juniper-greenhouse/puzzles.js unchanged.
// Grid legend (bed puzzles): '.' free glass cell, '#' iron pillar, a letter = a fixed pot or flower (see pots/flowers).
// Beams: {c,r,dir,level}: enters cell (c,r) heading dir (0 N, 1 E, 2 S, 3 W), level 2 = bright. Barrels: {c,r,dir,units}.
const L = (r) => ({ c: 0, r, dir: 1, level: 2 });            // sun through the west glass, row r
const T = (c) => ({ c, r: 0, dir: 2, level: 2 });            // sun through the roof, column c
const Ev = (cols, r) => ({ c: cols - 1, r, dir: 3, level: 2 }); // low evening sun through the east glass

// What each plant likes, counted over the day's hours. bright/dim = hours of that light, drops = sips of water.
export const PLANTS = {
  bean:      { name: 'Runner bean',   need: { bright: [1, 3], drops: [2, 2] } },
  sunflower: { name: 'Sunflower',     need: { bright: [1, 3] } },
  cactus:    { name: 'Cactus',        need: { bright: [1, 3], drops: [0, 0] } },
  tomato:    { name: 'Tomato',        need: { bright: [1, 3], drops: [2, 2] } },
  rhubarb:   { name: 'Forced rhubarb', need: { bright: [0, 0], dim: [0, 0] } },
  fern:      { name: 'Fern',          need: { bright: [0, 0], dim: [1, 3], drops: [2, 2] } },
  snake:     { name: 'Snake plant',   need: { bright: [0, 0], dim: [1, 3], drops: [0, 0] } },
};

export const PUZZLES = [
  // ---------------- Chapter 1: Seeds (dawn, mist) ----------------
  { id: 'p00', ch: 1, diff: 0, kind: 'tutorial', idea: 'Soil, water, then turn the day', steps: ['seed', 'soil', 'water', 'day'] },
  { id: 'p01', ch: 1, diff: 1, kind: 'inset', idea: 'A plant has parts, and each part has a job',
    slots: ['root', 'stem', 'leaf', 'flower', 'pod'], pieces: ['pod', 'leaf', 'root', 'flower', 'stem'] },
  { id: 'p02', ch: 1, diff: 2, kind: 'order', idea: 'A life goes round: seed to seed',
    stages: ['seed', 'root', 'shoot', 'flower', 'pod'], pieces: ['flower', 'seed', 'pod', 'shoot', 'root'] },
  { id: 'p03', ch: 1, diff: 3, kind: 'match', idea: 'A plant needs light and water at the same time',
    spots: { sill: { bright: 1, dim: 0, drops: 0 }, bench: { bright: 1, dim: 0, drops: 2 }, tap: { bright: 0, dim: 1, drops: 2 }, shelf: { bright: 0, dim: 1, drops: 0 } },
    plants: ['cactus', 'tomato', 'fern', 'snake'] },

  // ---------------- Chapter 2: Light (noon, bright glass) ----------------
  { id: 'p04', ch: 2, diff: 3, kind: 'bed', idea: 'A mirror turns the sun a quarter turn',
    grid: ['.....', '.....', '....f', '.....'], pots: { f: { plant: 'sunflower', need: PLANTS.sunflower.need } },
    hours: [L(0)], tray: { mirror: 1 }, ablate: ['mirror'] },
  { id: 'p05', ch: 2, diff: 6, kind: 'bed', idea: 'Light has three strengths: bright, dim through muslin, dark behind a blind',
    grid: ['......', '..#r..', '......', '.n...c', '......'],
    pots: { n: { plant: 'fern', need: { bright: [0, 0], dim: [1, 1] } }, c: { plant: 'cactus', need: { bright: [1, 1] } }, r: { plant: 'rhubarb', need: { bright: [0, 0], dim: [0, 0] } } },
    hours: [[L(1), T(4), T(3)]], tray: { mirror: 2, muslin: 1, blind: 1 }, ablate: ['muslin', 'blind', 'mirror'] },
  { id: 'p06', ch: 2, diff: 6, kind: 'bed', idea: 'The sun walks: morning, noon and evening are three different beams',
    grid: ['......', '......', '.#f...', '......', '.n.#..'],
    pots: { f: { plant: 'sunflower', need: { bright: [2, 3] } }, n: { plant: 'fern', need: { bright: [0, 0], dim: [1, 3] } } },
    hours: [L(1), T(3), Ev(6, 3)], tray: { mirror: 3, muslin: 1 }, ablate: ['muslin'] },

  // ---------------- Chapter 3: Water (rain on the glass) ----------------
  { id: 'p07', ch: 3, diff: 4, kind: 'bed', idea: 'A gutter carries water where you lay it',
    grid: ['.....', '..#..', '..#.a', '.....'], pots: { a: { plant: 'bean', need: { drops: [2, 2] } } },
    barrels: [{ c: -1, r: 1, dir: 1, units: 2 }], tray: { straight: 4, elbow: 3 }, ablate: ['elbow'] },
  { id: 'p08', ch: 3, diff: 6, kind: 'bed', idea: 'A tee shares the water equally',
    grid: ['.....', '.....', '.a.b.', '.....', '..c..'],
    pots: { a: { plant: 'tomato', need: { drops: [2, 2] } }, b: { plant: 'bean', need: { drops: [1, 1] } }, c: { plant: 'fern', need: { drops: [1, 1] } } },
    barrels: [{ c: -1, r: 0, dir: 1, units: 4 }], tray: { straight: 4, elbow: 3, tee: 2 }, ablate: ['tee'] },
  { id: 'p09', ch: 3, diff: 7, kind: 'bed', idea: 'Sun and rain together: one cell holds one piece',
    grid: ['......', '.#....', '..a...', '......', '.b.#..'],
    pots: { a: { plant: 'sunflower', need: { bright: [1, 1], dim: [0, 0], drops: [2, 2] } }, b: { plant: 'fern', need: { bright: [0, 0], dim: [1, 1], drops: [2, 2] } } },
    hours: [[L(2), T(4)]], barrels: [{ c: -1, r: 4, dir: 1, units: 4 }],
    tray: { mirror: 2, muslin: 1, straight: 3, elbow: 3, tee: 1 }, joint: true },

  // ---------------- Chapter 4: Bees and blossoms (golden afternoon, then dusk) ----------------
  { id: 'p10', ch: 4, diff: 4, kind: 'tongues', idea: 'Measure: a tongue must be as long as the tube is deep',
    visitors: ['hoverfly', 'bee', 'butterfly', 'moth'], flowers: ['daisy', 'lavender', 'phlox', 'honeysuckle'] },
  { id: 'p11', ch: 4, diff: 5, kind: 'meadow', idea: 'A visitor carries pollen only between flowers of the same kind',
    grid: ['.fdD.', '..D.f', '.D..b', '.b..f'].map((r) => r), offered: ['bee'],
    // cells: d daisy, D daisy that wants seed, f lavender, b phlox
    legend: { d: ['daisy', false], D: ['daisy', true], f: ['lavender', false], F: ['lavender', true], b: ['phlox', false], B: ['phlox', true] } },
  { id: 'p12', ch: 4, diff: 8, kind: 'bloom', idea: 'Day flowers open only where the sun touches them',
    grid: ['....#.', '......', 'A#.B.C', '..D...', '.EF..G'],
    flowers: { A: { species: 'daisy', seed: true }, B: { species: 'lavender', seed: true }, C: { species: 'daisy', seed: true }, D: { species: 'daisy', seed: false }, E: { species: 'lavender', seed: true }, F: { species: 'phlox', seed: false }, G: { species: 'phlox', seed: false } },
    hours: [[L(4), T(0)]], tray: { mirror: 3, blind: 1 }, offered: ['bee', 'butterfly'], ablate: ['mirror'] },

  // ---------------- Chapter 5: Seeds again (moonlight, then dawn) ----------------
  { id: 'p13', ch: 5, diff: 6, kind: 'seeds', idea: 'Every seed has its own way to travel',
    garden: ['...#..T', '.......', '.>>>>T.', '...#...', 'T.....T'],
    parents: { dandelion: { kind: 'wind', at: [4, 0] }, iris: { kind: 'water', at: [0, 2] }, burdock: { kind: 'burr', at: [3, 4], gate: [[0, 4], [6, 4]] }, sweetpea: { kind: 'pop', at: [4, 4] }, maple: { kind: 'wind', at: [3, 1] } } },
  { id: 'p14', ch: 5, diff: 9, kind: 'fairtest', idea: 'A fair test changes one thing only',
    factors: { light: ['shade', 'sun'], water: ['a little', 'a lot'], soil: ['poor', 'rich'] }, sick: { light: 'shade', water: 'a lot', soil: 'poor' }, pots: 4 },
  { id: 'p15', ch: 5, diff: 10, kind: 'plan', idea: 'Plants make shade, share bees and share water',
    bed: ['..##.', '...w.', '..#..', '....w'],
    plants: ['sunflower', 'hollyhock', 'tomato', 'bean', 'foxglove', 'lavender', 'fern', 'cactus'] },
];
