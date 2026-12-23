// The five carved printing blocks and a whole print as an svg. A print is { g, m: [[block, x, y, rot, flip, ink]] }.
import { P, INK, f, defs } from './paint.js';
import { acanthus, flower8, bird, berries, tendril } from './motifs.js';
import { TILE, copies, GROUNDS } from '../pattern.js';

export const GROUND_COL = [P.indigo, P.madderDk, P.oliveDk, P.cream];
export const INK_KEYS = ['indigo', 'madder', 'olive', 'gold'];
export const INK_COL = [P.indigo2, P.madder, P.olive, P.gold];
const CREAM_GROUND = 3;

/** One block, centred on (0,0), about 150 units wide. */
export function blockArt(b, ink = 0, ground = 0) {
  const k = INK_KEYS[ink];
  const inkName = ground === CREAM_GROUND && k === 'indigo' ? 'indigoDeep' : k;
  if (b === 0) return acanthus(-50, 0, 110, 0, inkName === 'gold' ? 'gold' : inkName);
  if (b === 1) return flower8(0, 0, 52, { ink: inkName === 'gold' ? 'madder' : inkName, heart: inkName === 'gold' ? 'cream' : 'gold' });
  if (b === 2) return bird(0, 6, 1.2, false, { body: inkName === 'gold' ? 'madder' : inkName });
  if (b === 3) return berries(0, 0, 1.6, inkName === 'gold' ? 'madder' : inkName);
  return tendril(-50, 20, 110, -20, { ground: GROUND_COL[ground], w: 5 });
}
export function motifSvg([b, x, y, r, fl, ink], ground) {
  return copies(x, y).map(([cx, cy]) => `<g transform="translate(${f(cx)} ${f(cy)}) rotate(${r * 45}) scale(${fl ? -1 : 1} 1)">${blockArt(b, ink, ground)}</g>`).join('');
}
/** The print as a square svg of side `size`; around=true draws neighbours faintly so the repeat shows. */
export function printSvg(pr, size, { around = false, id = 'pr' } = {}) {
  const pad = around ? TILE * 0.18 : 0; const vb = TILE + 2 * pad;
  const tile = `<rect x="0" y="0" width="${TILE}" height="${TILE}" fill="${GROUND_COL[pr.g]}"/>${pr.m.map((m) => motifSvg(m, pr.g)).join('')}`;
  let inner = '';
  if (around) inner += `<rect x="${-pad}" y="${-pad}" width="${vb}" height="${vb}" fill="${GROUND_COL[pr.g]}"/>`;
  if (around) { for (const dx of [-1, 0, 1]) for (const dy of [-1, 0, 1]) inner += `<g transform="translate(${dx * TILE} ${dy * TILE})" opacity="${dx || dy ? 0.5 : 1}">${tile}</g>`; }
  else inner = tile;
  return `<svg viewBox="${-pad} ${-pad} ${vb} ${vb}" width="100%" height="100%" aria-hidden="true"><defs><clipPath id="${id}c"><rect x="${-pad}" y="${-pad}" width="${vb}" height="${vb}"/></clipPath></defs><g clip-path="url(#${id}c)">${inner}</g>${around ? `<rect x="0" y="0" width="${TILE}" height="${TILE}" fill="none" stroke="${P.gold}" stroke-width="4" stroke-dasharray="3 12" stroke-linecap="round"/>` : ''}</svg>`;
}
void [INK, defs, GROUNDS];
