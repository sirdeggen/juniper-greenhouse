/**
 * Juniper's Greenhouse. She plants a seed, waters it, and sells the grown
 * plant to a neighbor. A higher price means a gentle "hmm" and a longer look.
 * Plants never die, coins never go backwards except when she chooses to spend
 * them, and nobody leaves angry.
 */

export const PLANTS = ['sunflower', 'tomato', 'fern', 'cactus'];
export const PRICES = [1, 2, 3, 4, 5];
export const GROWN = 4;
export const JAR_MAX = 49;
export const TAP_SLOP = 24;
export const MAX_POTS = 6;

export const VISITORS = ['audrey', 'mommy', 'daddy', 'mia', 'olivia', 'bella', 'hugh', 'luke', 'tristan'];

export const UPGRADES = [
  { id: 'pots', cost: 4 },
  { id: 'shelves', cost: 6 },
  { id: 'helper', cost: 8 },
  { id: 'window', cost: 10 },
  { id: 'wagon', cost: 12 },
];

export const MOODS = ['happy', 'glad', 'hmm'];

export function canLose() {
  return false;
}

export function patience() {
  return 'waiting';
}

export function freshUpgrades() {
  return { pots: false, shelves: false, helper: false, window: false, wagon: false };
}

export function emptySold() {
  return { sunflower: 0, tomato: 0, fern: 0, cactus: 0 };
}

export function freshPot() {
  return { plant: null, stage: 0, watered: false, ticks: 0 };
}

export function freshPots() {
  return Array.from({ length: MAX_POTS }, () => freshPot());
}

export function freshProgress() {
  return {
    coins: 0,
    price: 2,
    upgrades: freshUpgrades(),
    days: 0,
    sold: emptySold(),
    spent: 0,
  };
}

export function freshToday(progress) {
  return {
    ...emptySold(),
    earned: 0,
    spentStart: progress?.spent || 0,
  };
}

export function freshShop() {
  return {
    open: false,
    seed: 1,
    wait: 0,
    browse: 0,
    customer: null,
    pots: freshPots(),
    counter: null,
    due: 0,
    tender: 0,
    taken: 0,
    changeGiven: 0,
    today: freshToday(),
  };
}

export function clampPrice(price) {
  const next = Number(price);
  return PRICES.includes(next) ? next : 2;
}

export function potCount(progress) {
  let count = 2;
  if (progress?.upgrades?.pots) count += 2;
  if (progress?.upgrades?.shelves) count += 2;
  return count;
}

/** A bigger window shortens each stage. The plant still waits to be watered. */
export function ticksNeeded(progress) {
  return progress?.upgrades?.window ? 1 : 2;
}

/**
 * How long a neighbor looks before they are ready.
 * A higher price looks longer. The wagon shortens it by one beat, never to zero.
 */
export function browseBeats(progress, price = progress?.price) {
  let beats = clampPrice(price);
  if (progress?.upgrades?.wagon) beats = Math.max(1, beats - 1);
  return beats;
}

/** One quiet beat, then someone walks up. The price changes the looking, not the door. */
export function arrivalGap() {
  return 1;
}

export function moodFor(price) {
  const next = clampPrice(price);
  if (next >= 4) return 'hmm';
  if (next === 3) return 'glad';
  return 'happy';
}

/** Little people on the price card. Fewer at a higher price, and never nobody. */
export function neighborMarks(price) {
  const next = clampPrice(price);
  if (next <= 1) return 4;
  if (next <= 3) return 3;
  return 2;
}

/**
 * Coins in the neighbor's hand.
 * One, two, and three are exact. Four is paid from a handful of five,
 * so one coin is change for an older child. Five is exact.
 */
export function tenderFor(price) {
  const next = clampPrice(price);
  if (next === 4) return 5;
  return next;
}

export function changeFor(price) {
  const next = clampPrice(price);
  return Math.max(0, tenderFor(next) - next);
}

