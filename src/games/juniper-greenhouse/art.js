import { CAST, SKIN } from '../../cast.js';

const INK = '#5E4632';
const PAPER = '#F5EFE4';
const BIRCH = '#E6D5B8';
const OAK = '#C9A77C';
const SAGE = '#9DB08F';
const CLAY = '#C98A6A';
const SKY = '#93AAB7';
const OCHRE = '#D4A857';
const HAIR = '#4A3224';
const MOSS_HAIR = '#211B19';

const SHIRT = {
  audrey: SAGE,
  mommy: SKY,
  daddy: OAK,
  mia: CLAY,
  olivia: OCHRE,
  bella: SAGE,
  hugh: OAK,
  luke: BIRCH,
  tristan: SKY,
};

function icon(body) {
  return `<svg viewBox="0 0 64 64" aria-hidden="true">${body}</svg>`;
}

export const HOME = icon(`
  <path d="M10 30 L32 12 L54 30 V54 H40 V38 H24 V54 H10 Z" fill="${BIRCH}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
`);

export const SPEAKER = icon(`
  <path d="M14 26 H26 L40 16 V48 L26 38 H14 Z" fill="${BIRCH}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
  <path d="M46 24 Q54 32 46 40" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
`);

export const PRICE = icon(`
  <circle cx="22" cy="32" r="8" fill="${OCHRE}" stroke="${INK}" stroke-width="3"/>
  <circle cx="40" cy="32" r="8" fill="${OCHRE}" stroke="${INK}" stroke-width="3"/>
`);

export const SHOP = icon(`
  <path d="M12 30 H52 V50 H12 Z" fill="${SAGE}" stroke="${INK}" stroke-width="3"/>
  <path d="M18 30 V18 H46 V30" fill="${SKY}" stroke="${INK}" stroke-width="3"/>
  <path d="M32 18 V50" stroke="${INK}" stroke-width="3"/>
`);

export const DOOR = icon(`
  <path d="M14 28 L32 12 L50 28 V54 H14 Z" fill="${SKY}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
  <rect x="26" y="32" width="12" height="22" rx="2" fill="${BIRCH}" stroke="${INK}" stroke-width="3"/>
`);

export function coinSvg() {
  return icon(`
    <circle cx="32" cy="34" r="16" fill="${OCHRE}" stroke="${INK}" stroke-width="3"/>
    <circle cx="32" cy="34" r="8" fill="none" stroke="${INK}" stroke-width="2" opacity="0.45"/>
    <ellipse cx="26" cy="28" rx="6" ry="3" fill="#ffffff" opacity="0.35"/>
  `);
}

export function checkSvg() {
  return icon(`
    <circle cx="32" cy="32" r="16" fill="${SAGE}" stroke="${INK}" stroke-width="3"/>
    <path d="M22 33 L29 41 L44 24" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
  `);
}

function face(cx, cy) {
  return `
    <circle cx="${cx}" cy="${cy}" r="16" fill="${SKIN}"/>
    <ellipse cx="${cx - 5}" cy="${cy - 4}" rx="4" ry="2.2" fill="#ffffff" opacity="0.45"/>
    <ellipse cx="${cx - 5.4}" cy="${cy + 1}" rx="1.7" ry="2" fill="${INK}"/>
    <ellipse cx="${cx + 5.4}" cy="${cy + 1}" rx="1.7" ry="2" fill="${INK}"/>
    <path d="M${cx - 5} ${cy + 7} Q${cx} ${cy + 11} ${cx + 5} ${cy + 7}" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>
    <ellipse cx="${cx - 10}" cy="${cy + 5}" rx="2.6" ry="1.5" fill="${CLAY}" opacity="0.35"/>
    <ellipse cx="${cx + 10}" cy="${cy + 5}" rx="2.6" ry="1.5" fill="${CLAY}" opacity="0.35"/>
  `;
}

