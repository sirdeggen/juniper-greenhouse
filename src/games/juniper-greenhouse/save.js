import {
  GROWN,
  JAR_MAX,
  PLANTS,
  PRICES,
  UPGRADES,
  VISITORS,
  clampPrice,
  emptySold,
  freshPot,
  freshPots,
  freshProgress,
  freshToday,
  freshUpgrades,
  moodFor,
} from './logic.js';

export const SAVE_KEY = 'sparkle-juniper-greenhouse';

const VISITOR_IDS = new Set(VISITORS);
const PLANT_IDS = new Set(PLANTS);
const MOOD_IDS = new Set(['happy', 'glad', 'hmm']);

function whole(value, fallback = 0, max = JAR_MAX) {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(0, Math.floor(value)));
}

function plain(value) {
  return value && typeof value === 'object' && !Array.isArray(value) ? value : null;
}

function cleanSold(raw) {
  const sold = emptySold();
  const data = plain(raw) || {};
  for (const plant of PLANTS) sold[plant] = whole(data[plant], 0, 999);
  return sold;
}

function cleanProgress(raw) {
  const base = freshProgress();
  const data = plain(raw) || {};
  const upgrades = freshUpgrades();
  const stored = plain(data.upgrades) || {};
  for (const item of UPGRADES) upgrades[item.id] = stored[item.id] === true;
  return {
    coins: whole(data.coins, 0, JAR_MAX),
    price: clampPrice(PRICES.includes(Number(data.price)) ? Number(data.price) : base.price),
    upgrades,
    days: whole(data.days, 0, 999),
    sold: cleanSold(data.sold),
    spent: whole(data.spent, 0, 999),
  };
}

function cleanPot(raw) {
  const data = plain(raw);
  if (!data || !PLANT_IDS.has(data.plant)) return freshPot();
  const stage = whole(data.stage, 1, GROWN);
  if (stage < 1) return freshPot();
  return {
    plant: data.plant,
    stage,
    watered: data.watered === true && stage < GROWN,
    ticks: whole(data.ticks, 0, 8),
  };
}

function cleanCustomer(raw) {
  const data = plain(raw);
  if (!data || !VISITOR_IDS.has(data.id) || !PLANT_IDS.has(data.plant)) return null;
  const price = clampPrice(data.price);
  const mood = MOOD_IDS.has(data.mood) ? data.mood : moodFor(price);
  return {
    id: data.id,
    plant: data.plant,
    price,
    mood,
    ready: data.ready === true,
  };
}

function cleanShop(raw, progress) {
  const data = plain(raw);
  if (!data || data.open !== true) return null;
  const pots = freshPots();
  const stored = Array.isArray(data.pots) ? data.pots : [];
  for (let i = 0; i < pots.length; i += 1) pots[i] = cleanPot(stored[i]);
  const customer = cleanCustomer(data.customer);
  const counter = PLANT_IDS.has(data.counter) ? data.counter : null;
  let due = counter && customer ? whole(data.due, customer.price, 5) : 0;
  if (counter && customer && due < 1) due = customer.price;
  const taken = counter ? Math.min(due, whole(data.taken, 0, 5)) : 0;
  const changeGiven = counter ? whole(data.changeGiven, 0, 5) : 0;
  const today = freshToday(progress);
  const todayRaw = plain(data.today) || {};
  for (const plant of PLANTS) today[plant] = whole(todayRaw[plant], 0, 999);
  today.earned = whole(todayRaw.earned, 0, 999);
  today.spentStart = whole(todayRaw.spentStart, progress.spent || 0, 999);
  return {
    open: true,
    seed: whole(data.seed, 1, 9999),
    wait: customer || counter ? 0 : whole(data.wait, 0, 8),
    browse: whole(data.browse, 0, 8),
    customer,
    pots,
    counter,
    due,
    tender: counter ? whole(data.tender, due, 5) : 0,
    taken,
    changeGiven,
    today,
  };
}

export function freshSession() {
  return { progress: freshProgress(), shop: null };
}

/** Junk, partial, and hostile saves become a calm greenhouse. Known coins and pots stay. */
export function parseSave(raw) {
  const fresh = freshSession();
  let data = raw;
  if (typeof raw === 'string') {
    try {
      data = JSON.parse(raw);
    } catch {
      return fresh;
    }
  }
  if (!plain(data)) return fresh;
  const progress = cleanProgress(plain(data.progress) ? data.progress : data);
  const shop = cleanShop(data.shop, progress);
  if (shop?.counter && !shop.customer) {
    shop.counter = null;
    shop.due = 0;
    shop.taken = 0;
    shop.changeGiven = 0;
  }
  return { progress, shop };
}

export function loadSession(store = globalThis.localStorage) {
  try {
    if (!store) return freshSession();
    return parseSave(store.getItem(SAVE_KEY));
  } catch {
    return freshSession();
  }
}

export function saveSession(session, store = globalThis.localStorage) {
  try {
    if (!store) return;
    const clean = parseSave(session);
    store.setItem(SAVE_KEY, JSON.stringify({ v: 1, ...clean }));
  } catch {
    // A private window still leaves the greenhouse playable.
  }
}