export function quote(progress, price = progress?.price) {
  const next = clampPrice(price);
  return {
    price: next,
    tender: tenderFor(next),
    change: changeFor(next),
    mood: moodFor(next),
    browse: browseBeats(progress, next),
    marks: neighborMarks(next),
  };
}

export function addCoins(coins, amount) {
  const have = Math.max(0, Math.floor(Number(coins) || 0));
  const room = Math.max(0, JAR_MAX - have);
  const ask = Math.max(0, Math.floor(Number(amount) || 0));
  const stored = Math.min(room, ask);
  const next = have + stored;
  return { coins: next, stored, full: next >= JAR_MAX };
}

export function setPrice(progress, price) {
  const next = Number(price);
  if (!PRICES.includes(next)) return progress;
  return { ...progress, price: next };
}

export function customerAt(progress, seed) {
  const n = Math.abs(Math.floor(Number(seed) || 0));
  const plant = PLANTS[n % PLANTS.length];
  const id = VISITORS[n % VISITORS.length];
  const price = clampPrice(progress?.price);
  return {
    id,
    plant,
    price,
    mood: moodFor(price),
    ready: false,
  };
}

export function firstEmpty(shop, progress) {
  const limit = potCount(progress);
  for (let i = 0; i < limit; i += 1) {
    if (!shop?.pots?.[i]?.plant) return i;
  }
  return -1;
}

export function firstThirsty(shop, progress) {
  const limit = potCount(progress);
  for (let i = 0; i < limit; i += 1) {
    const pot = shop?.pots?.[i];
    if (pot?.plant && pot.stage < GROWN && !pot.watered) return i;
  }
  return -1;
}

/**
 * If every open pot is full of something else, the neighbor quietly picks
 * a plant that is already here. They stay. Nothing is thrown away.
 */
export function softenWish(shop, progress) {
  if (!shop?.customer || shop.counter) return shop;
  const limit = potCount(progress);
  const pots = (shop.pots || []).slice(0, limit);
  const want = shop.customer.plant;
  if (pots.some((pot) => pot.plant === want)) return shop;
  if (pots.some((pot) => !pot.plant)) return shop;
  const growing = pots.find((pot) => pot.plant);
  if (!growing) return shop;
  return {
    ...shop,
    customer: { ...shop.customer, plant: growing.plant },
  };
}

export function plantSeed(shop, progress, potIndex, plant) {
  if (!PLANTS.includes(plant) || !shop?.pots) return { shop, result: 'hint', hint: 'plant' };
  if (shop.counter) return { shop, result: 'hint', hint: 'count' };
  const limit = potCount(progress);
  if (!Number.isInteger(potIndex) || potIndex < 0 || potIndex >= limit) {
    return { shop, result: 'hint', hint: 'plant' };
  }
  if (shop.pots[potIndex]?.plant) return { shop, result: 'hint', hint: 'plant' };
  const pots = shop.pots.map((pot, index) => (
    index === potIndex ? { plant, stage: 1, watered: false, ticks: 0 } : pot
  ));
  return { shop: softenWish({ ...shop, pots }, progress), result: 'planted' };
}

export function waterPot(shop, progress, potIndex) {
  if (!shop?.pots) return { shop, result: 'hint', hint: 'water' };
  const limit = potCount(progress);
  if (!Number.isInteger(potIndex) || potIndex < 0 || potIndex >= limit) {
    return { shop, result: 'hint', hint: 'water' };
  }
  const pot = shop.pots[potIndex];
  if (!pot?.plant) return { shop, result: 'hint', hint: 'plant' };
  if (pot.stage >= GROWN) return { shop, result: 'hint', hint: 'sell' };
  if (pot.watered) return { shop, result: 'ok', hint: 'grow' };
  const pots = shop.pots.map((item, index) => (
    index === potIndex ? { ...item, watered: true } : item
  ));
  return { shop: { ...shop, pots }, result: 'watered' };
}

