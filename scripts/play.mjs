// The play script the acceptance gate runs: a person's hands, through real pointer input.
// It makes and keeps a pattern in Free play before Begin (it must survive a reload), plays the first bean and
// two pages, turns the screen while a mended page is open (the next page must be playable, not frozen), proves
// Continue after a reload in the middle of a page, and proves that New game asks first, starts again and still
// keeps the kept pattern. It never presses Home.
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

export async function play({ page, shot, reload, assert, tap, drag, viewport }) {
  const T = (what, arg) => page.evaluate(([w, a]) => { const t = window.__sparkleTest; return w === 'state' ? t.state() : w === 'rects' ? t.rects() : w === 'next' ? t.next() : t[w](a); }, [what, arg]);
  const centre = (r) => ({ x: Math.round(r.x + r.w / 2), y: Math.round(r.y + r.h / 2) });
  async function until(test, what, ms = 12000) {
    const t0 = Date.now();
    for (;;) {
      const v = await test();
      if (v) return v;
      if (Date.now() - t0 > ms) throw new Error(`timed out waiting for ${what}`);
      await wait(120);
    }
  }
  const onScreen = (name) => until(async () => { const s = await T('state'); return !s.busy && s.screen === name && s; }, `the ${name} screen`);
  const pressRect = async (name) => { const r = await until(async () => (await T('rects'))[name], `the ${name} button`); await wait(280); await tap(...Object.values(centre(r))); };
  const act = async () => {
    const a = await T('next');
    if (!a) { await wait(250); return null; }
    if (a.type === 'tap') await tap(a.from.x, a.from.y); else await drag(a.from.x, a.from.y, a.to.x, a.to.y);
    await wait(300);
    return a;
  };
  /** do whatever the next step is until puzzle `id` is solved and its mended page has been closed */
  async function solve(id, tag) {
    let shotDone = false;
    for (let n = 0; n < 60; n++) {
      const s = await T('state');
      if (s.solved.includes(id) && s.puzzleId !== id && s.screen !== 'chapter') return;
      if (s.solved.includes(id) && s.screen === 'rest') return;
      const a = await T('next');
      if (a?.label === 'go' && tag && !shotDone) { await wait(1700); await shot(tag); shotDone = true; }
      await act();
    }
    throw new Error(`could not finish ${id}`);
  }

  // Free play comes first: a kept pattern is hers before the story begins, and must survive a reload
  const s0 = await onScreen('title');
  assert(s0.started === false, 'a fresh game shows Begin');
  await pressRect('freePlay');
  await onScreen('pattern');
  const rr = await T('rects');
  await wait(300);
  await drag(...Object.values(centre(rr['block-leaf'])), ...Object.values(centre(rr.cloth)));
  await wait(300);
  await pressRect('keep');
  await wait(300);
  assert(((await T('state')).saved?.prints || []).length === 1, 'the kept pattern is saved before Begin');
  await pressRect('close');
  await onScreen('title');
  await reload();
  await onScreen('title');
  assert(((await T('state')).saved?.prints || []).length === 1, 'the kept pattern survives a reload before Begin');

  // title -> opening -> chapter card -> the first bean
  await pressRect('begin');
  await onScreen('opening');
  await wait(500); await shot('opening');
  await pressRect('skip');
  await until(async () => { const s = await T('state'); return s.screen === 'chapter' || s.screen === 'puzzle'; }, 'the chapter card');
  await until(async () => { const s = await T('state'); if (s.screen === 'chapter') { await act(); } return !s.busy && s.screen === 'puzzle' && s; }, 'the first puzzle', 20000);
  await wait(500);
  assert((await T('state')).puzzleId === 'p00', 'the first puzzle is the first bean');
  await shot('prologue');
  await solve('p00', 'p00-mended');
  await onScreen('puzzle');
  assert((await T('state')).puzzleId === 'p01', 'the first page comes after the first bean');
  await solve('p01', 'p01');
  await onScreen('puzzle');
  // turn the screen while page two's mended card is open: the next page opens and can be played
  const flipTo = { width: viewport?.height ?? 768, height: viewport?.width ?? 1024 };
  for (let n = 0; n < 60; n++) { const a = await T('next'); if (a?.label === 'go') break; await act(); }
  await wait(1700); await shot('p02');
  await page.setViewportSize(flipTo);
  await until(async () => { const q = await T('state'); return q.screen === 'puzzle' && q.puzzleId === 'p03' && !q.busy && q; }, 'the next page after turning the screen', 20000);
  await wait(300); await shot('turned');
  await page.setViewportSize({ width: viewport?.width ?? 1024, height: viewport?.height ?? 768 });
  await until(async () => { const q = await T('state'); return q.screen === 'puzzle' && q.puzzleId === 'p03' && !q.busy && q; }, 'the page after turning back', 20000);
  assert((await T('state')).solved.includes('p02'), 'page two stays mended');
  await onScreen('puzzle');
  await wait(400);

  // a reload in the middle of page three keeps both placements
  let s = await T('state');
  assert(s.puzzleId === 'p03', 'page three is next');
  for (let n = 0; n < 12 && (await T('state')).placed < 2; n++) await act();
  s = await T('state');
  assert(s.placed === 2, `two plants placed, found ${s.placed}`);
  await wait(300);
  await reload();
  await onScreen('title');
  const r1 = await T('rects');
  assert(r1.continue, 'Continue is offered after a reload');
  await wait(300);
  await tap(...Object.values(centre(r1.continue)));
  await until(async () => { const q = await T('state'); return !q.busy && q.screen === 'puzzle' && q; }, 'the restored puzzle', 20000);
  s = await T('state');
  assert(s.puzzleId === 'p03' && s.placed === 2, `the puzzle is restored with its pieces (${s.puzzleId}, ${s.placed})`);
  await wait(600);
  await shot('restored');

  // New game asks once, then starts again
  await reload();
  await onScreen('title');
  await pressRect('newGame');
  await onScreen('confirm');
  const r2 = await T('rects');
  assert(r2.yes && r2.no, 'the question has a yes and a no');
  assert((await T('state')).started === true, 'nothing is replaced before she answers');
  await pressRect('no');
  await onScreen('title');
  assert((await T('state')).started === true, 'No keeps the garden');
  await pressRect('newGame');
  await onScreen('confirm');
  await pressRect('yes');
  await onScreen('title');
  s = await T('state');
  assert(s.solved.length === 0 && s.started === false, 'New game puts the old garden away');
  assert((s.saved?.prints || []).length === 1, 'New game keeps the pattern she kept');
  await shot('new-game');
  return { solved: 2, continued: true, reset: true };
}
