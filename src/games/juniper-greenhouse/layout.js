/** Tap sizes for an iPad, portrait and landscape, including the home-indicator inset. */

export const MIN_TAP = 84;
export const BAR = 84;

export const IPAD_VIEWS = [
  [1024, 768, { top: 0, right: 0, bottom: 0, left: 0 }],
  [768, 1024, { top: 0, right: 0, bottom: 0, left: 0 }],
  [1024, 768, { top: 24, right: 0, bottom: 21, left: 0 }],
  [768, 1024, { top: 47, right: 0, bottom: 34, left: 0 }],
  [744, 1133, { top: 24, right: 0, bottom: 20, left: 0 }],
  [1133, 744, { top: 24, right: 0, bottom: 20, left: 0 }],
  [1366, 1024, { top: 24, right: 0, bottom: 20, left: 0 }],
  [1024, 1366, { top: 24, right: 0, bottom: 20, left: 0 }],
];

/**
 * Five price coins, the seed row, and the open-door tap.
 * The narrow portrait iPad still leaves each one larger than a small hand.
 */
export function controlBox(width, height, insets = {}) {
  const landscape = width > height;
  const padX = 28;
  const padY = 20;
  const gap = 8;
  const innerW = width - (insets.left || 0) - (insets.right || 0) - padX;
  const innerH = height - (insets.top || 0) - (insets.bottom || 0) - padY - BAR;
  const coin = (innerW - gap * 4) / 5;
  const price = coin;
  const step = landscape ? Math.min(innerH * 0.42, 220) : Math.min(innerW / 3, innerH * 0.28);
  const play = Math.min(innerW, innerH) * 0.42;
  return { coin, price, step, play, bar: BAR, landscape };
}