/** Moss waters one dry pot. She never picks a plant or rushes a stage. */
export function helperWater(shop, progress) {
  if (!progress?.upgrades?.helper) return { shop, result: 'waiting', pot: -1 };
  const pot = firstThirsty(shop, progress);
  if (pot < 0) return { shop, result: 'waiting', pot: -1 };
  const watered = waterPot(shop, progress, pot);
  return { shop: watered.shop, result: watered.result === 'watered' ? 'watered' : 'waiting', pot };
}

/**
 * Watered pots take a step. A dry pot waits. A grown plant stays grown.
 * Nothing wilts and nothing is removed.
 */
export function growTick(shop, progress) {
  if (!shop?.pots) return { shop, grew: false };
  const need = ticksNeeded(progress);
  const limit = potCount(progress);
  let grew = false;
  const pots = shop.pots.map((pot, index) => {
    if (index >= limit || !pot?.plant || pot.stage >= GROWN || !pot.watered) return pot;
    const ticks = (pot.ticks || 0) + 1;
    if (ticks < need) return { ...pot, ticks };
    grew = true;
    const stage = Math.min(GROWN, pot.stage + 1);
    return {
      plant: pot.plant,
      stage,
      watered: false,
      ticks: 0,
    };
  });
  return { shop: { ...shop, pots }, grew };
}

export function arrive(progress, shop) {
  const seed = Number.isInteger(shop?.seed) ? shop.seed : 1;
  return {
    ...shop,
    open: true,
    customer: customerAt(progress, seed),
    browse: 0,
    counter: null,
    due: 0,
    tender: 0,
    taken: 0,
    changeGiven: 0,
    wait: 0,
    seed: seed + 1,
  };
}

export function openDay(progress, seed) {
  const shop = freshShop();
  shop.open = true;
  shop.seed = Number.isInteger(seed) ? seed : ((progress?.days || 0) * 3 + 1) % 97;
  shop.today = freshToday(progress);
  return arrive(progress, shop);
}

/** A neighbor looks, then they are ready. They never walk away. */
export function restTick(progress, shop) {
  if (!shop?.open || shop.counter) return shop;
  const softened = softenWish(shop, progress);
  if (!softened.customer) {
    const wait = (softened.wait || 0) + 1;
    if (wait < arrivalGap(progress)) return { ...softened, wait };
    return arrive(progress, softened);
  }
  if (softened.customer.ready) return softened;
  const browse = (softened.browse || 0) + 1;
  const need = browseBeats(progress, softened.customer.price);
  if (browse < need) return { ...softened, browse };
  return {
    ...softened,
    browse,
    customer: { ...softened.customer, ready: true },
  };
}

export function offerPlant(shop, progress, potIndex) {
  if (!shop?.customer) return { shop, result: 'hint', hint: 'quiet' };
  if (shop.counter) return { shop, result: 'hint', hint: 'count' };
  if (!shop.customer.ready) return { shop, result: 'hint', hint: 'browse' };
  const limit = potCount(progress);
  if (!Number.isInteger(potIndex) || potIndex < 0 || potIndex >= limit) {
    return { shop, result: 'hint', hint: 'sell' };
  }
  const pot = shop.pots?.[potIndex];
  if (!pot?.plant) return { shop, result: 'hint', hint: 'plant' };
  if (pot.stage < GROWN) return { shop, result: 'hint', hint: pot.watered ? 'grow' : 'water' };
  if (pot.plant !== shop.customer.plant) return { shop, result: 'hint', hint: 'other' };
  const pots = shop.pots.map((item, index) => (index === potIndex ? freshPot() : item));
  const price = clampPrice(shop.customer.price);
  return {
    shop: {
      ...shop,
      pots,
      counter: pot.plant,
      due: price,
      tender: tenderFor(price),
      taken: 0,
      changeGiven: 0,
    },
    result: 'sold',
  };
}

