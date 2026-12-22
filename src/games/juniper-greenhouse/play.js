import { hits } from '../../kit/touch.js';
import { bindPress, hushPointers } from '../../press.js';
import { canSvg, coinSvg, packetSvg, plantSvg } from './art.js';
import { LINES, PRICE_LINE, UPGRADE_LINE } from './lines.js';
import {
  GROWN,
  buyUpgrade,
  collectCoin,
  firstEmpty,
  firstThirsty,
  freshPots,
  freshProgress,
  freshShop,
  freshUpgrades,
  gestureAction,
  giveChange,
  growTick,
  helperWater,
  offerPlant,
  openDay,
  plantSeed,
  restTick,
  setPrice,
  waterPot,
} from './logic.js';
import { loadSession, saveSession } from './save.js';
import { cue } from './sound.js';
import { createSpeech } from './speech.js';
import { markup } from './view.js';

const GROW_MS = 3200;
const HELP_MS = 1500;
const REST_MS = 2400;

const HINT_LINE = {
  plant: LINES.plant,
  water: LINES.water,
  grow: LINES.grow,
  browse: LINES.browse,
  sell: LINES.sell,
  other: LINES.other,
  count: LINES.pay,
  change: LINES.change,
  wait: LINES.wait,
  quiet: LINES.quiet,
  price: LINES.price,
};

/**
 * Juniper's greenhouse. `dev` is a shortcut from the dev server
 * (`play`, `grow`, `sell`, `pay`, `price`, `upgrades`, `rich`).
 * Production always passes null.
 */
