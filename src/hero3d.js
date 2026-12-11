// Hero scene: the studio's real product screens on a turning ring.
// Drag to spin (with momentum), hover to lift a screen, click to open that project.
// Rendered only while the hero is on screen and the tab is visible.
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, PlaneGeometry, ShaderMaterial,
  TextureLoader, SRGBColorSpace, DoubleSide, Vector2, LinearMipmapLinearFilter, Raycaster,
} from 'three';

const SCREENS = [
  ['urban-nawab-web', 'web', 'Urban Nawab'], ['tach-phone', 'phone', 'Tach'],
  ['ira-web', 'web', 'IRA Hospitality'], ['hls-sip-phone', 'phone', 'Him Life School'],
  ['kitchen-display-web', 'web', '5th Element Cafe'], ['maison-de-build-phone', 'phone', 'Maison de Build'],
  ['plotcity-web', 'web', 'PlotCity'], ['fifth-element-phone', 'phone', '5th Element Cafe'],
  ['album-web', 'web', 'Album Hotels'], ['ira-phone', 'phone', 'IRA Hospitality'],
  ['sk-car-lounge-web', 'web', 'SK Car Lounge'], ['urban-nawab-phone', 'phone', 'Urban Nawab'],
  ['hls-web', 'web', 'Him Life School'], ['tach-2-phone', 'phone', 'Tach'],
  ['staffkey-web', 'web', 'Staffkey'], ['truviews-phone', 'phone', 'Truviews'],
  ['aem-web', 'web', 'AEM Energy'], ['sk-car-lounge-phone', 'phone', 'SK Car Lounge'],
  ['route101-web', 'web', 'Route101'], ['route101-phone', 'phone', 'Route101'],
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
  uniform float lift;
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
    // Colours are linear: Bone card backs, Ink rim turning terracotta, fog towards Paper.
    vec3 base = vec3(0.791, 0.745, 0.672);
    vec3 c;
    if (gl_FrontFacing) {
      c = mix(base, texture2D(map, vUv).rgb, ready);
    } else {
      c = mix(base, texture2D(map, vec2(1.0 - vUv.x, vUv.y)).rgb, 0.08 * ready);
    }
    // rim: a thin Ink hairline, turning terracotta on the hovered screen
    float rim = 1.0 - smoothstep(0.0, 0.012 + lift * 0.01, abs(d));
    c = mix(c, mix(vec3(0.007, 0.006, 0.005), vec3(0.462, 0.063, 0.024), lift), rim * (0.3 + lift * 0.7));
    float fog = smoothstep(5.2, 9.5, vDepth);
    c = mix(c, vec3(0.955, 0.930, 0.888), fog * 0.85);
    gl_FragColor = vec4(c, alpha);
    #include <colorspace_fragment>
  }`;

export function mountHero(el, { reduced = false, onHover = () => {}, onSelect = () => {} } = {}) {
  const small = window.innerWidth < 760;
  const screens = small ? SCREENS.slice(0, 12) : SCREENS;

  const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.5 : 1.75));
  const canvas = renderer.domElement;
  el.prepend(canvas);

  const scene = new Scene();
  const camera = new PerspectiveCamera(30, 1, 0.1, 50);
  const ring = new Group();
  const tilt = new Group();
  tilt.add(ring);
  scene.add(tilt);
  tilt.rotation.set(0.16, 0, -0.09);

  const dims = screens.map(([, kind]) => (kind === 'web' ? [1.6, 1.0] : [1.24 * (390 / 844), 1.24]));
  const gap = 0.2;
  const arc = dims.reduce((s, [w]) => s + w + gap, 0);
  const R = arc / (Math.PI * 2);
  const loader = new TextureLoader();
  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  const cards = [];
  let along = 0;

  screens.forEach(([file, , name], i) => {
    const [w, h] = dims[i];
    const theta = ((along + w / 2) / arc) * Math.PI * 2;
    along += w + gap;
    const mat = new ShaderMaterial({
      vertexShader: vert,
      fragmentShader: frag,
      uniforms: {
        map: { value: null }, size: { value: new Vector2(w, h) }, radius: { value: w > 1 ? 0.045 : 0.07 },
        ready: { value: 0 }, lift: { value: 0 },
      },
      side: DoubleSide,
      alphaToCoverage: true,
    });
    const mesh = new Mesh(new PlaneGeometry(w, h), mat);
    const y = Math.sin(theta * 2) * 0.16;
    mesh.position.set(Math.sin(theta) * R, y, Math.cos(theta) * R);
    mesh.rotation.y = theta;
    mesh.userData = { name, theta, y, lift: 0, loadedAt: 0 };
    ring.add(mesh);
    cards.push(mesh);
    loader.load(`/work/${file}.webp`, (tex) => {
      tex.colorSpace = SRGBColorSpace;
      tex.anisotropy = maxAniso;
      tex.minFilter = LinearMipmapLinearFilter;
      mat.uniforms.map.value = tex;
      mesh.userData.loadedAt = performance.now();
      if (!running) draw();
    });
  });

  const fit = () => {
    const { width, height } = el.getBoundingClientRect();
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    const vFov = (camera.fov * Math.PI) / 180;
    const needH = (R * 2 + 1.4) / 2 / Math.tan(vFov / 2);
    const needW = (needH / Math.min(camera.aspect, 1.6)) * (small ? 0.56 : 0.62);
    camera.userData.dist = Math.max(needW, R + (small ? 2.6 : 3.2));
    camera.updateProjectionMatrix();
    if (!running) draw();
  };
  new ResizeObserver(fit).observe(el);

  /* ── Interaction ── */
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  const ndc = new Vector2(9, 9);
  const ray = new Raycaster();
  let hovered = null;
  let drag = null; // { x, y, moved, horizontal }
  let velocity = 0;
  let angle = -0.9;

  const toNdc = (e) => {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    return r;
  };
  const pick = () => {
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(cards, false).find((h) => h.face && h.face.normal && isFront(h.object));
    return hit ? hit.object : null;
  };
  // Only screens facing the viewer can be picked.
  const isFront = (m) => Math.cos(m.userData.theta + ring.rotation.y) > 0.15;

  window.addEventListener('pointermove', (e) => {
    pointer.tx = e.clientX / window.innerWidth - 0.5;
    pointer.ty = e.clientY / window.innerHeight - 0.5;
  }, { passive: true });

  canvas.addEventListener('pointerdown', (e) => {
    drag = { x: e.clientX, y: e.clientY, last: e.clientX, moved: 0, horizontal: null, id: e.pointerId };
    velocity = 0;
  });
  canvas.addEventListener('pointermove', (e) => {
    const r = toNdc(e);
    if (drag && drag.id === e.pointerId) {
      const dx = e.clientX - drag.last;
      drag.moved += Math.abs(dx) + Math.abs(e.clientY - drag.y) * 0.2;
      if (drag.horizontal === null && drag.moved > 6) {
        drag.horizontal = Math.abs(e.clientX - drag.x) > Math.abs(e.clientY - drag.y);
        if (drag.horizontal) canvas.setPointerCapture(e.pointerId);
      }
      if (drag.horizontal) {
        const step = (dx / r.width) * 4.2;
        angle += step;
        velocity = step / 0.016;
        canvas.classList.add('is-dragging');
      }
      drag.last = e.clientX;
    }
    if (e.pointerType === 'mouse' && !(drag && drag.horizontal)) {
      const hit = pick();
      if (hit !== hovered) {
        hovered = hit;
        canvas.style.cursor = hit ? 'pointer' : '';
      }
      const box = el.getBoundingClientRect();
      onHover(hovered ? hovered.userData.name : null, e.clientX - box.left, e.clientY - box.top);
    }
  });
  const endDrag = (e) => {
    if (!drag) return;
    const wasClick = drag.moved < 6;
    drag = null;
    canvas.classList.remove('is-dragging');
    if (wasClick && e.type === 'pointerup') {
      toNdc(e);
      const hit = pick();
      if (hit) onSelect(hit.userData.name);
    }
  };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);
  canvas.addEventListener('pointerleave', () => {
    hovered = null;
    canvas.style.cursor = '';
    onHover(null);
  });

  /* ── Frame ── */
  const t0 = performance.now();
  let last = t0;
  const draw = (now = performance.now()) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const intro = reduced ? 1 : Math.min(1, (now - t0) / 1800);
    const ease = 1 - Math.pow(1 - intro, 4);
    if (!reduced && !drag) {
      // momentum from a drag, settling back to the idle spin
      angle += velocity * dt;
      velocity *= Math.pow(0.04, dt);
      const idle = hovered ? 0.012 : 0.07;
      angle += dt * (idle + (1 - ease) * 0.9);
    }
    pointer.x += (pointer.tx - pointer.x) * 0.05;
    pointer.y += (pointer.ty - pointer.y) * 0.05;
    const scroll = Math.min(1, window.scrollY / window.innerHeight);

    ring.rotation.y = angle + pointer.x * 0.25 + scroll * 0.8;
    tilt.rotation.x = 0.16 + pointer.y * 0.06;
    tilt.position.y = scroll * 1.1;
    ring.scale.setScalar(0.86 + ease * 0.14);

    const dist = camera.userData.dist || 9;
    camera.position.set(0, 0.55, dist + scroll * 1.5);
    camera.lookAt(0, 0.05, 0);

    cards.forEach((m) => {
      const u = m.userData;
      const target = m === hovered ? 1 : 0;
      u.lift += (target - u.lift) * Math.min(1, dt * 10);
      const r = R + u.lift * 0.35;
      m.position.set(Math.sin(u.theta) * r, u.y + u.lift * 0.05, Math.cos(u.theta) * r);
      m.scale.setScalar(1 + u.lift * 0.08);
      m.material.uniforms.lift.value = u.lift;
      if (u.loadedAt) m.material.uniforms.ready.value = reduced ? 1 : Math.min(1, (now - u.loadedAt) / 600);
    });
    renderer.render(scene, camera);
  };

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
  if (reduced) {
    window.addEventListener('scroll', () => requestAnimationFrame(() => draw()), { passive: true });
    canvas.addEventListener('pointermove', () => requestAnimationFrame(() => draw()));
  }

  fit();
  update();
  requestAnimationFrame(() => el.classList.add('is-ready'));
}
