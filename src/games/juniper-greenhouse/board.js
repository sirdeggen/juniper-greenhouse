// Drag and tap-tap for every puzzle. One controller listens on the screen with Pointer Events (a mouse
// works exactly like a finger). A piece is any element with data-piece; a place is any element with
// data-target. A press that moves further than a few pixels lifts the piece; a press that does not
// selects it, and the next tap on a place puts it there. Rejected pieces glide home. Nothing here
// knows a puzzle: the kind says what is accepted.
const SLOP = 8;
const HOLD_MS = 900; // a slow deliberate press is not a lift: only a real hold takes a piece back, and a ring shows it coming

export function createDnd(root, { accept, onDrop, onTap, onTapTarget, onLift, onSelect, snap = 0.7, lift = 10 } = {}) {
  let active = null; let selected = null; let hold = null;

  function targetsNear(x, y) {
    const out = [];
    for (const t of root.querySelectorAll('[data-target]')) {
      if (t.dataset.off === '1') continue;
      const r = t.getBoundingClientRect();
      if (!r.width) continue;
      const cx = r.left + r.width / 2; const cy = r.top + r.height / 2;
      const inside = x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
      const d = Math.hypot(x - cx, y - cy);
      const reach = snap * Math.max(r.width, r.height);
      if (inside || d <= reach) out.push({ el: t, id: t.dataset.target, d: inside ? d * 0.5 : d });
    }
    return out.sort((a, b) => a.d - b.d);
  }
  function setSelected(el) {
    if (selected && selected !== el) selected.classList.remove('is-selected');
    selected = el || null;
    if (selected) selected.classList.add('is-selected');
    onSelect?.(selected ? { id: selected.dataset.piece, from: selected.dataset.from } : null);
  }
  function glide(el) {
    el.style.transition = 'transform 180ms cubic-bezier(.3,.7,.3,1)';
    el.style.transform = '';
    el.classList.remove('is-lifted');
    setTimeout(() => { el.style.transition = ''; el.style.zIndex = ''; }, 200);
  }
  const clearOver = () => root.querySelectorAll('.is-over').forEach((n) => n.classList.remove('is-over'));

  function down(e) {
    if (e.button > 0) return;
    if (active && e.pointerId !== active.id) return; // a second finger never takes over a lifted piece
    const piece = e.target.closest?.('[data-piece]');
    const tgt = e.target.closest?.('[data-target]');
    if (!piece) {
      active = tgt ? { kind: 'target', tgt, x: e.clientX, y: e.clientY, id: e.pointerId } : null;
      return;
    }
    if (piece.dataset.locked === '1') return;
    active = { kind: 'piece', el: piece, x: e.clientX, y: e.clientY, id: e.pointerId, moved: false, pid: piece.dataset.piece, from: piece.dataset.from };
    if (active.from !== 'tray') { piece.classList.add('holding'); }
    if (active.from !== 'tray') hold = setTimeout(() => { if (active && !active.moved) { active.long = true; onLift?.(active.pid, active.from, true); } }, HOLD_MS);
  }
  function move(e) {
    if (!active || active.kind !== 'piece' || e.pointerId !== active.id) return;
    const dx = e.clientX - active.x; const dy = e.clientY - active.y;
    if (!active.moved && Math.hypot(dx, dy) < SLOP) return;
    if (!active.moved) {
      active.moved = true; clearTimeout(hold); active.el.classList.remove('holding');
      active.el.classList.add('is-lifted'); active.el.style.zIndex = '70'; active.el.style.transition = 'none';
      try { active.el.setPointerCapture?.(e.pointerId); } catch { /* a mouse has nothing to capture */ }
      onLift?.(active.pid, active.from, false);
    }
    active.el.style.transform = `translate(${dx}px, ${dy - lift}px) scale(1.08)`;
    const near = targetsNear(e.clientX, e.clientY - lift)[0];
    clearOver();
    if (near && accept?.(active.pid, near.id, active.from, true)) near.el.classList.add('is-over');
  }
  function up(e) {
    clearTimeout(hold); root.querySelectorAll('.holding').forEach((n) => n.classList.remove('holding'));
    if (!active || e.pointerId !== active.id) return;
    const a = active; active = null; clearOver();
    if (a.kind === 'target') {
      if (Math.hypot(e.clientX - a.x, e.clientY - a.y) > SLOP * 2) return;
      const id = a.tgt.dataset.target;
      if (selected) {
        const sel = selected; setSelected(null);
        if (accept?.(sel.dataset.piece, id, sel.dataset.from, false)) onDrop?.(sel.dataset.piece, sel.dataset.from, id, { how: 'tap', x: e.clientX, y: e.clientY });
        else onTapTarget?.(id);
      } else onTapTarget?.(id, null, { x: e.clientX, y: e.clientY });
      return;
    }
    if (!a.moved) {
      if (a.long) return;
      if (a.from !== 'tray' && onTap?.(a.pid, a.from)) return;
      if (selected === a.el) { setSelected(null); return; }
      if (selected && a.from !== 'tray') {
        const sel = selected; setSelected(null);
        if (accept?.(sel.dataset.piece, a.from, sel.dataset.from, false)) onDrop?.(sel.dataset.piece, sel.dataset.from, a.from, { how: 'tap' });
        else onTapTarget?.(a.from);
        return;
      }
      setSelected(a.el);
      return;
    }
    const near = targetsNear(e.clientX, e.clientY - lift)[0];
    setSelected(null);
    if (near && accept?.(a.pid, near.id, a.from, false)) {
      a.el.classList.remove('is-lifted'); a.el.style.transition = '';
      const ok = onDrop?.(a.pid, a.from, near.id, { how: 'drag', x: e.clientX, y: e.clientY - lift });
      a.el.style.transform = ''; a.el.style.zIndex = '';
      void ok;
      return;
    }
    // let go on nothing: a placed piece goes back to the tray; a tray piece glides home
    if (!near && a.from !== 'tray' && accept?.(a.pid, 'tray', a.from, false)) { onDrop?.(a.pid, a.from, 'tray', { how: 'drag' }); return; }
    onTapTarget?.(null, near?.id);
    glide(a.el);
  }
  function cancel(e) {
    if (e && active && e.pointerId !== undefined && e.pointerId !== active.id) return;
    clearTimeout(hold); root.querySelectorAll('.holding').forEach((n) => n.classList.remove('holding'));
    if (active?.el && active.moved) glide(active.el);
    active = null; clearOver();
  }
  root.addEventListener('pointerdown', down);
  root.addEventListener('pointermove', move);
  root.addEventListener('pointerup', up);
  root.addEventListener('pointercancel', cancel);
  root.addEventListener('lostpointercapture', cancel);
  return {
    clearSelection: () => setSelected(null),
    get selected() { return selected ? { id: selected.dataset.piece, from: selected.dataset.from } : null; },
    destroy() {
      root.removeEventListener('pointerdown', down); root.removeEventListener('pointermove', move);
      root.removeEventListener('pointerup', up); root.removeEventListener('pointercancel', cancel); root.removeEventListener('lostpointercapture', cancel);
    },
  };
}
