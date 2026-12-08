// Style A: tiles fly in from depth and lock into the number. Once it has settled, one tile
// turns 45° and becomes terracotta: the brand's "turn". Moving the pointer over the number
// flips the tiles it passes; each flips once and settles until the pointer leaves it.
import {
  C, TILE, clamp01, easeOut, easeInOut, fontReady, sampleText, createStage, createTiles, place,
  dispose, createLoop, onResize, mulberry,
} from './tiles.js';

const FLY = 1.15; // seconds each tile takes to land
const FLIP = 0.65;

export async function mount(root, { value, reduced = false }) {
  const holder = root.querySelector('.statA__stage');
  const canvas = holder.querySelector('canvas');
  await fontReady();
  const stage = createStage(canvas);

  let mesh = null;
  let tiles = [];
  let pitch = 20;
  let turnIdx = 0;
  let turnAt = 0;
  let startAt = 0;
  let started = reduced;
  const pointer = { x: 1e6, y: 1e6 };
  const tint = C.ink.clone();

  const build = () => {
    const { width: W, height: H } = holder.getBoundingClientRect();
    if (!W || !H) return;
    stage.resize(W, H);
    pitch = Math.max(9, Math.min(26, Math.round(H / 17)));
    const s = sampleText(String(value), H * 0.8, pitch);
    // Left-aligned in the stage, vertically centred.
    const ox = -W / 2 + s.width / 2;
    const rnd = mulberry(7);
    tiles = s.cells.map((c) => ({
      tx: c.x + ox,
      ty: c.y,
      sx: c.x + ox + (rnd() - 0.5) * W * 1.1,
      sy: c.y + (rnd() - 0.2) * H * 1.4,
      sz: 400 + rnd() * 900,
      rx: (rnd() - 0.5) * Math.PI * 3,
      ry: (rnd() - 0.5) * Math.PI * 3,
      rz: (rnd() - 0.5) * Math.PI * 2,
      delay: rnd() * 0.45 + (c.col / s.cols) * 0.35,
      flipAt: -1,
      armed: true,
    }));
    // The turned tile: the top-right-most tile, where it sits in the mark.
    turnIdx = tiles.reduce((best, t, i) => (t.tx + t.ty * 1.4 > tiles[best].tx + tiles[best].ty * 1.4 ? i : best), 0);
    turnAt = Math.max(...tiles.map((t) => t.delay)) + FLY + 0.25;
    dispose(mesh);
    mesh = createTiles(tiles.length);
    stage.scene.add(mesh);
    root.classList.add('is-live');
    frame(performance.now());
  };

  const frame = (now) => {
    if (!mesh) return;
    if (started && !startAt) startAt = now;
    const t = reduced ? 1e3 : started ? (now - startAt) / 1000 : 0;
    const size = pitch * TILE;
    const turn = easeInOut(clamp01((t - turnAt) / 0.3));
    tiles.forEach((d, i) => {
      const p = easeOut(clamp01((t - d.delay) / FLY));
      const q = 1 - p;
      let x = d.sx + (d.tx - d.sx) * p;
      let y = d.sy + (d.ty - d.sy) * p;
      let z = d.sz * q;
      let ry = d.ry * q;
      let rz = d.rz * q;
      let s = size;

      // Pointer flips: once per pass, only after the tile has landed.
      if (!reduced && p >= 1) {
        const near = Math.hypot(d.tx - pointer.x, d.ty - pointer.y) < pitch * 2.6;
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
        rz += (turn * Math.PI) / 4;
        s *= 1 - turn * 0.125; // the turned tile is 3.5 units, not 4
        x += turn * pitch * 0.12;
        y += turn * pitch * 0.12;
      }
      place(mesh, i, x, y, z, d.rx * q, ry, rz, s);
    });
    tint.copy(C.ink).lerp(C.terra, turn);
    mesh.setColorAt(turnIdx, tint);
    mesh.instanceColor.needsUpdate = true;
    mesh.instanceMatrix.needsUpdate = true;
    stage.render();
  };

  holder.addEventListener('pointermove', (e) => {
    const r = holder.getBoundingClientRect();
    pointer.x = e.clientX - r.left - r.width / 2;
    pointer.y = r.height / 2 - (e.clientY - r.top);
  }, { passive: true });
  holder.addEventListener('pointerleave', () => { pointer.x = pointer.y = 1e6; });

  const loop = createLoop(holder, frame, {
    reduced,
    onVisible: (e) => { if (e.intersectionRatio >= 0.35) started = true; },
  });
  onResize(holder, () => { build(); loop.kick(); });
  build();
}