/** Juniper. A braid, a sage apron, hands on her hips. She runs the nursery. */
export function juniperSvg() {
  return `<svg viewBox="0 0 100 168" aria-hidden="true">
    <ellipse cx="50" cy="158" rx="28" ry="6" fill="${INK}" opacity="0.15"/>
    <path d="M68 78 C78 104 74 132 64 148" fill="none" stroke="${HAIR}" stroke-width="8" stroke-linecap="round"/>
    <circle cx="62" cy="150" r="6" fill="${HAIR}"/>
    <path d="M22 96 Q6 112 14 132" fill="none" stroke="${SAGE}" stroke-width="9" stroke-linecap="round"/>
    <path d="M78 96 Q94 112 86 132" fill="none" stroke="${SAGE}" stroke-width="9" stroke-linecap="round"/>
    <circle cx="13" cy="132" r="6" fill="${SKIN}"/>
    <circle cx="87" cy="132" r="6" fill="${SKIN}"/>
    <rect x="28" y="86" width="44" height="62" rx="20" fill="${SAGE}"/>
    <path d="M40 100 H60" stroke="#ffffff" stroke-width="4" opacity="0.28" stroke-linecap="round"/>
    <path d="M30 62 C28 34 74 32 74 64 C64 50 38 50 30 62Z" fill="${HAIR}"/>
    ${face(52, 64)}
  </svg>`;
}

/** Moss, who waters. Original, smaller, with her own can. */
export function mossSvg() {
  return `<svg viewBox="0 0 80 130" aria-hidden="true">
    <ellipse cx="36" cy="122" rx="20" ry="5" fill="${INK}" opacity="0.14"/>
    <circle cx="36" cy="28" r="9" fill="${MOSS_HAIR}"/>
    <path d="M22 46 C20 28 52 26 54 46 C48 38 28 38 22 46Z" fill="${MOSS_HAIR}"/>
    <path d="M20 64 H52 L48 100 H24 Z" fill="${CLAY}"/>
    <path d="M28 70 H44 V96 H32 Z" fill="${BIRCH}" opacity="0.35"/>
    ${face(36, 44).replaceAll('16', '13')}
    <path d="M52 78 H68 L72 88 H56 Z" fill="${SKY}" stroke="${INK}" stroke-width="2"/>
    <path d="M68 80 L78 74" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
    <circle cx="78" cy="73" r="2" fill="${SKY}"/>
  </svg>`;
}

export function personSvg(id) {
  const cast = CAST[id] || CAST.mommy;
  const grown = Boolean(cast.grownUp);
  const height = grown ? 150 : 132;
  const cloth = SHIRT[cast.id] || SAGE;
  const hair = cast.hair;
  const headY = grown ? 40 : 38;
  let locks = `<path d="M24 ${headY} C22 ${headY - 22} 58 ${headY - 24} 60 ${headY} C54 ${headY - 10} 30 ${headY - 10} 24 ${headY}Z" fill="${hair}"/>`;
  if (cast.style === 'ponytail') {
    locks += `<ellipse cx="64" cy="${headY + 18}" rx="6" ry="12" fill="${hair}"/><circle cx="58" cy="${headY - 2}" r="3" fill="${OCHRE}"/>`;
  } else if (cast.style === 'long') {
    locks += `<path d="M24 ${headY + 4} C18 ${headY + 36} 30 ${headY + 48} 36 ${headY + 46} L48 ${headY + 46} C56 ${headY + 40} 64 ${headY + 28} 60 ${headY + 2}Z" fill="${hair}"/>`;
  } else if (cast.style === 'bun') {
    locks += `<circle cx="42" cy="${headY - 18}" r="8" fill="${hair}"/>`;
  } else if (cast.style === 'swept') {
    locks += `<path d="M26 ${headY - 4} C40 ${headY - 28} 70 ${headY - 16} 62 ${headY + 2}Z" fill="${hair}"/>`;
  }
  return `<svg viewBox="0 0 84 ${height}" aria-hidden="true">
    <ellipse cx="42" cy="${height - 8}" rx="22" ry="5" fill="${INK}" opacity="0.14"/>
    ${locks}
    <rect x="22" y="${headY + 16}" width="40" height="${grown ? 58 : 50}" rx="18" fill="${cloth}"/>
    <rect x="36" y="${headY + 24}" width="12" height="28" rx="4" fill="#ffffff" opacity="0.2"/>
    ${face(42, headY)}
  </svg>`;
}

