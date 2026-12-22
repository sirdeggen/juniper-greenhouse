import { CAST } from '../../cast.js';
import { VOICE_CREDIT } from '../../sound.js';
import {
  DOOR,
  HOME,
  PRICE,
  SHOP,
  SPEAKER,
  canSvg,
  checkSvg,
  coinSvg,
  gateArt,
  juniperSvg,
  mossSvg,
  neighborDot,
  packetSvg,
  personSvg,
  plantSvg,
  potSvg,
  upgradeSvg,
  wagonSvg,
} from './art.js';
import { LINES } from './lines.js';
import {
  GROWN,
  PLANTS,
  PRICES,
  UPGRADES,
  changeFor,
  hintFor,
  neighborMarks,
  potCount,
  stepOf,
} from './logic.js';

const PLANT_NAME = {
  sunflower: 'Sunflower',
  tomato: 'Tomato',
  fern: 'Fern',
  cactus: 'Cactus',
};

const UPGRADE_NAME = {
  pots: 'Pots',
  shelves: 'Shelf',
  helper: 'Moss',
  window: 'Window',
  wagon: 'Wagon',
};

function coins(count) {
  return Array.from({ length: Math.max(0, count) }, () => coinSvg()).join('');
}

function jar(amount) {
  const fill = Math.max(8, Math.min(100, 10 + amount * 1.8));
  const pictures = Math.min(4, amount);
  return `
    <div class="jg-jar" aria-label="${amount} coins">
      <span class="jg-jar-glass">
        <span class="jg-jar-fill" style="height:${fill}%"></span>
        <span class="jg-jar-coins">${coins(pictures)}</span>
      </span>
      <span class="jg-jar-count">${amount}</span>
    </div>
  `;
}

function gate() {
  return `
    <div class="jg-gate">
      <button class="jg-play" type="button" aria-label="Tap to play">
        ${gateArt()}
        <span class="jg-gate-juniper">${juniperSvg()}</span>
      </button>
      <p class="jg-credit">${VOICE_CREDIT}</p>
    </div>
  `;
}

function priceBoard(progress, shopOpen) {
  const buttons = PRICES.map((price) => {
    const on = progress.price === price;
    const marks = Array.from({ length: neighborMarks(price) }, () => `<i class="jg-mark">${neighborDot()}</i>`).join('');
    return `
      <button class="jg-choice${on ? ' is-on' : ''}" type="button" data-price="${price}" aria-label="${price} coin${price === 1 ? '' : 's'}" aria-pressed="${on}">
        <span class="jg-choice-coins">${coins(price)}</span>
        <span class="jg-marks">${marks}</span>
      </button>
    `;
  }).join('');
  const door = shopOpen
    ? ''
    : `<button class="jg-open" type="button" aria-label="Open the greenhouse">${DOOR}</button>`;
  return `
    <div class="jg-panel">
      <div class="jg-choices">${buttons}</div>
      ${door}
    </div>
  `;
}

function upgradeBoard(progress) {
  const cards = UPGRADES.map((item) => {
    const owned = Boolean(progress.upgrades[item.id]);
    const can = !owned && progress.coins >= item.cost;
    const state = owned ? ' is-owned' : can ? ' is-can' : ' is-wait';
    const name = UPGRADE_NAME[item.id];
    const said = owned ? `${name}, yours` : `${name}, ${item.cost} coins`;
    const art = item.id === 'helper' ? `<span class="jg-buy-person">${mossSvg()}</span>` : upgradeSvg(item.id);
    return `
      <button class="jg-buy${state}" type="button" data-upgrade="${item.id}" aria-label="${said}" aria-pressed="${owned}">
        <span class="jg-buy-art">${art}</span>
        <span class="jg-buy-name">${name}</span>
        <span class="jg-cost">${owned ? `${checkSvg()}<b>Yours</b>` : `${coinSvg()}<b>${item.cost}</b>`}</span>
      </button>
    `;
  }).join('');
  return `
    <div class="jg-panel">
      <div class="jg-market">${cards}</div>
    </div>
  `;
}

function potButton(pot, index, hint, want, open) {
  if (!open) return '';
  const grown = pot.plant && pot.stage >= GROWN;
  const match = Boolean(want && pot.plant === want && grown);
  const thirsty = Boolean(pot.plant && pot.stage < GROWN && !pot.watered);
  const ring = (hint === 'sell' && match) || (hint === 'water' && thirsty && pot.plant === want);
  const name = pot.plant ? PLANT_NAME[pot.plant] : 'Empty pot';
  const stage = pot.plant ? ` data-stage="${pot.stage}"` : '';
  return `
    <button class="jg-pot${pot.plant ? ' is-planted' : ' is-empty'}${grown ? ' is-grown' : ''}${pot.watered ? ' is-wet' : ''}${match ? ' is-match' : ''}${ring ? ' is-hint' : ''}" type="button" data-act="pot" data-index="${index}" aria-label="${name}">
      <span class="jg-plant"${stage}>${pot.plant ? plantSvg(pot.plant, pot.stage) : ''}</span>
      <span class="jg-pot-clay">${potSvg(pot.watered)}</span>
    </button>
  `;
}

function seeds(hint, want) {
  return PLANTS.map((plant) => {
    const ring = hint === 'plant' && (!want || plant === want);
    return `
      <button class="jg-seed${ring ? ' is-hint' : ''}" type="button" data-act="seed" data-plant="${plant}" aria-label="${PLANT_NAME[plant]} seed">
        ${packetSvg(plant)}
      </button>
    `;
  }).join('');
}

