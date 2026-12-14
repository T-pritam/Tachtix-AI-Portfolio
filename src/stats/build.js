// The numbers band: every number is built from tiles. When the row scrolls in, tiles fly in
// from depth and lock into a 0, then the number counts up, the tiles sliding from one value to
// the next and slowing as it nears the real figure. Once a number has settled, one of its tiles
// turns 45° and becomes terracotta: the brand's "turn". Moving the pointer over the numbers
// flips the tiles it passes; each flips once and settles until the pointer leaves it.
// One WebGL canvas covers the whole row; each number is drawn where its text slot sits.
import {
  C, TILE, clamp01, easeOut, easeInOut, fontReady, sampleText, createStage, createTiles, place,
  dispose, createLoop, onResize, mulberry,
} from './tiles.js';

const FLY = 1.15; // seconds each tile takes to land
const FLIP = 0.65;
const STAGGER = 0.3; // seconds between numbers
const COUNT = 1.7; // seconds the count takes, from 0 to the figure
const MOVE = 0.26; // seconds a tile takes to slide from one value to the next
const MAX_STEPS = 16; // big figures count in jumps so every step is still readable

// The values shown on the way up: every number for small figures, even jumps for big ones.
const steps = (n) => {
  const k = Math.min(n, MAX_STEPS);
  return Array.from({ length: k + 1 }, (_, i) => Math.round((n * i) / k));
};

