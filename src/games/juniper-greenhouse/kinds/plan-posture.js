import { checkPlan } from '../rules/plan.js';
const MAP = { shaded: 'pale', sunburn: 'scorched', thirsty: 'droop', soggy: 'soggy', ground: 'happy', 'no bees': 'happy' };
/** Each placed plant's body language from the rules. Pure. */
export function postureMap(p, placed) {
  const out = {};
  for (const [k, why] of checkPlan(p.bed, placed, true)) if (!out[k] || why !== 'no bees') out[k] = MAP[why] || 'happy';
  return out;
}