export function mountGame(root, { audio, onHome, dev = null, speech = null } = {}) {
  const voice = speech || createSpeech(audio);
  const host = globalThis.window || globalThis;
  const reduced = host.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches ?? false;
  const session = loadSession();
  let progress = session.progress;
  let shop = session.shop;
  let view = shop?.open ? 'shop' : 'gate';
  let line = view === 'shop' ? LINES.order : LINES.gate;
  let alive = true;
  let lastPointerAt = -Infinity;
  let ghost = null;
  let growTimer = 0;
  let helpTimer = 0;
  let restTimer = 0;
  const timers = new Set();
  const pointers = new Map();

  voice.prepare?.([
    LINES.gate,
    LINES.price,
    LINES.coin1,
    LINES.coin2,
    LINES.coin3,
    LINES.coin4,
    LINES.coin5,
    LINES.open,
    LINES.order,
    LINES.hmm,
    LINES.plant,
    LINES.water,
    LINES.grow,
    LINES.sell,
    LINES.other,
    LINES.browse,
    LINES.pay,
    LINES.change,
    LINES.paid,
    LINES.quiet,
    LINES.wait,
    LINES.later,
    LINES.full,
    LINES.lovely,
    LINES.pots,
    LINES.shelves,
    LINES.helper,
    LINES.window,
    LINES.wagon,
    LINES.grew,
  ]);

  function later(fn, ms) {
    const id = setTimeout(() => {
      timers.delete(id);
      if (!alive) return;
      fn();
    }, ms);
    timers.add(id);
    return id;
  }

  function clearBeat(id) {
    if (!id) return 0;
    clearTimeout(id);
    timers.delete(id);
    return 0;
  }

  function persist() {
    saveSession({ progress, shop: shop?.open ? shop : null });
  }

  function playCue(kind, index = 0) {
    cue(audio, kind, { index });
  }

  function hideGhost() {
    ghost?.remove?.();
    ghost = null;
  }

  function showGhost(event, act, plant) {
    hideGhost();
    if (!globalThis.document?.createElement) return;
    ghost = document.createElement('div');
    ghost.className = 'jg-ghost';
    if (act === 'coin' || act === 'change') ghost.innerHTML = coinSvg();
    else if (act === 'water') ghost.innerHTML = canSvg();
    else if (act === 'seed') ghost.innerHTML = packetSvg(plant || 'sunflower');
    else {
      const pot = shop?.pots?.[Number(event.currentTarget?.dataset?.index)];
      ghost.innerHTML = plantSvg(pot?.plant || plant || 'sunflower', pot?.stage || GROWN);
    }
    ghost.style.left = `${event.clientX || 0}px`;
    ghost.style.top = `${event.clientY || 0}px`;
    root.append?.(ghost);
    if (!ghost.parentNode && root.appendChild) root.appendChild(ghost);
  }

  function potAt(x, y) {
    const pots = root.querySelectorAll?.('.jg-pot') || [];
    for (const el of pots) {
      const box = el.getBoundingClientRect?.();
      if (box && hits(box, x, y)) return Number(el.dataset.index);
    }
    return -1;
  }

  function zoneFor(act, x, y) {
    if (act === 'seed' || act === 'water') {
      const index = potAt(x, y);
      return { over: index >= 0, index };
    }
    if (act === 'pot') {
      const counter = root.querySelector?.('.jg-counter');
      const box = counter?.getBoundingClientRect?.();
      return { over: Boolean(box && hits(box, x, y)), index: potAt(x, y) };
    }
    if (act === 'coin') {
      const jar = root.querySelector?.('.jg-jar');
      const box = jar?.getBoundingClientRect?.();
      return { over: Boolean(box && hits(box, x, y)), index: -1 };
    }
    if (act === 'change') {
      const who = root.querySelector?.('.jg-customer');
      const box = who?.getBoundingClientRect?.();
      return { over: Boolean(box && hits(box, x, y)), index: -1 };
    }
    return { over: false, index: -1 };
  }

  function draw() {
    if (!alive) return;
    pointers.clear();
    hideGhost();
    root.innerHTML = markup({
      view,
      progress,
      shop: shop || freshShop(),
      line,
    });
    bind();
    schedule();
  }

  function schedule() {
    if (!alive) return;
    const growing = view === 'shop' && shop?.open;
    if (!growing) {
      growTimer = clearBeat(growTimer);
      helpTimer = clearBeat(helpTimer);
      restTimer = clearBeat(restTimer);
      return;
    }
    const beat = (ms) => (reduced ? Math.min(ms, 700) : ms);
    if (!growTimer) {
      growTimer = later(() => {
        growTimer = 0;
        onGrow();
      }, beat(GROW_MS));
    }
    if (progress.upgrades?.helper) {
      if (!helpTimer) {
        helpTimer = later(() => {
          helpTimer = 0;
          onHelp();
        }, beat(HELP_MS));
      }
    } else {
      helpTimer = clearBeat(helpTimer);
    }
    const resting = !shop.counter && (!shop.customer || !shop.customer.ready);
    if (!resting) restTimer = clearBeat(restTimer);
    else if (!restTimer) {
      restTimer = later(() => {
        restTimer = 0;
        onRest();
      }, beat(REST_MS));
    }
  }

  function onGrow() {
    if (!alive || view !== 'shop' || !shop?.open) return;
    const before = JSON.stringify(shop.pots);
    const out = growTick(shop, progress);
    shop = out.shop;
    if (JSON.stringify(shop.pots) !== before) persist();
    if (out.grew && view === 'shop') draw();
    else schedule();
  }

  function onHelp() {
    if (!alive || view !== 'shop' || !shop?.open) return;
    const out = helperWater(shop, progress);
    if (out.result !== 'watered') {
      schedule();
      return;
    }
    shop = out.shop;
    playCue('water');
    persist();
    draw();
  }

  function onRest() {
    if (!alive || !shop?.open) return;
    const before = shop.customer;
    shop = restTick(progress, shop);
    const after = shop.customer;
    if (after && !before) {
      line = after.mood === 'hmm' ? LINES.hmm : LINES.order;
      playCue('bell');
      if (view === 'shop') voice.speak?.(line);
    } else if (after && before && after.plant !== before.plant) {
      line = LINES.lovely;
      if (view === 'shop') voice.speak?.(line);
    }
    persist();
    if (view === 'shop') draw();
    else schedule();
  }

  function sayHint(hint) {
    const next = HINT_LINE[hint];
    if (!next) return;
    line = next;
    voice.speak?.(line);
  }

  function nudge(act) {
    const button = root.querySelector?.(`[data-act="${act}"]`);
    button?.classList?.add('is-soft');
    later(() => button?.isConnected && button.classList?.remove('is-soft'), 280);
  }

  function doAct(act, index, plant, over, overIndex) {
    if (!alive || view !== 'shop' || !shop?.open || !act) return;
    if (act === 'seed') {
      let pot = overIndex >= 0 ? overIndex : firstEmpty(shop, progress);
      if (pot < 0) pot = index;
      const before = shop.customer?.plant;
      const out = plantSeed(shop, progress, pot, plant);
      if (out.result !== 'planted') {
        nudge(act);
        sayHint(out.hint);
        draw();
        return;
      }
      shop = out.shop;
      playCue('soil');
      line = shop.customer && before && shop.customer.plant !== before ? LINES.lovely : LINES.water;
      voice.speak?.(line);
    } else if (act === 'water') {
      const pot = overIndex >= 0 ? overIndex : firstThirsty(shop, progress);
      const out = waterPot(shop, progress, pot);
      if (out.result !== 'watered' && out.result !== 'ok') {
        nudge(act);
        sayHint(out.hint);
        draw();
        return;
      }
      shop = out.shop;
      if (out.result === 'watered') playCue('water');
      line = LINES.grow;
      voice.speak?.(line);
    } else if (act === 'pot') {
      const pot = shop.pots?.[index];
      if (!pot?.plant) return;
      if (pot.stage >= GROWN) {
        const out = offerPlant(shop, progress, index);
        if (out.result !== 'sold') {
          nudge(act);
          sayHint(out.hint);
          draw();
          return;
        }
        shop = out.shop;
        line = LINES.pay;
        voice.speak?.(line);
      } else if (over) {
        return;
      } else {
        const out = waterPot(shop, progress, index);
        if (out.result !== 'watered' && out.result !== 'ok') {
          sayHint(out.hint);
          draw();
          return;
        }
        shop = out.shop;
        if (out.result === 'watered') playCue('water');
        line = LINES.grow;
        voice.speak?.(line);
      }
    } else if (act === 'coin') {
      const before = progress.coins;
      const out = collectCoin(progress, shop);
      if (out.result === 'waiting') {
        sayHint('count');
        return;
      }
      progress = out.progress;
      shop = out.shop;
      playCue('coin', shop.taken || progress.coins);
      if (progress.coins === before && out.result !== 'waiting') line = LINES.full;
      else if (out.result === 'paid') line = LINES.paid;
      else if (out.result === 'change') line = LINES.change;
      else line = LINES.pay;
      voice.speak?.(line);
    } else if (act === 'change') {
      const out = giveChange(progress, shop);
      if (out.result === 'waiting') return;
      progress = out.progress;
      shop = out.shop;
      playCue('coin', 0);
      line = out.result === 'paid' ? LINES.paid : LINES.change;
      voice.speak?.(line);
    } else {
      return;
    }
    persist();
    draw();
  }

  function openFromGate() {
    view = 'price';
    line = LINES.price;
    voice.speak?.(line);
    draw();
  }

  function openDoor() {
    if (!shop?.open) shop = openDay(progress);
    view = 'shop';
    line = shop.customer?.mood === 'hmm' ? LINES.hmm : LINES.order;
    voice.speak?.(line);
    playCue('bell');
    audio?.ready?.();
    persist();
    draw();
  }

  function openPanel(next) {
    if (!shop?.open) return;
    view = view === next ? 'shop' : next;
    hushPointers(500);
    draw();
  }

  function onPrice(price) {
    const before = progress.price;
    progress = setPrice(progress, price);
    if (progress.price === before) return;
    line = PRICE_LINE[progress.price] || LINES.price;
    voice.speak?.(line);
    playCue('coin', progress.price);
    persist();
    draw();
  }

  function onBuy(id) {
    const out = buyUpgrade(progress, id);
    progress = out.progress;
    if (out.result === 'bought') {
      line = UPGRADE_LINE[id] || LINES.grew;
      voice.speak?.(line);
      playCue('coin', 2);
    } else if (out.result === 'waiting') {
      line = LINES.later;
      voice.speak?.(line);
    }
    persist();
    draw();
  }

  function onDown(event) {
    if (event.cancelable) event.preventDefault();
    event.stopPropagation();
    lastPointerAt = performance.now();
    audio?.unlockFromGesture?.();
    const act = event.currentTarget?.dataset?.act;
    if (!act || event.pointerId == null) return;
    pointers.set(event.pointerId, {
      act,
      index: event.currentTarget.dataset.index == null ? -1 : Number(event.currentTarget.dataset.index),
      plant: event.currentTarget.dataset.plant || '',
      x: event.clientX || 0,
      y: event.clientY || 0,
    });
    event.currentTarget.setPointerCapture?.(event.pointerId);
    showGhost(event, act, event.currentTarget.dataset.plant);
  }

  function onClick(event) {
    if (event.cancelable) event.preventDefault();
    event.stopPropagation();
    if (performance.now() - lastPointerAt < 700) return;
    const index = event.currentTarget?.dataset?.index == null ? -1 : Number(event.currentTarget.dataset.index);
    doAct(event.currentTarget?.dataset?.act, index, event.currentTarget?.dataset?.plant || '', false, -1);
  }

  function onMove(event) {
    const start = pointers.get(event.pointerId);
    if (!start || !ghost) return;
    ghost.style.left = `${event.clientX || 0}px`;
    ghost.style.top = `${event.clientY || 0}px`;
  }

  function finishPointer(event, cancelled) {
    const start = pointers.get(event.pointerId);
    if (!start) return;
    pointers.delete(event.pointerId);
    hideGhost();
    const moved = Math.hypot((event.clientX || 0) - start.x, (event.clientY || 0) - start.y);
    const zone = zoneFor(start.act, event.clientX || 0, event.clientY || 0);
    const action = gestureAction({ moved, over: zone.over, cancelled });
    if (action === 'use') doAct(start.act, start.index, start.plant, zone.over, zone.index);
  }

  function onUp(event) {
    finishPointer(event, false);
  }

  function onCancel(event) {
    finishPointer(event, true);
  }

  function bind() {
    const press = (selector, fn) => {
      const button = root.querySelector?.(selector);
      if (!button) return;
      bindPress(button, (event) => {
        audio?.unlockFromGesture?.();
        fn(event);
      });
    };
    press('.home-btn', () => {
      voice.cancel?.();
      onHome?.();
    });
    press('.jg-play', () => openFromGate());
    press('.jg-open', () => openDoor());
    press('.jg-speak', () => {
      voice.cancel?.();
      voice.speak?.(line);
    });
    for (const button of root.querySelectorAll?.('.jg-tool') || []) {
      bindPress(button, () => {
        audio?.unlockFromGesture?.();
        openPanel(button.dataset.panel);
      });
    }
    for (const button of root.querySelectorAll?.('.jg-choice') || []) {
      bindPress(button, () => {
        audio?.unlockFromGesture?.();
        onPrice(button.dataset.price);
      });
    }
    for (const button of root.querySelectorAll?.('.jg-buy') || []) {
      bindPress(button, () => {
        audio?.unlockFromGesture?.();
        onBuy(button.dataset.upgrade);
      });
    }
    const hands = [
      ...(root.querySelectorAll?.('.jg-seed') || []),
      ...(root.querySelectorAll?.('.jg-can') || []),
      ...(root.querySelectorAll?.('.jg-pot') || []),
      ...(root.querySelectorAll?.('.jg-coin') || []),
      ...(root.querySelectorAll?.('.jg-change') || []),
    ];
    for (const button of hands) {
      button.addEventListener('pointerdown', onDown);
      button.addEventListener('pointerup', onUp);
      button.addEventListener('pointercancel', onCancel);
      button.addEventListener('click', onClick);
    }
  }

  function applyDev(name) {
    if (!name) return;
    const grown = (plant) => ({ plant, stage: GROWN, watered: false, ticks: 0 });
    if (name === 'rich' || name === 'upgrades') {
      progress = {
        ...freshProgress(),
        coins: name === 'rich' ? 40 : 14,
        price: 2,
        upgrades: { ...freshUpgrades(), pots: true },
      };
      shop = openDay(progress, 3);
      view = 'upgrades';
      line = LINES.grew;
      return;
    }
    if (name === 'price') {
      progress = setPrice(freshProgress(), 3);
      shop = null;
      view = 'price';
      line = LINES.coin3;
      return;
    }
    if (name === 'pay') {
      progress = { ...freshProgress(), coins: 7, price: 4 };
      shop = openDay(progress, 5);
      shop = {
        ...shop,
        customer: { id: 'daddy', plant: 'tomato', price: 4, mood: 'hmm', ready: true },
        counter: 'tomato',
        due: 4,
        tender: 5,
        taken: 0,
        changeGiven: 0,
        pots: freshPots(),
      };
      view = 'shop';
      line = LINES.pay;
      return;
    }
    if (name === 'sell') {
      progress = {
        ...freshProgress(),
        coins: 8,
        price: 2,
        upgrades: { ...freshUpgrades(), pots: true },
      };
      const pots = freshPots();
      pots[0] = grown('sunflower');
      pots[1] = grown('tomato');
      pots[2] = { plant: 'fern', stage: 2, watered: true, ticks: 0 };
      shop = {
        ...openDay(progress, 0),
        customer: { id: 'mommy', plant: 'sunflower', price: 2, mood: 'happy', ready: true },
        pots,
        browse: 2,
      };
      view = 'shop';
      line = LINES.sell;
      return;
    }
    if (name === 'grow') {
      progress = {
        ...freshProgress(),
        coins: 6,
        price: 2,
        upgrades: { ...freshUpgrades(), pots: true },
      };
      const pots = freshPots();
      pots[0] = { plant: 'sunflower', stage: 2, watered: true, ticks: 1 };
      pots[1] = { plant: 'tomato', stage: 3, watered: false, ticks: 0 };
      pots[2] = { plant: 'fern', stage: 1, watered: false, ticks: 0 };
      pots[3] = grown('cactus');
      shop = {
        ...openDay(progress, 4),
        customer: { id: 'mia', plant: 'sunflower', price: 2, mood: 'happy', ready: false },
        pots,
        browse: 0,
      };
      view = 'shop';
      line = LINES.grow;
      return;
    }
    if (name === 'play') {
      progress = progress.price ? progress : freshProgress();
      if (!shop?.open) shop = openDay(progress, 1);
      view = 'shop';
      line = shop.customer?.mood === 'hmm' ? LINES.hmm : LINES.order;
    }
  }

  host.addEventListener?.('pointermove', onMove);
  host.addEventListener?.('pointerup', onUp);
  host.addEventListener?.('pointercancel', onCancel);
  applyDev(dev);
  if (dev) persist();
  draw();

  return {
    destroy() {
      if (!alive) return;
      alive = false;
      voice.destroy?.();
      for (const id of timers) clearTimeout(id);
      timers.clear();
      growTimer = 0;
      helpTimer = 0;
      restTimer = 0;
      pointers.clear();
      hideGhost();
      host.removeEventListener?.('pointermove', onMove);
      host.removeEventListener?.('pointerup', onUp);
      host.removeEventListener?.('pointercancel', onCancel);
      if (typeof root.replaceChildren === 'function') root.replaceChildren();
      else root.innerHTML = '';
    },
  };
}
