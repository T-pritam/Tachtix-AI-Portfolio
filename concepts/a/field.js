// The Field: the brand's tile texture drawn on a 2D canvas.
// A grid of small tiles anchored to the top-right corner, thinning out by density and opacity
// away from it, with a few tiles turned 45 degrees in the signal colour. Tiles turn and warm up
// around the pointer (or finger) and settle back. Drawn only while the host is on screen.

const Q = Math.PI / 4;
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smoothstep = (a, b, v) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const inOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const expoOut = (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));
// Stable pseudo-random number per grid cell, so the pattern doesn't change on resize.
const hash = (x, y, s) => {
  let h = (x * 374761393 + y * 668265263 + s * 982451653) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
};
// 4x4 ordered-dither thresholds: the field thins out in a regular, designed pattern rather than noise.
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

export function createField(host, canvas, options = {}) {
  const o = {
    ink: '#14110F',
    accent: '#B5472B',
    sizes: (w) => (w < 600 ? [10, 3] : w < 1024 ? [13, 3] : [16, 4]),
    radius: (w) => (w < 600 ? 110 : 160),
    shape: () => 1, // (u, v, w, h) => strength 0..1, u/v are 0..1 from the left/top
    avoid: [], // elements to keep clear of
    margin: 20,
    falloff: 150,
    accentRate: 0.05,
    intro: true,
    introDelay: 0,
    featured: null, // (w, h) => [x, y] near which one tile turns after the build-in
    ripple: false, // automatic slow ripple on touch screens
    still: false, // reduced motion: draw once, no interaction
    ...options,
  };

  const ctx = canvas.getContext('2d');
  const STEPS = 10;
  const inkRGB = rgb(o.ink);
  const accRGB = rgb(o.accent);
  let W = 0, H = 0, dpr = 1, size = 16, step = 20, n = 0;
  let X, Y, A, MIX, HEAT, GLOW, DELAY, ACC;
  let sprites = [];
  let raf = 0, last = 0, visible = false, built = false;
  let introStart = -1, introLen = 0, featured = -1, featuredStart = -1;
  let px = -1e4, py = -1e4, energy = 0, R = 160;
  const ripples = [];
  const isTouch = window.matchMedia('(hover: none)').matches;
  let rippleTimer = 0;

  function makeSprites() {
    sprites = [];
    const pad = 1;
    const px2 = Math.ceil((size + pad * 2) * dpr);
    for (let k = 0; k < STEPS; k++) {
      const t = k / (STEPS - 1);
      const c = document.createElement('canvas');
      c.width = c.height = px2;
      const g = c.getContext('2d');
      const col = inkRGB.map((v, i) => Math.round(v + (accRGB[i] - v) * t));
      g.fillStyle = `rgb(${col.join(',')})`;
      g.scale(dpr, dpr);
      g.beginPath();
      if (g.roundRect) g.roundRect(pad, pad, size, size, 2);
      else g.rect(pad, pad, size, size);
      g.fill();
      sprites.push(c);
    }
  }

  function avoidRects() {
    const hr = host.getBoundingClientRect();
    return o.avoid
      .filter((el) => el && el.offsetParent !== null)
      .map((el) => {
        const r = el.getBoundingClientRect();
        return { l: r.left - hr.left, t: r.top - hr.top, r: r.right - hr.left, b: r.bottom - hr.top };
      });
  }

  function build() {
    const rect = host.getBoundingClientRect();
    W = Math.round(rect.width);
    H = Math.round(rect.height);
    if (!W || !H) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    const [s, g] = o.sizes(W);
    size = s;
    step = s + g;
    R = o.radius(W);
    makeSprites();

    const cols = Math.ceil(W / step) + 1;
    const rows = Math.ceil(H / step) + 1;
    const max = cols * rows;
    X = new Float32Array(max); Y = new Float32Array(max); A = new Float32Array(max);
    MIX = new Float32Array(max); HEAT = new Float32Array(max); GLOW = new Float32Array(max);
    DELAY = new Float32Array(max); ACC = new Uint8Array(max);
    const accGrid = new Uint8Array(max);
    const rects = avoidRects();
    n = 0;
    let best = -1, bestD = 1e9;
    const target = o.featured ? o.featured(W, H) : null;

    // Columns count from the right edge, rows from the top, so the corner tile is cut by the edge.
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = W - c * step;
        const y = r * step;
        let s0 = o.shape(x / W, y / H, W, H);
        for (const q of rects) {
          const dx = Math.max(q.l - x, 0, x - q.r);
          const dy = Math.max(q.t - y, 0, y - q.b);
          s0 *= smoothstep(o.margin, o.margin + o.falloff, Math.hypot(dx, dy));
        }
        if (s0 <= 0.01) continue;
        if ((s0 - 0.05) * 1.3 < BAYER[(r % 4) * 4 + (c % 4)]) continue; // thin out by density
        const i = n++;
        X[i] = x; Y[i] = y;
        A[i] = 0.22 + 0.78 * smoothstep(0.05, 0.75, s0); // and by opacity
        DELAY[i] = (r + c) * 1;
        // About one in twenty tiles is turned, never next to another turned one.
        const gi = r * cols + c;
        const near = (c > 0 && accGrid[gi - 1]) || (r > 0 && (accGrid[gi - cols] || (c > 0 && accGrid[gi - cols - 1]) || (c < cols - 1 && accGrid[gi - cols + 1])));
        if (s0 > 0.6 && hash(c, r, 2) < o.accentRate && !near) {
          ACC[i] = 1; MIX[i] = 1; accGrid[gi] = 1;
        }
        if (target && !ACC[i] && s0 > 0.9) {
          const d = Math.hypot(x - target[0], y - target[1]);
          if (d < bestD) { bestD = d; best = i; }
        }
      }
    }
    // The featured tile must not touch a turned one either.
    if (best >= 0) {
      for (let j = 0; j < n; j++) {
        if (ACC[j] && Math.abs(X[j] - X[best]) < step * 1.5 && Math.abs(Y[j] - Y[best]) < step * 1.5) { ACC[j] = 0; MIX[j] = 0; }
      }
    }
    featured = best;
    // Normalise the build-in stagger to about a second.
    let dmax = 1;
    for (let i = 0; i < n; i++) dmax = Math.max(dmax, DELAY[i]);
    const spread = Math.min(900, 22 * dmax);
    for (let i = 0; i < n; i++) DELAY[i] = (DELAY[i] / dmax) * spread;
    introLen = spread + 450;

    if (o.still || !o.intro || built) {
      if (featured >= 0) { ACC[featured] = 1; MIX[featured] = 1; }
      featuredStart = -2;
    }
    built = true;
    kick();
  }

  function frame(now) {
    raf = 0;
    if (!visible || !n) return;
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
    last = now;
    if (introStart < 0 && o.intro && !o.still && featuredStart !== -2) introStart = now + o.introDelay;
    const introT = introStart < 0 ? 1e9 : now - introStart;
    let active = false;

    // The single turn at the end of the build-in.
    if (featuredStart === -1 && featured >= 0 && introT > introLen + 150) {
      featuredStart = now; ACC[featured] = 1;
    }
    if (featuredStart > 0 && featured >= 0) {
      const k = clamp01((now - featuredStart) / 700);
      MIX[featured] = k;
      if (k < 1) active = true; else featuredStart = -2;
    }

    energy *= Math.exp(-dt / 0.24);
    if (energy < 0.002) energy = 0;
    const rise = 1 - Math.exp(-dt / 0.07);
    const fall = Math.exp(-dt / 0.3);
    const gfall = Math.exp(-dt / 0.55);
    const R2 = R * R;
    const inner = R * 0.5;

    for (let k = ripples.length - 1; k >= 0; k--) {
      const rp = ripples[k];
      rp.r = ((now - rp.t0) / 1000) * rp.speed;
      if (rp.r > rp.max) ripples.splice(k, 1);
    }
    if (ripples.length || energy) active = true;

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const half = size / 2 + 1;
    const span = size + 2;

    for (let i = 0; i < n; i++) {
      const x = X[i], y = Y[i];
      let tgt = 0, g = 0;
      if (energy) {
        const dx = x - px, dy = y - py, d2 = dx * dx + dy * dy;
        if (d2 < R2) {
          const d = Math.sqrt(d2);
          tgt = (1 - smoothstep(R * 0.15, R, d)) * energy;
          g = (1 - smoothstep(0, inner, d)) * energy;
        }
      }
      for (let k = 0; k < ripples.length; k++) {
        const rp = ripples[k];
        const d = Math.hypot(x - rp.x, y - rp.y);
        const ring = 1 - Math.abs(d - rp.r) / rp.w;
        if (ring > 0) {
          const fade = 1 - rp.r / rp.max;
          const v = inOut(ring) * rp.amp * fade;
          if (v > tgt) tgt = v;
          if (v * 0.45 > g) g = v * 0.45;
        }
      }
      let h = HEAT[i];
      h = tgt > h ? h + (tgt - h) * rise : tgt + (h - tgt) * fall;
      if (h < 0.001) h = 0;
      HEAT[i] = h;
      let gl = GLOW[i] * gfall;
      if (g > gl) gl = g;
      if (gl < 0.004) gl = 0;
      GLOW[i] = gl;
      if (h || gl) active = true;

      let sc = 1, al = A[i];
      if (introT < DELAY[i] + 450) {
        const k = clamp01((introT - DELAY[i]) / 450);
        if (k <= 0) { active = true; continue; }
        const e = expoOut(k);
        sc = 0.35 + 0.65 * e;
        al *= e;
        active = true;
      }
      const m = MIX[i];
      const ang = Q * Math.abs(inOut(m) - inOut(clamp01(h)));
      const ci = Math.round(Math.max(gl, m) * (STEPS - 1));
      const cs = Math.cos(ang) * sc * dpr, sn = Math.sin(ang) * sc * dpr;
      ctx.globalAlpha = al;
      ctx.setTransform(cs, sn, -sn, cs, x * dpr, y * dpr);
      ctx.drawImage(sprites[ci], -half, -half, span, span);
    }
    ctx.globalAlpha = 1;
    if (active && !o.still) raf = requestAnimationFrame(frame);
    else last = 0;
  }

  function kick() {
    if (!raf && visible && built) {
      raf = requestAnimationFrame(frame);
    }
  }

  // Input: mouse and pen through pointer events, fingers through touch events (so the page still scrolls).
  function point(clientX, clientY, boost) {
    const r = canvas.getBoundingClientRect();
    const nx = clientX - r.left, ny = clientY - r.top;
    const moved = Math.hypot(nx - px, ny - py);
    px = nx; py = ny;
    energy = Math.min(1, Math.max(energy, 0.5) + Math.min(moved, 80) / 80 * boost);
    kick();
  }
  const onPointer = (e) => { if (e.pointerType !== 'touch') point(e.clientX, e.clientY, 0.6); };
  const onTouch = (e) => { const t = e.touches[0]; if (t) point(t.clientX, t.clientY, 0.8); };

  function ripple() {
    if (!visible || !W) return;
    const t = o.featured ? o.featured(W, H) : [W * 0.8, H * 0.2];
    ripples.push({ x: t[0] + (Math.random() - 0.5) * W * 0.3, y: t[1] + (Math.random() - 0.5) * H * 0.2, t0: performance.now(), speed: 220, w: R * 0.55, amp: 0.85, max: Math.hypot(W, H) * 0.75 });
    kick();
  }

  if (!o.still) {
    host.addEventListener('pointermove', onPointer, { passive: true });
    host.addEventListener('pointerdown', onPointer, { passive: true });
    host.addEventListener('touchstart', onTouch, { passive: true });
    host.addEventListener('touchmove', onTouch, { passive: true });
  }

  const io = new IntersectionObserver(([en]) => {
    visible = en.isIntersecting;
    if (visible) {
      if (!built) build();
      kick();
      if (o.ripple && isTouch && !o.still && !rippleTimer) rippleTimer = setInterval(ripple, 4800);
    } else {
      if (raf) cancelAnimationFrame(raf);
      raf = 0; last = 0;
      clearInterval(rippleTimer); rippleTimer = 0;
    }
  }, { rootMargin: '80px 0px' });
  io.observe(host);

  let lastW = 0, lastH = 0;
  const ro = new ResizeObserver(() => {
    const r = host.getBoundingClientRect();
    // Ignore small height changes from mobile toolbars showing and hiding.
    if (Math.round(r.width) === lastW && Math.abs(r.height - lastH) < 80) return;
    lastW = Math.round(r.width); lastH = r.height;
    if (built) build();
  });
  ro.observe(host);

  return {
    rebuild() { if (built) build(); },
    ripple,
  };
}
