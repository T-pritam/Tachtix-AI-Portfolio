// The numbers band: every number is built from tiles. When the row scrolls in, tiles fly in
// from depth and lock into each number, left to right. Once a number has settled, one of its
// tiles turns 45° and becomes terracotta: the brand's "turn". Moving the pointer over the
// numbers flips the tiles it passes; each flips once and settles until the pointer leaves it.
// One WebGL canvas covers the whole row; each number is drawn where its text slot sits.
import {
  C, TILE, clamp01, easeOut, easeInOut, fontReady, sampleText, createStage, createTiles, place,
  dispose, createLoop, onResize, mulberry,
} from './tiles.js';
import { Color } from 'three';

const FLY = 1.15; // seconds each tile takes to land
const FLIP = 0.65;
const STAGGER = 0.3; // seconds between numbers

// `ink` and `turn` recolour the tiles for dark pages (the design concepts); defaults are the brand's.
export async function mount(row, { reduced = false, ink, turn } = {}) {
  const base = ink ? new Color(ink) : C.ink;
  const hot = turn ? new Color(turn) : C.terra;
  const canvas = row.querySelector('canvas');
  const slots = [...row.querySelectorAll('.stat__num')];
  await fontReady();
  const stage = createStage(canvas);

  let mesh = null;
  let tiles = [];
  let groups = []; // per number: { turnIdx, turnAt, pitch }
  let startAt = 0;
  let started = reduced;
  const pointer = { x: 1e6, y: 1e6 };
  const tint = base.clone();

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
      const text = slot.dataset.value;
      // Fit the number to its slot: by height first, then by width for wide numbers.
      let cap = r.height * 0.94;
      let pitch = Math.max(4, Math.round(cap / 15));
      let s = sampleText(text, cap, pitch);
      if (s.width > r.width) {
        cap *= r.width / s.width;
        pitch = Math.max(4, Math.round(cap / 15));
        s = sampleText(text, cap, pitch);
      }
      // Left-aligned in the slot, vertically centred; coordinates relative to the row centre.
      const ox = r.left - box.left - W / 2 + s.width / 2 - pitch * 0.5;
      const oy = H / 2 - (r.top - box.top + r.height / 2);
      const first = tiles.length;
      s.cells.forEach((c) => {
        const tx = c.x + ox;
        const ty = c.y + oy;
        tiles.push({
          g,
          tx,
          ty,
          sx: tx + (rnd() - 0.5) * r.width * 1.6,
          sy: ty + (rnd() - 0.2) * H * 1.6,
          sz: 400 + rnd() * 900,
          rx: (rnd() - 0.5) * Math.PI * 3,
          ry: (rnd() - 0.5) * Math.PI * 3,
          rz: (rnd() - 0.5) * Math.PI * 2,
          delay: g * STAGGER + rnd() * 0.45 + (c.col / s.cols) * 0.35,
          flipAt: -1,
          armed: true,
        });
      });
      // The turned tile: the top-right-most tile of the number, where it sits in the mark.
      let turnIdx = first;
      for (let i = first; i < tiles.length; i++) {
        if (tiles[i].tx + tiles[i].ty * 1.4 > tiles[turnIdx].tx + tiles[turnIdx].ty * 1.4) turnIdx = i;
      }
      let last = 0;
      for (let i = first; i < tiles.length; i++) last = Math.max(last, tiles[i].delay);
      groups.push({ turnIdx, turnAt: last + FLY + 0.2, pitch });
    });
    dispose(mesh);
    mesh = createTiles(tiles.length);
    if (base !== C.ink) for (let i = 0; i < tiles.length; i++) mesh.setColorAt(i, base);
    stage.scene.add(mesh);
    row.classList.add('is-live');
    frame(performance.now());
  };

  const frame = (now) => {
    if (!mesh) return;
    if (started && !startAt) startAt = now;
    const t = reduced ? 1e3 : started ? (now - startAt) / 1000 : 0;
    const turns = groups.map((g) => easeInOut(clamp01((t - g.turnAt) / 0.3)));
    tiles.forEach((d, i) => {
      const { pitch, turnIdx } = groups[d.g];
      const p = easeOut(clamp01((t - d.delay) / FLY));
      const q = 1 - p;
      let x = d.sx + (d.tx - d.sx) * p;
      let y = d.sy + (d.ty - d.sy) * p;
      let z = d.sz * q;
      let ry = d.ry * q;
      let rz = d.rz * q;
      let s = pitch * TILE;

      // Pointer flips: once per pass, only after the tile has landed.
      if (!reduced && p >= 1) {
        const near = Math.hypot(d.tx - pointer.x, d.ty - pointer.y) < Math.max(28, pitch * 2.6);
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
        mesh.setColorAt(i, tint.copy(base).lerp(hot, turn));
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
