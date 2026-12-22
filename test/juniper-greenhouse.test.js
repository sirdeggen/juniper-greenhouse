import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { CAST, SKIN } from '../src/cast.js';
import { juniperSvg, personSvg } from '../src/games/juniper-greenhouse/art.js';
import { IPAD_VIEWS, MIN_TAP, controlBox } from '../src/games/juniper-greenhouse/layout.js';
import {
  GROWN,
  JAR_MAX,
  UPGRADES,
  addCoins,
  browseBeats,
  buyUpgrade,
  canLose,
  changeFor,
  collectCoin,
  customerAt,
  firstEmpty,
  freshProgress,
  freshShop,
  freshUpgrades,
  gestureAction,
  giveChange,
  growTick,
  helperWater,
  hintFor,
  moodFor,
  neighborMarks,
  offerPlant,
  openDay,
  plantSeed,
  potCount,
  quote,
  restTick,
  setPrice,
  softenWish,
  tenderFor,
  ticksNeeded,
  waterPot,
} from '../src/games/juniper-greenhouse/logic.js';
import { mountGame } from '../src/games/juniper-greenhouse/play.js';
import { games } from '../src/games/registry.js';
import { loadSession, parseSave, saveSession } from '../src/games/juniper-greenhouse/save.js';
import { cue } from '../src/games/juniper-greenhouse/sound.js';
import { markup } from '../src/games/juniper-greenhouse/view.js';

const rootDir = new URL('../src/games/juniper-greenhouse/', import.meta.url);
const gameSource = readFileSync(new URL('./game.js', rootDir), 'utf8');
const playSource = readFileSync(new URL('./play.js', rootDir), 'utf8');
const speechSource = readFileSync(new URL('./speech.js', rootDir), 'utf8');
const soundSource = readFileSync(new URL('./sound.js', rootDir), 'utf8');
const metaSource = readFileSync(new URL('./meta.js', rootDir), 'utf8');
const cssSource = readFileSync(new URL('./game.css', rootDir), 'utf8');

function memory() {
  const data = new Map();
  return {
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => data.set(key, String(value)),
  };
}

function withCoins(amount, extra = {}) {
  return {
    ...freshProgress(),
    ...extra,
    coins: amount,
    upgrades: extra.upgrades || freshUpgrades(),
    sold: extra.sold || freshProgress().sold,
  };
}

function readyShop(progress, plant, potPlant = plant) {
  const shop = openDay(progress, 0);
  shop.customer = { ...shop.customer, plant, price: progress.price, mood: moodFor(progress.price), ready: true };
  shop.pots[0] = { plant: potPlant, stage: GROWN, watered: false, ticks: 0 };
  return shop;
}

