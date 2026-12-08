// Shared pieces for the stat scenes: brand colours, a WebGL stage whose z = 0 plane maps
// 1:1 to CSS pixels, instanced rounded tiles, and text sampled onto a tile grid.
// Tiles follow the mark: tile 4 units, gap 1 unit (tile = 80% of the pitch), corner 12.5%.
import {
  WebGLRenderer, Scene, PerspectiveCamera, AmbientLight, DirectionalLight, InstancedMesh,
  MeshLambertMaterial, MeshBasicMaterial, Object3D, Color, DynamicDrawUsage, Shape, ShapeGeometry,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export const C = {
  ink: new Color('#14110F'),
  terra: new Color('#B5472B'),
  bone: new Color('#E6E0D6'),
  ink200: new Color('#C9C3B9'),
};
export const TILE = 0.8; // tile size as a share of the grid pitch

export const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const easeOut = (t) => 1 - Math.pow(1 - t, 4);
// The brand's "turn" curve, cubic-bezier(0.65, 0, 0.35, 1), approximated.
export const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const smooth = (a, b, v) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

export async function fontReady() {
  try {
    await document.fonts.load('600 200px "General Sans"');
  } catch { /* the fallback face is fine */ }
}

/**
 * Draw `text` with a cap height of `cap` px and return the grid cells it covers.
 * Cells are { col, row } from the text box's top-left, plus x/y centres in px with the
 * origin at the text box centre (y up). `cols`/`rows` give the box size in cells.
 */
export function sampleText(text, cap, pitch) {
  const size = cap / 0.7;
  const font = `600 ${size}px "General Sans", Archivo, Arial, sans-serif`;
  const probe = document.createElement('canvas').getContext('2d');
  probe.font = font;
  const m = probe.measureText(text);
  const cols = Math.ceil((m.actualBoundingBoxLeft + m.actualBoundingBoxRight) / pitch) + 1;
  const rows = Math.ceil((m.actualBoundingBoxAscent + m.actualBoundingBoxDescent) / pitch) + 1;
  const c = document.createElement('canvas');
  c.width = cols * pitch;
  c.height = rows * pitch;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.font = font;
  ctx.fillStyle = '#000';
  const inkW = m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
  const inkH = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
  ctx.fillText(text, (c.width - inkW) / 2 + m.actualBoundingBoxLeft, (c.height - inkH) / 2 + m.actualBoundingBoxAscent);
  const data = ctx.getImageData(0, 0, c.width, c.height).data;
  const cells = [];
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      // 3 × 3 probes per cell; a cell is on when most of it is covered
      let hit = 0;
      for (let sy = 0; sy < 3; sy++) {
        for (let sx = 0; sx < 3; sx++) {
          const px = Math.floor(col * pitch + ((sx + 0.5) / 3) * pitch);
          const py = Math.floor(row * pitch + ((sy + 0.5) / 3) * pitch);
          if (data[(py * c.width + px) * 4 + 3] > 127) hit++;
        }
      }
      if (hit >= 5) {
        cells.push({ col, row, x: (col + 0.5) * pitch - c.width / 2, y: c.height / 2 - (row + 0.5) * pitch });
      }
    }
  }
  return { cells, cols, rows, width: c.width, height: c.height };
}

/** A renderer, scene and camera sized so that 1 unit on the z = 0 plane is 1 CSS pixel. */
export function createStage(canvas) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  const scene = new Scene();
  // Strong ambient keeps faces close to their flat brand colour; the key light only
  // shows a tile's edge while it turns or flips.
  scene.add(new AmbientLight(0xffffff, Math.PI * 0.74));
  const key = new DirectionalLight(0xffffff, Math.PI * 0.34);
  key.position.set(-0.4, 0.7, 1);
  scene.add(key);
  const camera = new PerspectiveCamera(28, 1, 1, 10000);
  const stage = { renderer, scene, camera, W: 0, H: 0 };
  stage.resize = (W, H) => {
    stage.W = W;
    stage.H = H;
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.position.set(0, 0, H / 2 / Math.tan((camera.fov * Math.PI) / 360));
    camera.far = camera.position.z * 6;
    camera.updateProjectionMatrix();
  };
  stage.render = () => renderer.render(scene, camera);
  return stage;
}

