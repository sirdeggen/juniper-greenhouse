import { meta } from './juniper-greenhouse/meta.js';

export const games = [
  { ...meta, load: () => import('./juniper-greenhouse/game.js') },
];