test('the hub lists Plants once, after Bridge Builder', () => {
  const hits = games.filter((game) => game.id === 'juniper-greenhouse');
  assert.equal(hits.length, 1);
  assert.equal(hits[0].name, 'Plants');
  assert.equal(hits[0].tone, 'sage');
  assert.match(String(hits[0].load), /juniper-greenhouse\/game\.js/);
  assert.match(metaSource, /viewBox="0 0 160 150"/);
  assert.match(metaSource, /#5E4632/);
  assert.match(metaSource, /#9DB08F/);
  assert.match(metaSource, /#93AAB7/);
  assert.match(metaSource, /#E6D5B8/);
  assert.match(metaSource, /#D4A857/);
  assert.match(metaSource, /#C9A77C/);
  assert.doesNotMatch(metaSource, /sparkle|glitter|confetti|princess|unicorn|pink/i);
  assert.match(gameSource, /import\.meta\.env\.DEV/);
  assert.match(gameSource, /greenhouse/);
  assert.match(gameSource, /plants/);
  assert.match(playSource, /unlockFromGesture/);
  assert.match(playSource, /bindPress/);
  assert.match(playSource, /pointerId/);
  assert.match(playSource, /pointercancel/);
  assert.match(playSource, /onHome/);
  assert.doesNotMatch(playSource, /streak|perfect|combo|game over|confetti|hurry/i);
  assert.match(speechSource, /createVoice/);
  assert.match(speechSource, /from '\.\.\/\.\.\/sound\.js'/);
  assert.match(speechSource, /juniper-greenhouse/);
  assert.match(soundSource, /withMix/);
  assert.match(soundSource, /soil/);
  assert.match(soundSource, /water/);
  assert.match(soundSource, /coin/);
  assert.match(soundSource, /bell/);
  assert.match(cssSource, /min-width:\s*84px/);
  assert.match(cssSource, /min-height:\s*84px/);
  assert.match(cssSource, /safe-area-inset/);
  assert.match(cssSource, /touch-action:\s*none/);
  assert.match(cssSource, /overscroll-behavior:\s*none/);
  assert.doesNotMatch(cssSource, /pink|#ffd4ec|sparkle|confetti/i);
  assert.match(juniperSvg(), new RegExp(SKIN));
  assert.match(personSvg('mommy'), new RegExp(CAST.mommy.hair));
  assert.match(personSvg('daddy'), new RegExp(CAST.daddy.hair));
});

test('a higher price is a longer look and a gentle hmm, never a closed door', () => {
  assert.equal(canLose(), false);
  const fair = freshProgress();
  for (const price of [1, 2, 3, 4, 5]) {
    const next = setPrice(fair, price);
    assert.equal(next.price, price);
    const card = quote(next);
    assert.equal(card.price, price);
    assert.equal(card.tender, tenderFor(price));
    assert.equal(card.change, changeFor(price));
    assert.ok(card.browse >= 1 && card.browse <= 5);
    assert.ok(card.marks >= 2 && card.marks <= 4);
    assert.ok(['happy', 'glad', 'hmm'].includes(card.mood));
  }
  assert.equal(setPrice(fair, 9).price, 2);
  assert.equal(setPrice(fair, 'free').price, 2);
  assert.ok(browseBeats(setPrice(fair, 1)) < browseBeats(setPrice(fair, 5)));
  assert.equal(moodFor(1), 'happy');
  assert.equal(moodFor(3), 'glad');
  assert.equal(moodFor(4), 'hmm');
  assert.equal(moodFor(5), 'hmm');
  assert.equal(neighborMarks(1), 4);
  assert.equal(neighborMarks(5), 2);
  const wagon = { ...setPrice(fair, 5), upgrades: { ...freshUpgrades(), wagon: true } };
  assert.equal(browseBeats(wagon), 4);
  assert.equal(browseBeats({ ...setPrice(fair, 1), upgrades: { ...freshUpgrades(), wagon: true } }), 1);
  const shop = openDay(setPrice(fair, 2), 1);
  const priced = setPrice({ ...fair, price: shop.customer.price }, 5);
  assert.equal(shop.customer.price, 2);
  assert.equal(priced.price, 5);
  let looking = shop;
  for (let i = 0; i < 12; i += 1) looking = restTick(priced, looking);
  assert.equal(looking.customer.id, shop.customer.id);
  assert.equal(looking.customer.plant, shop.customer.plant);
  assert.equal(looking.customer.ready, true);
});

test('coin math stays under fifty, and four coins leave one coin of change', () => {
  assert.equal(tenderFor(1), 1);
  assert.equal(changeFor(1), 0);
  assert.equal(tenderFor(3), 3);
  assert.equal(changeFor(3), 0);
  assert.equal(tenderFor(4), 5);
  assert.equal(changeFor(4), 1);
  assert.equal(tenderFor(5), 5);
  assert.equal(changeFor(5), 0);
  assert.ok(UPGRADES.every((item) => item.cost < 50 && item.cost > 0));
  assert.equal(UPGRADES.reduce((sum, item) => sum + item.cost, 0), 40);

  const progress = setPrice(freshProgress(), 4);
  let shop = readyShop(progress, 'tomato');
  const sold = offerPlant(shop, progress, 0);
  assert.equal(sold.result, 'sold');
  shop = sold.shop;
  assert.equal(shop.due, 4);
  assert.equal(shop.tender, 5);
  assert.equal(shop.pots[0].plant, null);
  let state = { progress, shop };
  for (let i = 0; i < 4; i += 1) {
    const out = collectCoin(state.progress, state.shop);
    assert.notEqual(out.result, 'waiting');
    state = out;
  }
  assert.equal(state.progress.coins, 4);
  assert.equal(state.shop.taken, 4);
  assert.equal(state.result, 'change');
  assert.equal(state.progress.sold.tomato, 1);
  const back = giveChange(state.progress, state.shop);
  assert.equal(back.result, 'paid');
  assert.equal(back.progress.coins, 4);
  assert.equal(back.shop.counter, null);
  assert.equal(back.shop.customer, null);

  let jar = withCoins(48);
  let paying = readyShop(setPrice(jar, 5), 'fern');
  paying = offerPlant(paying, jar, 0).shop;
  for (let i = 0; i < 5; i += 1) {
    const out = collectCoin(jar, paying);
    jar = out.progress;
    paying = out.shop;
  }
  assert.equal(jar.coins, JAR_MAX);
  assert.ok(jar.coins < 50);
  assert.equal(paying.counter, null);
  const capped = addCoins(JAR_MAX, 3);
  assert.equal(capped.coins, JAR_MAX);
  assert.equal(capped.stored, 0);
  assert.equal(capped.full, true);
});

test('upgrades spend coins, add pots, a helper, a window, and a wagon', () => {
  let progress = withCoins(40);
  assert.equal(potCount(progress), 2);
  assert.equal(ticksNeeded(progress), 2);
  for (const item of UPGRADES) {
    const broke = buyUpgrade({ ...progress, coins: item.cost - 1 }, item.id);
    assert.equal(broke.result, 'waiting');
    assert.equal(broke.progress.coins, item.cost - 1);
    const bought = buyUpgrade(progress, item.id);
    assert.equal(bought.result, 'bought');
    assert.equal(bought.progress.coins, progress.coins - item.cost);
    progress = bought.progress;
    const again = buyUpgrade(progress, item.id);
    assert.equal(again.result, 'owned');
    assert.equal(again.progress.coins, progress.coins);
  }
  assert.equal(progress.coins, 0);
  assert.equal(progress.spent, 40);
  assert.equal(potCount(progress), 6);
  assert.equal(ticksNeeded(progress), 1);
  assert.equal(buyUpgrade(progress, 'fountain').result, 'waiting');
  const planted = plantSeed(openDay(freshProgress(), 2), freshProgress(), 2, 'cactus');
  assert.equal(planted.result, 'hint');
  const room = plantSeed(openDay(progress, 2), progress, 5, 'cactus');
  assert.equal(room.result, 'planted');
  assert.equal(room.shop.pots[5].plant, 'cactus');
});

test('a plant grows only after water, and it never dies', () => {
  const progress = freshProgress();
  let shop = openDay(progress, 3);
  shop = plantSeed(shop, progress, 0, 'sunflower').shop;
  assert.equal(shop.pots[0].stage, 1);
  let dry = shop;
  for (let i = 0; i < 12; i += 1) dry = growTick(dry, progress).shop;
  assert.equal(dry.pots[0].plant, 'sunflower');
  assert.equal(dry.pots[0].stage, 1);
  assert.equal(dry.pots[0].watered, false);

  let growing = shop;
  for (let stage = 1; stage < GROWN; stage += 1) {
    const watered = waterPot(growing, progress, 0);
    assert.equal(watered.result, 'watered');
    growing = watered.shop;
    const half = growTick(growing, progress);
    assert.equal(half.grew, false);
    assert.equal(half.shop.pots[0].stage, stage);
    const step = growTick(half.shop, progress);
    assert.equal(step.grew, true);
    assert.equal(step.shop.pots[0].stage, stage + 1);
    growing = step.shop;
  }
  assert.equal(growing.pots[0].stage, GROWN);
  let stayed = growing;
  for (let i = 0; i < 6; i += 1) stayed = growTick(stayed, progress).shop;
  assert.equal(stayed.pots[0].plant, 'sunflower');
  assert.equal(stayed.pots[0].stage, GROWN);

  const wide = { ...progress, upgrades: { ...freshUpgrades(), window: true } };
  let fast = plantSeed(openDay(wide, 1), wide, 0, 'fern').shop;
  fast = waterPot(fast, wide, 0).shop;
  const once = growTick(fast, wide);
  assert.equal(once.grew, true);
  assert.equal(once.shop.pots[0].stage, 2);

  const helped = { ...progress, upgrades: { ...freshUpgrades(), helper: true } };
  let pots = plantSeed(openDay(helped, 2), helped, 0, 'cactus').shop;
  pots = plantSeed(pots, helped, 1, 'tomato').shop;
  const first = helperWater(pots, helped);
  assert.equal(first.result, 'watered');
  assert.equal(first.pot, 0);
  assert.equal(first.shop.pots[0].watered, true);
  assert.equal(first.shop.pots[1].watered, false);
  assert.equal(helperWater(first.shop, progress).result, 'waiting');
  const second = helperWater(first.shop, helped);
  assert.equal(second.pot, 1);
  assert.equal(second.shop.pots[0].stage, 1);
});

test('the wrong plant stays put, a full bench changes the wish, and a sale can finish', () => {
  const progress = setPrice(freshProgress(), 2);
  let shop = openDay(progress, 0);
  assert.equal(shop.customer.plant, 'sunflower');
  shop.customer = { ...shop.customer, plant: 'cactus', ready: true };
  shop = plantSeed(shop, progress, 0, 'sunflower').shop;
  const early = offerPlant(shop, progress, 0);
  assert.equal(early.result, 'hint');
  assert.equal(early.hint, 'water');
  assert.equal(early.shop.pots[0].plant, 'sunflower');
  shop = waterPot(shop, progress, 0).shop;
  for (let i = 0; i < 3; i += 1) {
    shop = waterPot(shop, progress, 0).shop;
    shop = growTick(shop, progress).shop;
    shop = growTick(shop, progress).shop;
  }
  assert.equal(shop.pots[0].stage, GROWN);
  const wrong = offerPlant(shop, progress, 0);
  assert.equal(wrong.hint, 'other');
  assert.equal(wrong.shop.pots[0].plant, 'sunflower');

  shop.customer = { ...shop.customer, ready: false };
  assert.equal(offerPlant(shop, progress, 0).hint, 'browse');
  shop.customer = { ...shop.customer, ready: true, plant: 'sunflower' };
  const sold = offerPlant(shop, progress, 0);
  assert.equal(sold.result, 'sold');
  let state = { progress, shop: sold.shop };
  assert.equal(state.shop.due, 2);
  for (let i = 0; i < 2; i += 1) {
    const out = collectCoin(state.progress, state.shop);
    state = { progress: out.progress, shop: out.shop, result: out.result };
  }
  assert.equal(state.result, 'paid');
  assert.equal(state.progress.coins, 2);
  assert.equal(state.progress.sold.sunflower, 1);
  assert.equal(state.shop.order, undefined);

  let crowded = openDay(freshProgress(), 8);
  crowded.customer = { ...crowded.customer, plant: 'cactus' };
  crowded = plantSeed(crowded, freshProgress(), 0, 'sunflower').shop;
  crowded = plantSeed(crowded, freshProgress(), 1, 'tomato').shop;
  assert.equal(crowded.customer.plant, 'sunflower');
  assert.equal(firstEmpty(crowded, freshProgress()), -1);
  const same = softenWish(crowded, freshProgress());
  assert.equal(same.customer.plant, 'sunflower');
  assert.equal(hintFor(state.shop, state.progress), 'plant');
});

test('a drag onto the pot counts, a cancelled finger does not, and taps stay large', () => {
  assert.equal(gestureAction({ cancelled: true, over: true, moved: 0 }), 'none');
  assert.equal(gestureAction({ moved: 8 }), 'use');
  assert.equal(gestureAction({ moved: 80, over: true }), 'use');
  assert.equal(gestureAction({ moved: 80, over: false }), 'none');
  for (const [width, height, insets] of IPAD_VIEWS) {
    const box = controlBox(width, height, insets);
    assert.ok(box.coin >= MIN_TAP, `coin ${width}x${height} ${box.coin}`);
    assert.ok(box.price >= MIN_TAP, `price ${width}x${height} ${box.price}`);
    assert.ok(box.step >= MIN_TAP, `step ${width}x${height} ${box.step}`);
    assert.ok(box.play >= MIN_TAP, `play ${width}x${height} ${box.play}`);
    assert.ok(box.bar >= MIN_TAP);
  }
});

test('soil, water, a coin, and the bell go through the shared mixer', () => {
  assert.equal(cue(null, 'soil'), false);
  assert.equal(cue({}, 'soil'), false);
  const audio = {
    tones: [],
    plays: [],
    tone(opts) { this.tones.push(opts); },
    play(fn) { this.plays.push(fn); },
  };
  assert.equal(cue(audio, 'soil', { now: 0 }), true);
  assert.equal(cue(audio, 'soil', { now: 20 }), false);
  assert.equal(cue(audio, 'water', { now: 200 }), true);
  assert.equal(cue(audio, 'coin', { now: 400, index: 2 }), true);
  assert.equal(cue(audio, 'bell', { now: 600 }), true);
  assert.equal(cue(audio, 'fanfare', { now: 800 }), false);
  assert.ok(audio.tones.length >= 4);
  assert.ok(audio.plays.length >= 2);
  assert.ok(audio.tones.every((note) => note.gain <= 0.05));
});

test('a customer is a picture, the gate names the voice, and junk saves stay calm', () => {
  const progress = freshProgress();
  const shop = freshShop();
  const gate = markup({ view: 'gate', progress, shop, line: '' });
  assert.match(gate, /data-game="juniper-greenhouse"/);
  assert.match(gate, /aria-label="Home"/);
  assert.match(gate, /Supertonic 3/);
  assert.doesNotMatch(gate, /pink|sparkle|princess|unicorn/i);

  const day = openDay(setPrice(progress, 2), 4);
  day.customer = { ...day.customer, ready: true };
  day.pots[0] = { plant: day.customer.plant, stage: GROWN, watered: false, ticks: 0 };
  const stall = markup({ view: 'shop', progress, shop: day, line: 'Bring the plant to the counter.' });
  assert.match(stall, /jg-counter/);
  assert.match(stall, /jg-bubble/);
  assert.match(stall, /data-step="sell"/);
  const ids = [];
  for (let seed = 0; seed < 18; seed += 1) ids.push(customerAt(progress, seed).id);
  for (const id of new Set(ids)) assert.ok(CAST[id], id);

  const store = memory();
  saveSession({ progress: withCoins(6, { upgrades: { ...freshUpgrades(), helper: true } }), shop: day }, store);
  const loaded = loadSession(store);
  assert.equal(loaded.progress.coins, 6);
  assert.equal(loaded.progress.upgrades.helper, true);
  assert.equal(loaded.shop.pots[0].plant, day.customer.plant);
  assert.equal(loaded.shop.pots[0].stage, GROWN);

  assert.equal(parseSave('not json').progress.coins, 0);
  assert.equal(parseSave(null).shop, null);
  const hostile = parseSave({ coins: -8, price: 40, upgrades: { pots: 'yes', window: true }, sold: { cactus: 3 } });
  assert.equal(hostile.progress.coins, 0);
  assert.equal(hostile.progress.price, 2);
  assert.equal(hostile.progress.upgrades.pots, false);
  assert.equal(hostile.progress.upgrades.window, true);
  assert.equal(hostile.progress.sold.cactus, 3);
  const huge = parseSave({ coins: 80 });
  assert.equal(huge.progress.coins, JAR_MAX);
});

test('the sell counter and the shop open without a real browser', () => {
  const speech = { prepare() {}, speak() {}, cancel() {}, destroy() {} };
  const audio = { calls: [], unlockFromGesture() { this.calls.push('unlock'); }, tone() {}, ready() {} };
  const root = {
    html: '',
    set innerHTML(value) { this.html = String(value); },
    get innerHTML() { return this.html; },
    querySelector() { return null; },
    querySelectorAll() { return []; },
    appendChild() {},
    replaceChildren() { this.html = ''; },
  };
  const game = mountGame(root, { audio, onHome() {}, dev: 'sell', speech });
  assert.match(root.html, /data-game="juniper-greenhouse"/);
  assert.match(root.html, /Mommy/);
  assert.match(root.html, /Sunflower/);
  assert.match(root.html, /jg-counter/);
  assert.match(root.html, /data-hint="sell"/);
  game.destroy();
  assert.equal(root.html, '');

  const paying = {
    html: '',
    set innerHTML(value) { this.html = String(value); },
    get innerHTML() { return this.html; },
    querySelector() { return null; },
    querySelectorAll() { return []; },
    appendChild() {},
    replaceChildren() { this.html = ''; },
  };
  const pay = mountGame(paying, { audio, onHome() {}, dev: 'pay', speech });
  assert.equal((paying.html.match(/data-act="coin"/g) || []).length, 4);
  assert.match(paying.html, /jg-aside/);
  assert.match(paying.html, /Daddy/);
  pay.destroy();
});