/**
 * `count` rounded tiles of size 1 (scale them to the tile size). Colours are per instance.
 * `flat` tiles are a single rounded square, for scenes that only turn tiles in the plane:
 * far fewer vertices, so a full-width field stays light on phones.
 */
export function createTiles(count, { depth = 0.22, flat = false } = {}) {
  const geo = flat ? roundedSquare(0.125) : new RoundedBoxGeometry(1, 1, depth, 2, 0.125);
  const mat = flat ? new MeshBasicMaterial({ color: 0xffffff }) : new MeshLambertMaterial({ color: 0xffffff });
  const mesh = new InstancedMesh(geo, mat, Math.max(1, count));
  mesh.instanceMatrix.setUsage(DynamicDrawUsage);
  mesh.count = count;
  mesh.frustumCulled = false;
  for (let i = 0; i < count; i++) mesh.setColorAt(i, C.ink);
  return mesh;
}

function roundedSquare(r) {
  const h = 0.5;
  const s = new Shape();
  s.moveTo(-h + r, -h);
  s.lineTo(h - r, -h);
  s.quadraticCurveTo(h, -h, h, -h + r);
  s.lineTo(h, h - r);
  s.quadraticCurveTo(h, h, h - r, h);
  s.lineTo(-h + r, h);
  s.quadraticCurveTo(-h, h, -h, h - r);
  s.lineTo(-h, -h + r);
  s.quadraticCurveTo(-h, -h, -h + r, -h);
  return new ShapeGeometry(s, 3);
}

const dummy = new Object3D();
export function place(mesh, i, x, y, z, rx, ry, rz, s) {
  dummy.position.set(x, y, z);
  dummy.rotation.set(rx, ry, rz);
  dummy.scale.set(s, s, s);
  dummy.updateMatrix();
  mesh.setMatrixAt(i, dummy.matrix);
}

export function dispose(mesh) {
  if (!mesh) return;
  mesh.parent?.remove(mesh);
  mesh.geometry.dispose();
  mesh.material.dispose();
}

/**
 * Run `frame(now)` every animation frame while `el` is on screen and the tab is visible.
 * With reduced motion it draws once whenever asked (`loop.kick()`), never continuously.
 */
export function createLoop(el, frame, { reduced = false, onVisible = () => {} } = {}) {
  let visible = false;
  let running = false;
  let raf = 0;
  const tick = (now) => {
    frame(now);
    raf = requestAnimationFrame(tick);
  };
  const update = () => {
    const should = visible && !document.hidden && !reduced;
    if (should && !running) {
      running = true;
      raf = requestAnimationFrame(tick);
    } else if (!should && running) {
      running = false;
      cancelAnimationFrame(raf);
    }
  };
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    onVisible(e);
    update();
    if (visible && reduced) requestAnimationFrame(frame);
  }, { threshold: [0, 0.35] }).observe(el);
  document.addEventListener('visibilitychange', update);
  return { kick: () => requestAnimationFrame(frame) };
}

/** Call `fn` after the element's size settles. */
export function onResize(el, fn) {
  let t = 0;
  let w = 0;
  let h = 0;
  new ResizeObserver(([e]) => {
    const { width, height } = e.contentRect;
    if (Math.round(width) === w && Math.round(height) === h) return;
    w = Math.round(width);
    h = Math.round(height);
    clearTimeout(t);
    t = setTimeout(fn, 120);
  }).observe(el);
}

// Small seeded random so the scatter is the same on every visit.
export function mulberry(a) {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