function stem(height, leaves) {
  return `
    <path d="M40 78 V${78 - height}" stroke="${SAGE}" stroke-width="4" stroke-linecap="round"/>
    ${leaves}
  `;
}

function sunflower(stage) {
  if (stage <= 1) return '';
  if (stage === 2) {
    return stem(18, `<ellipse cx="32" cy="66" rx="8" ry="4" fill="${SAGE}" transform="rotate(-30 32 66)"/>`);
  }
  if (stage === 3) {
    return stem(34, `
      <ellipse cx="28" cy="58" rx="10" ry="5" fill="${SAGE}" transform="rotate(-40 28 58)"/>
      <ellipse cx="52" cy="54" rx="10" ry="5" fill="${SAGE}" transform="rotate(36 52 54)"/>
    `);
  }
  return `
    ${stem(46, '')}
    <g transform="translate(40 28)">
      <ellipse cx="0" cy="-12" rx="6" ry="10" fill="${OCHRE}"/>
      <ellipse cx="12" cy="-6" rx="6" ry="10" fill="${OCHRE}" transform="rotate(55 12 -6)"/>
      <ellipse cx="10" cy="8" rx="6" ry="10" fill="${OCHRE}" transform="rotate(120 10 8)"/>
      <ellipse cx="-10" cy="8" rx="6" ry="10" fill="${OCHRE}" transform="rotate(60 -10 8)"/>
      <ellipse cx="-12" cy="-4" rx="6" ry="10" fill="${OCHRE}" transform="rotate(-50 -12 -4)"/>
      <circle cx="0" cy="0" r="8" fill="${OAK}" stroke="${INK}" stroke-width="2"/>
    </g>
    <ellipse cx="26" cy="62" rx="11" ry="5" fill="${SAGE}" transform="rotate(-36 26 62)"/>
    <ellipse cx="54" cy="60" rx="11" ry="5" fill="${SAGE}" transform="rotate(32 54 60)"/>
  `;
}

function tomato(stage) {
  if (stage <= 1) return '';
  if (stage === 2) return stem(16, `<circle cx="34" cy="64" r="5" fill="${SAGE}"/>`);
  if (stage === 3) {
    return stem(30, `
      <circle cx="30" cy="58" r="6" fill="${SAGE}"/>
      <circle cx="48" cy="54" r="6" fill="${SAGE}"/>
      <circle cx="40" cy="62" r="7" fill="${CLAY}"/>
    `);
  }
  return `
    ${stem(26, '')}
    <circle cx="28" cy="58" r="7" fill="${SAGE}"/>
    <circle cx="52" cy="56" r="7" fill="${SAGE}"/>
    <circle cx="40" cy="48" r="14" fill="${CLAY}" stroke="${INK}" stroke-width="2.4"/>
    <path d="M32 40 Q40 34 48 40" fill="${SAGE}" stroke="${INK}" stroke-width="1.5"/>
    <ellipse cx="35" cy="44" rx="4" ry="2" fill="#ffffff" opacity="0.35"/>
  `;
}

function fern(stage) {
  if (stage <= 1) return '';
  const frond = (x, y, rot, len) => `
    <path d="M40 78 C${x} ${y} ${x + 4} ${y - len} ${x} ${y - len - 8}" fill="none" stroke="${SAGE}" stroke-width="3" stroke-linecap="round" transform="rotate(${rot} 40 78)"/>
  `;
  if (stage === 2) return frond(28, 62, -10, 8);
  if (stage === 3) return `${frond(24, 60, -18, 16)}${frond(56, 60, 18, 16)}`;
  return `
    ${frond(18, 58, -28, 28)}
    ${frond(40, 48, 0, 34)}
    ${frond(62, 58, 26, 28)}
    <path d="M22 64 H34 M46 60 H58 M30 50 H40" stroke="${INK}" stroke-width="1.4" opacity="0.35" stroke-linecap="round"/>
  `;
}

