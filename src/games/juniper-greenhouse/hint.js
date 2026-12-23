// The help ladder reads only stored solutions; nothing is searched while she plays.
//   1 look here (a halo), 2 a shadow of one piece, 3 Sorrel shows the rest.
// A step is { id, value } in the flat view of judge.flatten: the piece that goes next.
import { solutionsOf, flatten, byId } from './judge.js';

const cache = new Map();
const flatSolutions = (p) => {
  if (!cache.has(p.id)) cache.set(p.id, solutionsOf(p).map((s) => flatten(p, s)));
  return cache.get(p.id);
};

/** The stored solution that shares most with what she has, and what is still missing from it. */
export function bestSolution(p, placed) {
  const cur = flatten(p, placed);
  let best = null; let score = -1;
  for (const sol of flatSolutions(p)) {
    let s = 0;
    for (const [k, v] of Object.entries(cur)) if (sol[k] === v) s += 1;
    // pieces that sit in no part of this solution count against it
    for (const k of Object.keys(cur)) if (!(k in sol)) s -= 0.01;
    if (s > score) { score = s; best = sol; }
  }
  return { sol: best || {}, cur };
}

/** The next piece to place, in the order the stored solution lists them (routes keep their order). */
export function nextStep(p, placed) {
  const { sol, cur } = bestSolution(p, placed);
  const ids = Object.keys(sol);
  if (p.kind === 'meadow' || p.kind === 'bloom') {
    ids.sort((a, b) => (a.startsWith('m:') ? -1 : 0) - (b.startsWith('m:') ? -1 : 0));
  }
  for (const id of ids) if (cur[id] !== sol[id]) return { id, value: sol[id], solution: sol };
  return null;
}

/** All the steps still missing, in order. */
export function allSteps(p, placed) {
  const { sol, cur } = bestSolution(p, placed);
  return Object.keys(sol).filter((id) => cur[id] !== sol[id]).map((id) => ({ id, value: sol[id] }));
}

/** Pieces she has put down that no stored solution uses: they get a soft halo at level 2. */
export function inTheWay(p, placed) {
  const { sol, cur } = bestSolution(p, placed);
  return Object.keys(cur).filter((id) => !(id in sol));
}

export const puzzleOf = byId;

/**
 * A route she drew that leaves the stored one: the next true move is to take a stop back, not to add one.
 * (A step for stop i is only an addition when her route has exactly i stops.)
 */
export function needsUndo(p, placed, step) {
  if (!step || (p.kind !== 'meadow' && p.kind !== 'bloom') || step.id.startsWith('m:')) return false;
  const [v, i] = step.id.split(':');
  const len = p.kind === 'meadow' ? placed.route.length : (placed.routes[v] || []).length;
  return Number(i) < len;
}
