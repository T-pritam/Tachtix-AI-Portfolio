// Hero scene: the studio's real product screens, arranged on a slowly turning ring.
// Rendered only while the hero is on screen and the tab is visible.
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, PlaneGeometry, ShaderMaterial,
  TextureLoader, SRGBColorSpace, DoubleSide, Vector2, LinearMipmapLinearFilter,
} from 'three';

const SCREENS = [
  ['urban-nawab-web', 'web'], ['tach-phone', 'phone'], ['sk-car-lounge-web', 'web'], ['fifth-element-phone', 'phone'],
  ['album-web', 'web'], ['maison-de-build-phone', 'phone'], ['fifth-element-web', 'web'], ['urban-nawab-phone', 'phone'],
  ['truviews-web', 'web'], ['tach-2-phone', 'phone'], ['staffkey-web', 'web'], ['sk-car-lounge-phone', 'phone'],
  ['aem-web', 'web'], ['album-phone', 'phone'],
];

const vert = /* glsl */ `
  varying vec2 vUv;
  varying float vDepth;
  void main() {
    vUv = uv;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vDepth = -mv.z;
    gl_Position = projectionMatrix * mv;
  }`;

const frag = /* glsl */ `
  uniform sampler2D map;
  uniform vec2 size;
  uniform float radius;
  uniform float ready;
  varying vec2 vUv;
  varying float vDepth;
  float sdRound(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }
  void main() {
    vec2 p = (vUv - 0.5) * size;
    float d = sdRound(p, size * 0.5, radius);
    float aa = fwidth(d);
    float alpha = 1.0 - smoothstep(-aa, aa, d);
    if (alpha <= 0.0) discard;
    vec3 base = vec3(0.012, 0.013, 0.016);
    vec3 c;
    if (gl_FrontFacing) {
      c = mix(base, texture2D(map, vUv).rgb, ready);
    } else {
      c = base + texture2D(map, vec2(1.0 - vUv.x, vUv.y)).rgb * 0.06 * ready;
    }
    // thin light rim
    c += vec3(0.5) * (1.0 - smoothstep(0.0, 0.012, abs(d))) * 0.35;
    // cards further back sink into the page
    float fog = smoothstep(5.2, 9.5, vDepth);
    c = mix(c, vec3(0.0035, 0.004, 0.005), fog * 0.9);
    gl_FragColor = vec4(c, alpha);
    #include <colorspace_fragment>
  }`;

export function mountHero(el, { reduced = false } = {}) {
  const small = window.innerWidth < 760;
  const screens = small ? SCREENS.slice(0, 10) : SCREENS;

  const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.5 : 1.75));
  el.appendChild(renderer.domElement);

  const scene = new Scene();
  const camera = new PerspectiveCamera(30, 1, 0.1, 50);
  const ring = new Group();
  const tilt = new Group();
  tilt.add(ring);
  scene.add(tilt);
  tilt.rotation.set(0.16, 0, -0.09);

  // Lay the cards around a circle sized to fit them with even gaps.
  const H = 1;
  const dims = screens.map(([, kind]) => (kind === 'web' ? [1.6, 1.0] : [1.24 * (390 / 844), 1.24]));
  const gap = 0.2;
  const arc = dims.reduce((s, [w]) => s + w + gap, 0);
  const R = arc / (Math.PI * 2);
  const loader = new TextureLoader();
  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  const mats = [];
  let along = 0;

  screens.forEach(([name], i) => {
    const [w, h] = dims[i];
    const theta = ((along + w / 2) / arc) * Math.PI * 2;
    along += w + gap;
    const mat = new ShaderMaterial({
      vertexShader: vert,
      fragmentShader: frag,
      uniforms: { map: { value: null }, size: { value: new Vector2(w, h) }, radius: { value: w > 1 ? 0.045 : 0.07 }, ready: { value: 0 } },
      side: DoubleSide,
      transparent: false,
      alphaToCoverage: true,
    });
    mats.push(mat);
    const mesh = new Mesh(new PlaneGeometry(w, h * H), mat);
    mesh.position.set(Math.sin(theta) * R, Math.sin(theta * 2) * 0.16, Math.cos(theta) * R);
    mesh.rotation.y = theta;
    ring.add(mesh);
    loader.load(`/work/${name}.webp`, (tex) => {
      tex.colorSpace = SRGBColorSpace;
      tex.anisotropy = maxAniso;
      tex.minFilter = LinearMipmapLinearFilter;
      mat.uniforms.map.value = tex;
      mat.userData.loadedAt = performance.now();
      if (!running) draw();
    });
  });

  // Camera distance keeps the whole ring in frame for the stage's aspect ratio.
  const fit = () => {
    const { width, height } = el.getBoundingClientRect();
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    const vFov = (camera.fov * Math.PI) / 180;
    const needH = (R * 2 + 1.4) / 2 / Math.tan(vFov / 2);
    const needW = needH / Math.min(camera.aspect, 1.6) * (small ? 0.56 : 0.62);
    camera.userData.dist = Math.max(needW, R + (small ? 2.6 : 3.2));
    camera.updateProjectionMatrix();
    if (!running) draw();
  };
  new ResizeObserver(fit).observe(el);

  // Gentle response to the pointer and to scrolling out of the hero.
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  if (window.matchMedia('(pointer: fine)').matches) {
    window.addEventListener('pointermove', (e) => {
      pointer.tx = e.clientX / window.innerWidth - 0.5;
      pointer.ty = e.clientY / window.innerHeight - 0.5;
    }, { passive: true });
  }

  const t0 = performance.now();
  let angle = -0.9;
  let last = t0;
  const draw = (now = performance.now()) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const intro = reduced ? 1 : Math.min(1, (now - t0) / 1800);
    const ease = 1 - Math.pow(1 - intro, 4);
    if (!reduced) angle += dt * (0.07 + (1 - ease) * 0.9);
    pointer.x += (pointer.tx - pointer.x) * 0.05;
    pointer.y += (pointer.ty - pointer.y) * 0.05;
    const scroll = Math.min(1, window.scrollY / window.innerHeight);

    ring.rotation.y = angle + pointer.x * 0.35 + scroll * 0.8;
    tilt.rotation.x = 0.16 + pointer.y * 0.08;
    tilt.position.y = scroll * 1.1;
    ring.scale.setScalar(0.86 + ease * 0.14);

    const dist = camera.userData.dist || 9;
    camera.position.set(0, 0.55, dist + scroll * 1.5);
    camera.lookAt(0, 0.05, 0);

    mats.forEach((m) => {
      if (!m.userData.loadedAt) return;
      m.uniforms.ready.value = reduced ? 1 : Math.min(1, (now - m.userData.loadedAt) / 600);
    });
    renderer.render(scene, camera);
  };

  // Only animate while visible.
  let running = false;
  let visible = true;
  let raf = 0;
  const loop = (now) => {
    draw(now);
    raf = requestAnimationFrame(loop);
  };
  const update = () => {
    const should = visible && !document.hidden && !reduced;
    if (should && !running) {
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(loop);
    } else if (!should && running) {
      running = false;
      cancelAnimationFrame(raf);
    }
  };
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; update(); }).observe(el);
  document.addEventListener('visibilitychange', update);
  if (reduced) window.addEventListener('scroll', () => requestAnimationFrame(() => draw()), { passive: true });

  fit();
  update();
  requestAnimationFrame(() => el.classList.add('is-ready'));
}