function cactus(stage) {
  if (stage <= 1) return '';
  if (stage === 2) {
    return `<rect x="34" y="62" width="12" height="16" rx="6" fill="${SAGE}" stroke="${INK}" stroke-width="2"/>`;
  }
  if (stage === 3) {
    return `
      <rect x="32" y="46" width="16" height="32" rx="8" fill="${SAGE}" stroke="${INK}" stroke-width="2.2"/>
      <path d="M32 58 H24 V50" fill="none" stroke="${SAGE}" stroke-width="6" stroke-linecap="round"/>
    `;
  }
  return `
    <rect x="30" y="34" width="20" height="44" rx="10" fill="${SAGE}" stroke="${INK}" stroke-width="2.4"/>
    <path d="M30 52 H18 V40" fill="none" stroke="${SAGE}" stroke-width="8" stroke-linecap="round"/>
    <path d="M50 58 H64 V46" fill="none" stroke="${SAGE}" stroke-width="8" stroke-linecap="round"/>
    <circle cx="40" cy="30" r="6" fill="${OCHRE}" stroke="${INK}" stroke-width="2"/>
    <path d="M36 46 V58 M44 40 V54" stroke="${INK}" stroke-width="1.4" opacity="0.35" stroke-linecap="round"/>
  `;
}

const DRAW = { sunflower, tomato, fern, cactus };

export function plantSvg(kind, stage = 4) {
  const body = (DRAW[kind] || sunflower)(stage);
  const soil = stage >= 1
    ? `<ellipse cx="40" cy="80" rx="16" ry="6" fill="${OAK}"/><ellipse cx="40" cy="78" rx="12" ry="4" fill="${INK}" opacity="0.18"/>`
    : '';
  return `<svg viewBox="0 0 80 96" aria-hidden="true">${soil}${body}</svg>`;
}

export function potSvg(wet = false) {
  const drops = wet
    ? `<circle cx="22" cy="28" r="3" fill="${SKY}"/><circle cx="30" cy="20" r="2.4" fill="${SKY}"/><circle cx="40" cy="26" r="2" fill="${SKY}"/>`
    : '';
  return `<svg viewBox="0 0 80 48" aria-hidden="true">
    <path d="M14 8 H66 L58 44 H22 Z" fill="${CLAY}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M10 4 H70 V14 H10 Z" fill="${CLAY}" stroke="${INK}" stroke-width="3"/>
    <path d="M24 18 H40" stroke="#ffffff" stroke-width="3" opacity="0.28" stroke-linecap="round"/>
    ${drops}
  </svg>`;
}

function packetMark(kind) {
  if (kind === 'tomato') {
    return `<circle cx="32" cy="48" r="12" fill="${CLAY}" stroke="${INK}" stroke-width="2"/><path d="M24 42 Q32 36 40 42" fill="${SAGE}"/>`;
  }
  if (kind === 'fern') {
    return `<path d="M32 62 C18 46 22 28 32 20 C42 28 46 46 32 62" fill="${SAGE}" stroke="${INK}" stroke-width="2"/><path d="M32 58 C24 48 26 36 32 30" fill="none" stroke="${INK}" stroke-width="1.5"/>`;
  }
  if (kind === 'cactus') {
    return `<rect x="26" y="30" width="12" height="30" rx="6" fill="${SAGE}" stroke="${INK}" stroke-width="2"/><path d="M26 44 H18 V34" fill="none" stroke="${SAGE}" stroke-width="6" stroke-linecap="round"/><circle cx="32" cy="26" r="4" fill="${OCHRE}"/>`;
  }
  return `<ellipse cx="32" cy="38" rx="4" ry="8" fill="${OCHRE}"/><ellipse cx="42" cy="48" rx="4" ry="8" fill="${OCHRE}" transform="rotate(72 42 48)"/><ellipse cx="22" cy="48" rx="4" ry="8" fill="${OCHRE}" transform="rotate(-72 22 48)"/><ellipse cx="32" cy="56" rx="4" ry="8" fill="${OCHRE}"/><circle cx="32" cy="47" r="6" fill="${OAK}" stroke="${INK}" stroke-width="1.6"/>`;
}

export function packetSvg(kind) {
  return `<svg viewBox="0 0 64 80" aria-hidden="true">
    <path d="M12 16 H52 L48 74 H16 Z" fill="${PAPER}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M12 16 H52 L46 8 H18 Z" fill="${BIRCH}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M30 8 V16" stroke="${INK}" stroke-width="2"/>
    ${packetMark(kind)}
  </svg>`;
}

