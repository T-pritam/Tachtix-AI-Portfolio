// Style C: a pinned, scroll-driven sequence. While the section is held in place, scrolling
// assembles the number from tiles, slides its label in, then three tiles break out of the
// number, turn 45°, go terracotta and become markers for each country. Scrolling back
// plays it in reverse.
import {
  C, TILE, clamp01, easeInOut, smooth, fontReady, sampleText, createStage, createTiles, place,
  dispose, createLoop, onResize, mulberry,
} from './tiles.js';

export async function mount(root, { value, items = [], reduced = false }) {
  const pin = root.querySelector('.statC__pin');
  const canvas = pin.querySelector('canvas');
  const text = pin.querySelector('.statC__text');
  const itemEls = [...pin.querySelectorAll('.statC__items li')];
  await fontReady();
  const stage = createStage(canvas);

  let mesh = null;
  let tiles = [];
  let markers = [];
  let pitch = 20;
  let W = 0;
  let H = 0;
  const tint = C.ink.clone();
  const cur = []; // each number tile's current transform, reused by the markers

  const build = () => {
    const box = pin.getBoundingClientRect();
    W = box.width;
    H = box.height;
    if (!W || !H) return;
    stage.resize(W, H);
    const narrow = W < 760;
    const cap = narrow ? Math.min(H * 0.3, W * 0.6) : Math.min(H * 0.56, W * 0.4);
    pitch = Math.max(9, Math.round(cap / 13));
    const s = sampleText(String(value), cap, pitch);
    const size = pitch * TILE;
    const m = size * 2.6; // marker tile size

    const nx = narrow ? 0 : -W * 0.16 - s.width / 2;
    const ny = narrow ? H * 0.17 : 0;
    const rnd = mulberry(3);
    tiles = s.cells.map((c) => ({
      tx: c.x + nx,
      ty: c.y + ny,
      sx: c.x + nx + (rnd() - 0.5) * W * 1.3,
      sy: c.y + ny + (rnd() - 0.5) * H * 1.5,
      sz: 300 + rnd() * 1300,
      rx: (rnd() - 0.5) * Math.PI * 4,
      ry: (rnd() - 0.5) * Math.PI * 4,
      rz: (rnd() - 0.5) * Math.PI * 2,
      delay: rnd(),
    }));

    // Marker slots and the number tiles they break out of (right edge: top, middle, bottom).
    let slots;
    if (narrow) {
      const y = ny - s.height / 2 - 96 - m / 2;
      slots = items.map((_, k) => ({ x: (k - (items.length - 1) / 2) * W * 0.29, y }));
    } else {
      const x = nx + s.width / 2 + W * 0.15;
      slots = items.map((_, k) => ({ x, y: ((items.length - 1) / 2 - k) * m * 2.1 }));
    }
    const used = new Set();
    const pickBy = (score) => {
      let best = -1;
      tiles.forEach((t, i) => { if (!used.has(i) && (best < 0 || score(t) > score(tiles[best]))) best = i; });
      used.add(best);
      return best;
    };
    const scores = [(t) => t.tx + t.ty, (t) => t.tx - Math.abs(t.ty - ny) * 2, (t) => t.tx - t.ty];
    markers = slots.map((slot, k) => ({ ...slot, m, src: pickBy(scores[k % scores.length]) }));

    // Lay out the label and the country names against the tiles.
    const sx = (x) => W / 2 + x;
    const sy = (y) => H / 2 - y;
    if (narrow) {
      text.style.left = `${sx(0)}px`;
      text.style.top = `${sy(ny - s.height / 2) + 14}px`;
      text.dataset.anchor = 'top-center';
      itemEls.forEach((el, k) => {
        el.style.left = `${sx(markers[k].x)}px`;
        el.style.top = `${sy(markers[k].y) + m * 0.75 + 8}px`;
        el.dataset.anchor = 'top-center';
      });
    } else {
      text.style.left = `${sx(markers[0].x - m / 2)}px`;
      text.style.top = `${sy(markers[0].y + m * 1.1)}px`;
      text.dataset.anchor = 'bottom-left';
      itemEls.forEach((el, k) => {
        el.style.left = `${sx(markers[k].x + m * 0.95)}px`;
        el.style.top = `${sy(markers[k].y)}px`;
        el.dataset.anchor = 'middle-left';
      });
    }

    dispose(mesh);
    mesh = createTiles(tiles.length + markers.length);
    stage.scene.add(mesh);
    root.classList.add('is-live');
    frame();
  };

  const progress = () => {
    if (reduced) return 1;
    const r = root.getBoundingClientRect();
    const run = r.height - window.innerHeight;
    return run > 0 ? clamp01(-r.top / run) : 1;
  };

  const frame = () => {
    if (!mesh) return;
    const p = progress();
    const size = pitch * TILE;
    const a = smooth(0.02, 0.42, p);
    tiles.forEach((d, i) => {
      const e = easeInOut(clamp01((a - d.delay * 0.45) / 0.55));
      const q = 1 - e;
      const o = (cur[i] ||= {});
      o.x = d.sx + (d.tx - d.sx) * e;
      o.y = d.sy + (d.ty - d.sy) * e;
      o.z = d.sz * q;
      o.rx = d.rx * q;
      o.ry = d.ry * q;
      o.rz = d.rz * q;
      place(mesh, i, o.x, o.y, o.z, o.rx, o.ry, o.rz, size);
    });

    pin.style.setProperty('--label', smooth(0.38, 0.5, p).toFixed(3));
    markers.forEach((mk, k) => {
      const b = easeInOut(smooth(0.5 + k * 0.09, 0.7 + k * 0.09, p));
      const o = cur[mk.src];
      const x = o.x + (mk.x - o.x) * b;
      const y = o.y + (mk.y - o.y) * b;
      const z = o.z * (1 - b) + Math.sin(b * Math.PI) * H * 0.3;
      const s = size + (mk.m * 0.875 - size) * b;
      const i = tiles.length + k;
      place(mesh, i, x, y, z, o.rx * (1 - b), o.ry * (1 - b) + b * Math.PI * 2, o.rz * (1 - b) + (b * Math.PI) / 4, s);
      mesh.setColorAt(i, tint.copy(C.ink).lerp(C.terra, b));
      itemEls[k]?.style.setProperty('--on', smooth(0.8, 1, b).toFixed(3));
    });
    mesh.instanceColor.needsUpdate = true;
    mesh.instanceMatrix.needsUpdate = true;
    stage.render();
  };

  const loop = createLoop(pin, frame, { reduced });
  onResize(pin, () => { build(); loop.kick(); });
  build();
}
