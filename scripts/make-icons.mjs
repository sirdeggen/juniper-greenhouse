// Draws the icon in the game's own block-print style from the same art code the game uses, writes
// public/icon-source.svg and public/favicon.svg, and renders the PNG icons when sharp can be found
// (import('sharp') or the path in $SHARP_PATH); otherwise the committed PNGs are kept.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { P, defs } from '../src/games/juniper-greenhouse/art/paint.js';
import { repeatDef, acanthus, flower8, bird } from '../src/games/juniper-greenhouse/art/motifs.js';

const root = path.resolve(import.meta.dirname, '..');
const arch = 'M 96 470 V 230 C 96 120 190 70 256 40 C 322 70 416 120 416 230 V 470';
function art(scale = 1) {
  return `<g transform="translate(256 256) scale(${scale}) translate(-256 -256)">
<path d="${arch}" fill="${P.sage}" opacity=".35"/>
<path d="${arch}" fill="none" stroke="${P.iron}" stroke-width="30" stroke-linejoin="round"/>
<path d="${arch}" transform="translate(-9 0)" fill="none" stroke="${P.cream}" stroke-width="3" opacity=".8"/>
<path d="${arch}" transform="translate(13 2) scale(.94 .96)" fill="none" stroke="${P.gold}" stroke-width="5" stroke-dasharray="2 14" stroke-linecap="round"/>
<path d="M 256 42 V 470" stroke="${P.iron}" stroke-width="8"/>
${acanthus(250, 400, 150, -118, 'olive')}${acanthus(262, 400, 150, -62, 'oliveLt')}
<path d="M 200 392 L 212 456 H 300 L 312 392 Z" fill="${P.rust}" stroke="${P.ink}" stroke-width="5"/><rect x="190" y="372" width="132" height="30" fill="${P.rust}" stroke="${P.ink}" stroke-width="5"/><path d="M 190 387 H 322" stroke="${P.gold}" stroke-width="9"/>
${flower8(256, 178, 56, { ink: 'madder', heart: 'gold' })}
${bird(366, 70, 1.05, true)}
</g>`;
}
const svg = (scale = 1) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">${defs()}<defs>${repeatDef('r', 'wall', 128, 160)}</defs><rect width="512" height="512" fill="${P.indigo}"/><rect width="512" height="512" fill="url(#r)"/><rect width="512" height="512" fill="${P.indigo}" opacity=".45"/>${art(scale)}</svg>`;
const fav = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="${P.indigo}"/><path d="M 12 58 V 30 C 12 16 24 10 32 6 C 40 10 52 16 52 30 V 58" fill="none" stroke="${P.iron}" stroke-width="5"/><path d="M 12 58 V 30 C 12 16 24 10 32 6 C 40 10 52 16 52 30 V 58" fill="none" stroke="${P.gold}" stroke-width="1.4" stroke-dasharray="1 4" transform="translate(2 2) scale(.94)"/><path d="M 32 52 C 22 44 20 34 24 28 C 30 32 33 40 32 52 Z M 32 52 C 42 44 44 34 40 28 C 34 32 31 40 32 52 Z" fill="${P.olive}" stroke="${P.ink}" stroke-width="1.5"/><circle cx="32" cy="24" r="8" fill="${P.madder}" stroke="${P.ink}" stroke-width="1.5"/><circle cx="32" cy="24" r="3" fill="${P.gold}"/></svg>`;
fs.writeFileSync(path.join(root, 'public/icon-source.svg'), svg(1));
fs.writeFileSync(path.join(root, 'public/favicon.svg'), fav);

let sharp = null;
try { sharp = (await import('sharp')).default; } catch { /* try the path */ }
if (!sharp && process.env.SHARP_PATH) { try { sharp = (await import(pathToFileURL(process.env.SHARP_PATH).href)).default; } catch { /* no sharp */ } }
if (!sharp) { console.log('sharp was not found: kept the committed PNG icons. Set SHARP_PATH to render them.'); process.exit(0); }
const out = (f, size, s) => sharp(Buffer.from(svg(s))).resize(size, size).png().toFile(path.join(root, f));
await out('public/icons/icon-192.png', 192, 1);
await out('public/icons/icon-512.png', 512, 1);
await out('public/icons/icon-maskable-512.png', 512, 0.78);
await out('public/apple-touch-icon.png', 180, 0.9);
console.log('icons written');