function hand(shop, hint) {
  if (!shop?.counter) return '';
  const payLeft = Math.max(0, (shop.due || 0) - (shop.taken || 0));
  const changeLeft = Math.max(0, changeFor(shop.due) - (shop.changeGiven || 0));
  const paying = [];
  for (let i = 0; i < payLeft; i += 1) {
    paying.push(`
      <button class="jg-coin${hint === 'count' ? ' is-hint' : ''}" type="button" data-act="coin" data-index="${shop.taken + i}" aria-label="Coin">
        ${coinSvg()}
      </button>
    `);
  }
  const change = [];
  if (payLeft === 0) {
    for (let i = 0; i < changeLeft; i += 1) {
      change.push(`
        <button class="jg-change${hint === 'change' ? ' is-hint' : ''}" type="button" data-act="change" data-index="${i}" aria-label="Coin back">
          ${coinSvg()}
        </button>
      `);
    }
  } else if (changeLeft > 0) {
    change.push(`<span class="jg-aside" aria-hidden="true">${coins(changeLeft)}</span>`);
  }
  return `<div class="jg-hand">${paying.join('')}${change.join('')}</div>`;
}

function customerBlock(shop, hint) {
  const customer = shop?.customer;
  if (!customer) {
    return `<div class="jg-customer is-quiet" aria-hidden="true"><span class="jg-wait">${wagonQuiet()}</span></div>`;
  }
  const ready = customer.ready ? ' is-ready' : '';
  const hmm = customer.mood === 'hmm' ? ' is-hmm' : '';
  const name = CAST[customer.id]?.name || 'Neighbor';
  const plant = PLANT_NAME[customer.plant] || 'Plant';
  return `
    <div class="jg-customer${ready}${hmm}${hint === 'browse' ? ' is-hint' : ''}" aria-label="${name}">
      <div class="jg-bubble" aria-label="${plant}">${plantSvg(customer.plant, GROWN)}</div>
      ${customer.mood === 'hmm' && !customer.ready ? '<span class="jg-dots" aria-hidden="true"><i></i><i></i><i></i></span>' : ''}
      <div class="jg-person">${personSvg(customer.id)}</div>
      ${hand(shop, hint)}
    </div>
  `;
}

function wagonQuiet() {
  return `<svg viewBox="0 0 48 32" aria-hidden="true"><path d="M6 20 H34 V28 H6 Z" fill="#E6D5B8" stroke="#5E4632" stroke-width="2"/></svg>`;
}

function counter(shop, hint) {
  const plant = shop?.counter ? plantSvg(shop.counter, GROWN) : '';
  const ring = hint === 'sell' ? ' is-hint' : '';
  return `
    <div class="jg-counter${ring}${shop?.counter ? ' is-holding' : ''}" aria-label="Counter">
      <span class="jg-counter-plant">${plant}</span>
    </div>
  `;
}

function shopView(state) {
  const { progress, shop } = state;
  const hint = state.hint;
  const limit = potCount(progress);
  const want = shop?.customer?.plant || null;
  const pots = [];
  for (let i = 0; i < limit; i += 1) {
    pots.push(potButton(shop.pots[i], i, hint, want, true));
  }
  const wide = progress.upgrades.window ? ' is-wide' : '';
  const moss = progress.upgrades.helper ? `<span class="jg-moss">${mossSvg()}</span>` : '';
  const wagon = progress.upgrades.wagon ? `<span class="jg-wagon">${wagonSvg()}</span>` : '';
  return `
    <div class="jg-shop">
      <div class="jg-house${wide}">
        <div class="jg-glass" aria-hidden="true"></div>
        <span class="jg-juniper">${juniperSvg()}</span>
        ${moss}
        ${wagon}
        <div class="jg-pots">${pots.join('')}</div>
      </div>
      <div class="jg-stall">
        ${customerBlock(shop, hint)}
        ${counter(shop, hint)}
      </div>
      <div class="jg-tools">
        ${seeds(hint, want)}
        <button class="jg-can${hint === 'water' ? ' is-hint' : ''}" type="button" data-act="water" aria-label="Watering can">
          ${canSvg()}
        </button>
      </div>
    </div>
  `;
}

function body(state) {
  if (state.view === 'price') return priceBoard(state.progress, Boolean(state.shop?.open));
  if (state.view === 'upgrades') return upgradeBoard(state.progress);
  if (state.view === 'shop') return shopView(state);
  return gate();
}

export function markup(state) {
  const shop = state.shop;
  const progress = state.progress;
  const hint = hintFor(shop, progress);
  const playing = state.view === 'shop' || state.view === 'price' || state.view === 'upgrades';
  const pressed = (name) => (state.view === name ? 'true' : 'false');
  const withHint = { ...state, hint };
  return `
    <section class="screen jg" data-game="juniper-greenhouse" data-view="${state.view}" data-step="${stepOf(shop, progress)}" data-hint="${hint}" aria-label="Juniper's greenhouse">
      <header class="jg-bar">
        <button class="home-btn" type="button" aria-label="Home">${HOME}</button>
        ${jar(progress.coins || 0)}
        ${playing ? `<button class="jg-icon jg-tool" type="button" data-panel="price" aria-label="Price" aria-pressed="${pressed('price')}">${PRICE}</button>` : ''}
        ${playing ? `<button class="jg-icon jg-tool" type="button" data-panel="upgrades" aria-label="Shop" aria-pressed="${pressed('upgrades')}">${SHOP}</button>` : ''}
        <button class="jg-icon jg-speak" type="button" aria-label="Read aloud">${SPEAKER}</button>
      </header>
      <div class="jg-body">
        ${body(withHint)}
      </div>
      <p class="jg-line">${state.line || LINES.gate}</p>
    </section>
  `;
}