export function canSvg() {
  return `<svg viewBox="0 0 96 72" aria-hidden="true">
    <path d="M16 26 H52 L60 60 H24 Z" fill="${SKY}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M52 30 H78 L86 42 H58 Z" fill="${SKY}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M78 34 C92 26 94 52 80 54" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>
    <circle cx="86" cy="22" r="3" fill="${SKY}" stroke="${INK}" stroke-width="2"/>
    <circle cx="92" cy="16" r="2.2" fill="${SKY}" stroke="${INK}" stroke-width="2"/>
    <path d="M22 22 H46" stroke="${OAK}" stroke-width="6" stroke-linecap="round"/>
    <path d="M24 14 H44" stroke="${OAK}" stroke-width="5" stroke-linecap="round"/>
    <ellipse cx="32" cy="40" rx="10" ry="5" fill="#ffffff" opacity="0.3"/>
  </svg>`;
}

export function wagonSvg() {
  return `<svg viewBox="0 0 120 70" aria-hidden="true">
    <rect x="18" y="16" width="70" height="28" rx="4" fill="${BIRCH}" stroke="${INK}" stroke-width="3"/>
    <path d="M88 30 H108" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
    <circle cx="36" cy="52" r="10" fill="${OAK}" stroke="${INK}" stroke-width="3"/>
    <circle cx="78" cy="52" r="10" fill="${OAK}" stroke="${INK}" stroke-width="3"/>
    <circle cx="36" cy="52" r="3" fill="${INK}"/>
    <circle cx="78" cy="52" r="3" fill="${INK}"/>
    <path d="M34 24 C40 8 62 8 68 24" fill="${SAGE}" stroke="${INK}" stroke-width="2"/>
  </svg>`;
}

export function upgradeSvg(id) {
  if (id === 'pots') {
    return icon(`
      <path d="M16 28 H32 L28 50 H20 Z" fill="${CLAY}" stroke="${INK}" stroke-width="3"/>
      <path d="M36 28 H52 L48 50 H40 Z" fill="${CLAY}" stroke="${INK}" stroke-width="3"/>
      <path d="M24 28 V16 M44 28 V14" stroke="${SAGE}" stroke-width="3" stroke-linecap="round"/>
    `);
  }
  if (id === 'shelves') {
    return icon(`
      <path d="M12 22 H52 M12 40 H52" stroke="${OAK}" stroke-width="6" stroke-linecap="round"/>
      <path d="M16 16 V50 M48 16 V50" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
      <circle cx="28" cy="16" r="5" fill="${SAGE}"/>
      <circle cx="40" cy="34" r="5" fill="${OCHRE}"/>
    `);
  }
  if (id === 'helper') return mossSvg();
  if (id === 'window') {
    return icon(`
      <path d="M10 26 L32 10 L54 26 V54 H10 Z" fill="${SKY}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M32 12 V54 M12 32 H52" stroke="${INK}" stroke-width="3"/>
    `);
  }
  return wagonSvg();
}

export function neighborDot() {
  return `<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="12" r="6" fill="${SKIN}" stroke="${INK}" stroke-width="2"/><path d="M8 28 Q16 18 24 28" fill="${SAGE}" stroke="${INK}" stroke-width="2"/></svg>`;
}

export function gateArt() {
  return `<svg viewBox="0 0 280 220" aria-hidden="true">
    <ellipse cx="140" cy="196" rx="110" ry="14" fill="${SAGE}" opacity="0.85"/>
    <path d="M36 110 L140 28 L244 110 V184 H36 Z" fill="${SKY}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M140 36 V184 M36 110 H244 M88 78 V184 M192 78 V184" stroke="${INK}" stroke-width="3" opacity="0.85"/>
    <rect x="116" y="128" width="48" height="56" rx="3" fill="${BIRCH}" stroke="${INK}" stroke-width="3"/>
    <circle cx="152" cy="156" r="3" fill="${INK}"/>
    <path d="M70 150 C70 118 110 118 110 150" fill="${SAGE}"/>
    <circle cx="90" cy="112" r="14" fill="${OCHRE}" stroke="${INK}" stroke-width="3"/>
    <circle cx="90" cy="112" r="6" fill="${OAK}"/>
  </svg>`;
}