export async function mount(row, { reduced = false } = {}) {
  const canvas = row.querySelector('canvas');
  const slots = [...row.querySelectorAll('.stat__num')];
  await fontReady();
  const stage = createStage(canvas);

  let mesh = null;
  let tiles = [];
  let groups = []; // per number: { turnIdx, turnAt, pitch, countAt, times, frames, done }
  let startAt = 0;
  let started = reduced;
  const pointer = { x: 1e6, y: 1e6 };
  const tint = C.ink.clone();

  const build = () => {
    const box = row.getBoundingClientRect();
    if (!box.width || !box.height) return;
    stage.resize(box.width, box.height);
    const W = box.width;
    const H = box.height;
    const rnd = mulberry(9);
    tiles = [];
    groups = [];
    slots.forEach((slot, g) => {
      const r = slot.getBoundingClientRect();
      const value = Number(slot.dataset.value);
      // Fit the final number to its slot: by height first, then by width for wide numbers.
      let cap = r.height * 0.94;
      let pitch = Math.max(4, Math.round(cap / 15));
      let s = sampleText(String(value), cap, pitch);
      if (s.width > r.width) {
        cap *= r.width / s.width;
        pitch = Math.max(4, Math.round(cap / 15));
        s = sampleText(String(value), cap, pitch);
      }
      // Every value on the way up, at the same size, left-aligned in the slot and vertically
      // centred; coordinates relative to the row centre. Cells are sorted left to right so a
      // tile keeps roughly the same part of the number from one value to the next.
      const left = r.left - box.left - W / 2 - pitch * 0.5;
      const oy = H / 2 - (r.top - box.top + r.height / 2);
      const seq = reduced ? [value] : steps(value);
      const frames = seq.map((v) => {
        const f = v === value ? s : sampleText(String(v), cap, pitch);
        return f.cells
          .map((c) => ({ x: c.x + left + f.width / 2, y: c.y + oy, col: c.col, row: c.row }))
          .sort((a, b) => a.col - b.col || b.y - a.y);
      });
      const size = Math.max(...frames.map((f) => f.length));
      // A tile's spot in each frame; tiles beyond a frame's count shrink away on a spot it uses.
      const spot = (f, i) => {
        const cells = frames[f];
        const on = i < cells.length;
        const c = on ? cells[i] : cells[Math.floor((i / size) * cells.length)];
        return { x: c.x, y: c.y, on };
      };

      const first = tiles.length;
      const firstCells = frames[0];
      for (let i = 0; i < size; i++) {
        const a = spot(0, i);
        const col = i < firstCells.length ? firstCells[i].col : 0;
        tiles.push({
          g,
          i,
          tx: a.x,
          ty: a.y,
          sx: a.x + (rnd() - 0.5) * r.width * 1.6,
          sy: a.y + (rnd() - 0.2) * H * 1.6,
          sz: 400 + rnd() * 900,
          rx: (rnd() - 0.5) * Math.PI * 3,
          ry: (rnd() - 0.5) * Math.PI * 3,
          rz: (rnd() - 0.5) * Math.PI * 2,
          delay: g * STAGGER + rnd() * 0.45 + (col / Math.max(1, s.cols)) * 0.35,
          flipAt: -1,
          armed: true,
        });
      }
      let last = 0;
      for (let i = first; i < tiles.length; i++) last = Math.max(last, tiles[i].delay);
      const countAt = last + FLY + 0.1;
      // Step k shows at countAt + times[k]; the gaps widen towards the end, like a counter settling.
      const n = frames.length - 1;
      const times = frames.map((_, k) => (n ? COUNT * Math.pow(k / n, 1.6) : 0));
      // The turned tile: the top-right-most tile of the final number, where it sits in the mark.
      let turnIdx = first;
      let best = -Infinity;
      for (let i = first; i < tiles.length; i++) {
        const p = spot(n, i - first);
        if (p.on && p.x + p.y * 1.4 > best) { best = p.x + p.y * 1.4; turnIdx = i; }
      }
      groups.push({ turnIdx, turnAt: countAt + times[n] + MOVE + 0.15, pitch, countAt, times, spot, n });
    });
    dispose(mesh);
    mesh = createTiles(tiles.length);
    stage.scene.add(mesh);
    row.classList.add('is-live');
    frame(performance.now());
  };

  // Where a tile sits during the count: sliding from the previous value's spot to the current one.
  const counted = (grp, i, t) => {
    const c = t - grp.countAt;
    let k = 0;
    while (k < grp.n && c >= grp.times[k + 1]) k++;
    const to = grp.spot(k, i);
    if (k === 0) return { x: to.x, y: to.y, vis: to.on ? 1 : 0, settled: grp.n === 0 };
    const from = grp.spot(k - 1, i);
    const f = easeOut(clamp01((c - grp.times[k]) / MOVE));
    return {
      x: from.x + (to.x - from.x) * f,
      y: from.y + (to.y - from.y) * f,
      vis: (from.on ? 1 : 0) + ((to.on ? 1 : 0) - (from.on ? 1 : 0)) * f,
      settled: k === grp.n && f >= 1,
    };
  };

  const frame = (now) => {
    if (!mesh) return;
    if (started && !startAt) startAt = now;
    const t = reduced ? 1e3 : started ? (now - startAt) / 1000 : 0;
    const turns = groups.map((g) => easeInOut(clamp01((t - g.turnAt) / 0.3)));
    tiles.forEach((d, i) => {
      const grp = groups[d.g];
      const { pitch, turnIdx } = grp;
      const at = counted(grp, d.i, t);
      const p = easeOut(clamp01((t - d.delay) / FLY));
      const q = 1 - p;
      let x = d.sx + (at.x - d.sx) * p;
      let y = d.sy + (at.y - d.sy) * p;
      let z = d.sz * q;
      let ry = d.ry * q;
      let rz = d.rz * q;
      let s = pitch * TILE * at.vis;

      // Pointer flips: once per pass, only after the number has finished counting.
      if (!reduced && at.settled && p >= 1) {
        const near = Math.hypot(at.x - pointer.x, at.y - pointer.y) < Math.max(28, pitch * 2.6);
        if (near && d.armed && d.flipAt < 0) {
          d.flipAt = now;
          d.armed = false;
        }
        if (!near) d.armed = true;
      }
      if (d.flipAt >= 0) {
        const f = clamp01((now - d.flipAt) / (FLIP * 1000));
        ry += easeInOut(f) * Math.PI;
        z += Math.sin(f * Math.PI) * pitch * 2.2;
        if (f >= 1) d.flipAt = -1;
      }

      if (i === turnIdx) {
        const turn = turns[d.g];
        rz += (turn * Math.PI) / 4;
        s *= 1 - turn * 0.125; // the turned tile is 3.5 units, not 4
        x += turn * pitch * 0.12;
        y += turn * pitch * 0.12;
        mesh.setColorAt(i, tint.copy(C.ink).lerp(C.terra, turn));
      }
      place(mesh, i, x, y, z, d.rx * q, ry, rz, s);
    });
    mesh.instanceColor.needsUpdate = true;
    mesh.instanceMatrix.needsUpdate = true;
    stage.render();
  };

  row.addEventListener('pointermove', (e) => {
    const r = row.getBoundingClientRect();
    pointer.x = e.clientX - r.left - r.width / 2;
    pointer.y = r.height / 2 - (e.clientY - r.top);
  }, { passive: true });
  row.addEventListener('pointerleave', () => { pointer.x = pointer.y = 1e6; });

  const loop = createLoop(row, frame, {
    reduced,
    onVisible: (e) => { if (e.intersectionRatio >= 0.35) started = true; },
  });
  onResize(row, () => { build(); loop.kick(); });
  build();
}
