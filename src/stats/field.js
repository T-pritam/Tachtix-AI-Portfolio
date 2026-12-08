// Style B: the brand's Field texture across the whole band. When it scrolls in, a diagonal
// wave turns the tiles into place and the number counts up, cut out of the field in Ink;
// each tile that joins or leaves the number makes a quarter turn. About 1 tile in 20 is
// turned and terracotta, never two side by side. The pointer sends ripples through the field.
import {
  C, TILE, clamp01, easeOut, easeInOut, fontReady, sampleText, createStage, createTiles, place,
  dispose, createLoop, onResize, mulberry,
} from './tiles.js';

const SWAP = 320; // ms for a tile to turn between field and number

export async function mount(root, { value, reduced = false }) {
  const canvas = root.querySelector('canvas');
  const anchor = root.querySelector('.statB__anchor');
  await fontReady();
  const stage = createStage(canvas);

  let mesh = null;
  let cells = [];
  let sets = []; // sets[n] = Set of cell indexes that draw the number n
  let pitch = 20;
  let shown = -1;
  let startAt = 0;
  let started = reduced;
  const ripples = [];
  const tmp = C.ink.clone();

  const build = () => {
    const box = root.getBoundingClientRect();
    const W = box.width;
    const H = box.height;
    if (!W || !H) return;
    stage.resize(W, H);
    const narrow = W < 760;
    pitch = narrow ? 16 : 20; // the brand grid: 20 px cells, tile 16 + gap 4
    const cols = Math.ceil(W / pitch) + 1;
    const rows = Math.ceil(H / pitch) + 1;
    const x0 = -W / 2 - pitch * 0.35; // bleeds off every edge
    const y0 = H / 2 + pitch * 0.35;

    // Where the number sits, in cells.
    const a = anchor.getBoundingClientRect();
    const col0 = Math.max(1, Math.round((a.left - box.left) / pitch));
    const cap = narrow ? H * 0.36 : H * 0.6;
    const samples = [];
    for (let n = 0; n <= value; n++) samples.push(sampleText(String(n), cap, pitch));
    const fin = samples[value];
    const row0 = narrow ? 1 : Math.max(1, Math.round((rows - fin.rows) / 2));
    const idx = (c, r) => (c >= 0 && c < cols && r >= 0 && r < rows ? r * cols + c : -1);
    sets = samples.map((s) => new Set(s.cells.map((c) => idx(col0 + c.col, row0 + c.row)).filter((i) => i >= 0)));

    // Turned terracotta tiles: 1 in 20, never adjacent, never touching the final number.
    const rnd = mulberry(26);
    const keep = new Set();
    sets[value].forEach((i) => {
      const c = i % cols;
      const r = (i / cols) | 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) keep.add(idx(c + dx, r + dy));
    });
    const terra = new Set();
    for (let i = 0; i < cols * rows; i++) {
      if (keep.has(i) || rnd() > 0.05) continue;
      const c = i % cols;
      const r = (i / cols) | 0;
      let clear = true;
      for (let dy = -1; dy <= 1 && clear; dy++) for (let dx = -1; dx <= 1; dx++) if (terra.has(idx(c + dx, r + dy))) clear = false;
      if (clear) terra.add(i);
    }

    cells = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const i = r * cols + c;
        const isTerra = terra.has(i);
        cells.push({
          x: x0 + (c + 0.5) * pitch,
          y: y0 - (r + 0.5) * pitch,
          terra: isTerra,
          delay: (c / cols) * 0.9 + (r / rows) * 0.45 + rnd() * 0.12,
          inNum: false,
          from: (isTerra ? C.terra : C.bone).clone(),
          to: (isTerra ? C.terra : C.bone).clone(),
          rzFrom: isTerra ? Math.PI / 4 : 0,
          rzTo: isTerra ? Math.PI / 4 : 0,
          changeAt: -1e9,
          settled: true,
        });
      }
    }
    dispose(mesh);
    mesh = createTiles(cells.length, { flat: true });
    cells.forEach((d, i) => mesh.setColorAt(i, d.to));
    stage.scene.add(mesh);
    shown = -1;
    root.classList.add('is-live');
    frame(performance.now());
  };

  const show = (n, now) => {
    const set = sets[n];
    cells.forEach((d, i) => {
      const inNum = set.has(i);
      if (inNum === d.inNum) return;
      d.inNum = inNum;
      d.from.copy(currentColor(d, now));
      d.rzFrom = currentRz(d, now);
      d.to.copy(inNum ? C.ink : d.terra ? C.terra : C.bone);
      // Turn forward by about a quarter, landing on the new resting angle (squares repeat every 90°).
      const rest = !inNum && d.terra ? Math.PI / 4 : 0;
      const q = Math.PI / 2;
      d.rzTo = rest + q * Math.ceil((d.rzFrom - rest) / q + 0.5);
      d.changeAt = now;
      d.settled = false;
    });
    shown = n;
  };
  const progress = (d, now) => easeInOut(clamp01((now - d.changeAt) / SWAP));
  const currentColor = (d, now) => tmp.copy(d.from).lerp(d.to, progress(d, now));
  const currentRz = (d, now) => d.rzFrom + (d.rzTo - d.rzFrom) * progress(d, now);

  const frame = (now) => {
    if (!mesh) return;
    if (started && !startAt) startAt = now;
    const t = reduced ? 1e3 : started ? (now - startAt) / 1000 : 0;
    const count = Math.round(easeOut(clamp01((t - 0.7) / 1.9)) * value);
    if (count !== shown) show(count, reduced ? now - SWAP : now);

    for (let k = ripples.length - 1; k >= 0; k--) if (now - ripples[k].t0 > 1500) ripples.splice(k, 1);
    const size = pitch * TILE;
    let colours = false;
    cells.forEach((d, i) => {
      const a = easeOut(clamp01((t - d.delay) / 0.55));
      let rz = currentRz(d, now) - (1 - a) * Math.PI / 2;
      let z = -(1 - a) * pitch * 4;
      const base = d.terra && !d.inNum ? 0.875 : 1;
      for (const rp of ripples) {
        const age = (now - rp.t0) / 1000;
        const dist = Math.hypot(d.x - rp.x, d.y - rp.y);
        const k = Math.exp(-(((dist - age * 460) / 34) ** 2)) * (1 - age / 1.5);
        rz += (k * Math.PI) / 2;
        z += k * pitch * 1.4;
      }
      place(mesh, i, d.x, d.y, z, 0, 0, rz, size * base * a);
      if (!d.settled) {
        // keep writing until the swap has fully landed, however slow the frames are
        mesh.setColorAt(i, currentColor(d, now));
        d.settled = now - d.changeAt >= SWAP;
        colours = true;
      }
    });
    if (colours) mesh.instanceColor.needsUpdate = true;
    mesh.instanceMatrix.needsUpdate = true;
    stage.render();
  };

  let lastRipple = { x: 1e6, y: 1e6, t0: 0 };
  root.addEventListener('pointermove', (e) => {
    if (reduced || !started) return;
    const r = root.getBoundingClientRect();
    const x = e.clientX - r.left - r.width / 2;
    const y = r.height / 2 - (e.clientY - r.top);
    const now = performance.now();
    if (now - lastRipple.t0 < 110 || Math.hypot(x - lastRipple.x, y - lastRipple.y) < pitch * 1.5) return;
    lastRipple = { x, y, t0: now };
    ripples.push(lastRipple);
    if (ripples.length > 6) ripples.shift();
  }, { passive: true });

  const loop = createLoop(root, frame, {
    reduced,
    onVisible: (e) => { if (e.intersectionRatio >= 0.35) started = true; },
  });
  onResize(root, () => { build(); loop.kick(); });
  build();
}
