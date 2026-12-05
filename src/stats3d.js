// Stats: each number is drawn by gold particles that fly in and settle into
// the digits when the row scrolls into view. The pointer pushes them aside.
import {
  WebGLRenderer, Scene, OrthographicCamera, BufferGeometry, BufferAttribute, Points, ShaderMaterial,
  AdditiveBlending, Vector2,
} from 'three';

const vert = /* glsl */ `
  attribute vec3 scatter;
  attribute float seed;
  uniform float uProgress;
  uniform float uTime;
  uniform vec2 uMouse;
  uniform float uSize;
  varying float vAlpha;
  varying float vSeed;
  void main() {
    float d = clamp(uProgress * 1.7 - seed * 0.7, 0.0, 1.0);
    d = d * d * (3.0 - 2.0 * d);
    vec3 p = mix(scatter, position, d);
    p.xy += vec2(sin(uTime * 1.4 + seed * 40.0), cos(uTime * 1.1 + seed * 31.0)) * (0.8 + (1.0 - d) * 14.0);
    vec2 away = p.xy - uMouse;
    float dist = length(away);
    p.xy += normalize(away + 0.0001) * smoothstep(110.0, 0.0, dist) * 34.0;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = uSize * (0.75 + seed * 0.7);
    vAlpha = 0.25 + 0.75 * d;
    vSeed = seed;
  }`;

const frag = /* glsl */ `
  varying float vAlpha;
  varying float vSeed;
  void main() {
    float r = length(gl_PointCoord - 0.5);
    if (r > 0.5) discard;
    vec3 gold = mix(vec3(0.85, 0.66, 0.36), vec3(1.0, 0.92, 0.76), step(0.82, vSeed));
    gl_FragColor = vec4(gold, vAlpha * smoothstep(0.5, 0.1, r));
  }`;

export async function mountStats(row, canvas, { reduced = false } = {}) {
  try {
    await document.fonts.load('640 200px "Bricolage Grotesque Variable"');
  } catch { /* draw with the fallback face */ }

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const renderer = new WebGLRenderer({ canvas, antialias: false, alpha: true });
  renderer.setPixelRatio(dpr);
  const scene = new Scene();
  const camera = new OrthographicCamera(-1, 1, 1, -1, -100, 100);
  const uniforms = {
    uProgress: { value: reduced ? 1 : 0 }, uTime: { value: 0 },
    uMouse: { value: new Vector2(1e5, 1e5) }, uSize: { value: 2.4 * dpr },
  };
  const material = new ShaderMaterial({ vertexShader: vert, fragmentShader: frag, uniforms, transparent: true, depthWrite: false, blending: AdditiveBlending });
  let points = null;
  let W = 0;
  let H = 0;

  // Sample the digits from text drawn on a 2D canvas at each number's slot.
  const build = () => {
    const box = row.getBoundingClientRect();
    W = box.width;
    H = box.height;
    if (!W || !H) return;
    renderer.setSize(W, H, false);
    camera.left = -W / 2; camera.right = W / 2; camera.top = H / 2; camera.bottom = -H / 2;
    camera.updateProjectionMatrix();

    const c = document.createElement('canvas');
    c.width = Math.ceil(W);
    c.height = Math.ceil(H);
    const ctx = c.getContext('2d', { willReadFrequently: true });
    ctx.fillStyle = '#fff';
    ctx.textBaseline = 'middle';
    row.querySelectorAll('.stat__num').forEach((slot) => {
      const r = slot.getBoundingClientRect();
      const size = r.height * 1.12;
      ctx.font = `640 ${size}px "Bricolage Grotesque Variable", system-ui, sans-serif`;
      ctx.textAlign = getComputedStyle(slot).textAlign === 'center' ? 'center' : 'left';
      const x = (ctx.textAlign === 'center' ? r.left + r.width / 2 : r.left) - box.left;
      ctx.fillText(slot.dataset.value, x, r.top - box.top + r.height * 0.54);
    });
    const data = ctx.getImageData(0, 0, c.width, c.height).data;
    let filled = 0;
    for (let i = 3; i < data.length; i += 16) if (data[i] > 128) filled++;
    const step = Math.max(2, Math.round(Math.sqrt((filled * 4) / (W < 700 ? 4500 : 9000))));
    const target = [];
    for (let y = 0; y < c.height; y += step) {
      for (let x = 0; x < c.width; x += step) {
        if (data[(y * c.width + x) * 4 + 3] > 128) target.push(x - W / 2 + (Math.random() - 0.5) * step * 0.6, H / 2 - y + (Math.random() - 0.5) * step * 0.6, 0);
      }
    }
    const n = target.length / 3;
    const scatter = new Float32Array(n * 3);
    const seed = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const rad = (0.4 + Math.random() * 0.8) * Math.max(W, H) * 0.6;
      scatter[i * 3] = Math.cos(a) * rad;
      scatter[i * 3 + 1] = Math.sin(a) * rad * 0.5;
      scatter[i * 3 + 2] = 0;
      seed[i] = Math.random();
    }
    const geo = new BufferGeometry();
    geo.setAttribute('position', new BufferAttribute(new Float32Array(target), 3));
    geo.setAttribute('scatter', new BufferAttribute(scatter, 3));
    geo.setAttribute('seed', new BufferAttribute(seed, 1));
    if (points) { scene.remove(points); points.geometry.dispose(); }
    points = new Points(geo, material);
    scene.add(points);
    uniforms.uSize.value = Math.max(1.6, step * 0.95) * dpr;
    row.classList.add('has-particles');
    renderer.render(scene, camera);
  };
  build();
  let t;
  new ResizeObserver(() => { clearTimeout(t); t = setTimeout(build, 150); }).observe(row);

  // Pointer pushes particles away.
  const mouse = new Vector2(1e5, 1e5);
  row.addEventListener('pointermove', (e) => {
    const b = row.getBoundingClientRect();
    mouse.set(e.clientX - b.left - W / 2, H / 2 - (e.clientY - b.top));
  }, { passive: true });
  row.addEventListener('pointerleave', () => mouse.set(1e5, 1e5));

  // Assemble once when in view, then keep a gentle shimmer while visible.
  let started = reduced;
  let startAt = 0;
  let running = false;
  let visible = false;
  let raf = 0;
  const frame = (now) => {
    if (started && !startAt) startAt = now;
    if (!reduced) uniforms.uProgress.value = started ? Math.min(1, (now - startAt) / 2400) : 0;
    uniforms.uTime.value = now / 1000;
    uniforms.uMouse.value.lerp(mouse, 0.15);
    renderer.render(scene, camera);
    raf = requestAnimationFrame(frame);
  };
  const update = () => {
    const should = visible && !document.hidden && !reduced;
    if (should && !running) { running = true; raf = requestAnimationFrame(frame); }
    else if (!should && running) { running = false; cancelAnimationFrame(raf); }
  };
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && e.intersectionRatio > 0.35) started = true;
    update();
  }, { threshold: [0, 0.35, 0.6] }).observe(row);
  document.addEventListener('visibilitychange', update);
}