function withToday(shop, earnedAdd, plant) {
  const today = { ...freshToday(), ...shop.today };
  today.earned = (shop.today?.earned || 0) + earnedAdd;
  if (plant) today[plant] = (shop.today?.[plant] || 0) + 1;
  return today;
}

export function clearCounter(shop) {
  return {
    ...shop,
    customer: null,
    counter: null,
    due: 0,
    tender: 0,
    taken: 0,
    changeGiven: 0,
    browse: 0,
    wait: 0,
  };
}

/** One picture coin into the jar. The plant's count waits for the last coin of the price. */
export function collectCoin(progress, shop) {
  const held = { progress, shop, result: 'waiting', done: false };
  if (!shop?.counter || shop.due <= 0 || shop.taken >= shop.due) return held;
  const taken = shop.taken + 1;
  const added = addCoins(progress.coins, 1);
  const plant = taken === shop.due ? shop.counter : null;
  const sold = plant
    ? { ...emptySold(), ...progress.sold, [plant]: (progress.sold?.[plant] || 0) + 1 }
    : progress.sold;
  const nextProgress = { ...progress, coins: added.coins, sold };
  const nextShop = {
    ...shop,
    taken,
    today: withToday(shop, added.stored, plant),
  };
  if (taken < shop.due) {
    return { progress: nextProgress, shop: nextShop, result: 'ok', done: false };
  }
  if (changeFor(shop.due) > (shop.changeGiven || 0)) {
    return { progress: nextProgress, shop: nextShop, result: 'change', done: false };
  }
  return { progress: nextProgress, shop: clearCounter(nextShop), result: 'paid', done: true };
}

/** A leftover coin goes back to the neighbor. It does not go into the jar. */
export function giveChange(progress, shop) {
  const held = { progress, shop, result: 'waiting', done: false };
  if (!shop?.counter || shop.taken < shop.due) return held;
  const need = changeFor(shop.due);
  if ((shop.changeGiven || 0) >= need) return held;
  const changeGiven = (shop.changeGiven || 0) + 1;
  const nextShop = { ...shop, changeGiven };
  if (changeGiven < need) return { progress, shop: nextShop, result: 'ok', done: false };
  return { progress, shop: clearCounter(nextShop), result: 'paid', done: true };
}

export function buyUpgrade(progress, id) {
  const item = UPGRADES.find((upgrade) => upgrade.id === id);
  if (!item || !progress?.upgrades) return { progress, result: 'waiting' };
  if (progress.upgrades[id]) return { progress, result: 'owned' };
  if ((progress.coins || 0) < item.cost) return { progress, result: 'waiting' };
  return {
    progress: {
      ...progress,
      coins: progress.coins - item.cost,
      spent: (progress.spent || 0) + item.cost,
      upgrades: { ...progress.upgrades, [id]: true },
    },
    result: 'bought',
  };
}

export function hintFor(shop, progress) {
  if (!shop?.open) return 'price';
  if (shop.counter) {
    if ((shop.taken || 0) < (shop.due || 0)) return 'count';
    if ((shop.changeGiven || 0) < changeFor(shop.due)) return 'change';
    return 'count';
  }
  if (!shop.customer) return 'plant';
  if (!shop.customer.ready) return 'browse';
  const limit = potCount(progress);
  const pots = (shop.pots || []).slice(0, limit);
  const want = shop.customer.plant;
  if (pots.some((pot) => pot.plant === want && pot.stage >= GROWN)) return 'sell';
  const growing = pots.find((pot) => pot.plant === want);
  if (growing) return growing.watered ? 'grow' : 'water';
  if (pots.some((pot) => !pot.plant)) return 'plant';
  return 'wait';
}

export function stepOf(shop, progress) {
  if (!shop?.open) return 'closed';
  return hintFor(shop, progress);
}

/** A drag onto the right spot counts, a small tap counts, a cancelled finger does not. */
export function gestureAction({ moved = 0, over = false, cancelled = false } = {}) {
  if (cancelled) return 'none';
  if (over || moved < TAP_SLOP) return 'use';
  return 'none';
}
