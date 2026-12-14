// Concept B: Index. Big type, a list of the work that opens in place, and a few quiet details.
import { gsap, ScrollTrigger, smooth, reduced, projects, groups, services, process, tools, email, year, imgTag, switcher } from '../shared/kit.js';
import { mountStats } from '../shared/stats.js';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(SplitText);

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = gsap.utils.clamp;
const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
const desktop = window.matchMedia('(min-width: 761px)');
const lenis = smooth();
const EXPO = 'expo.out';

switcher('b');
mountStats(document.getElementById('stats'), { reduced, ink: '#FAF7F2', turn: '#C9664C' });

// ---------- Static content ----------
$$('[data-email]').forEach((a) => { a.textContent = email; a.href = `mailto:${email}`; });
$$('[data-mailto]').forEach((a) => { a.href = `mailto:${email}?subject=${encodeURIComponent('A new project')}`; });
$$('[data-year]').forEach((el) => { el.textContent = year; });

// Live local time in Hyderabad, updated on the minute
const clockEl = $('[data-clock]');
const clockFmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
(function tick() {
  const now = new Date();
  clockEl.textContent = `${clockFmt.format(now)} in Hyderabad`;
  clockEl.dateTime = now.toISOString();
  setTimeout(tick, 60000 - (now.getSeconds() * 1000 + now.getMilliseconds()) + 30);
})();

// ---------- The index ----------
const altFor = (p, s) => {
  const admin = s.name.includes('admin') ? ' admin' : '';
  return s.kind === 'web' ? `${p.name}${admin} on the web` : `${p.name}${admin} app on a phone`;
};
const shotSizes = (kind) => (kind === 'web' ? '(max-width: 760px) 460px, 700px' : '(max-width: 760px) 140px, 210px');

const list = $('#index');
list.innerHTML = projects
  .map((p) => {
    const first = p.screens[0];
    return `<li class="row" id="${p.id}" data-group="${p.group}">
  <h3 class="row__h"><button class="row__head grid" type="button" id="${p.id}-btn" aria-expanded="false" aria-controls="${p.id}-panel">
    <span class="row__name"><span class="row__tile" aria-hidden="true"></span><span class="row__label">${p.name}</span></span>
    <span class="row__kind"><span>${p.sector}</span><span>${p.place}</span></span>
    <span class="row__surf">${p.surfaces.map((x) => `<span class="nw">${x}</span>`).join(', ')}</span>
    <span class="row__thumb ${first.kind}" aria-hidden="true">${imgTag(first.name, first.kind, { sizes: first.kind === 'web' ? '72px' : '24px' })}</span>
    <span class="row__icon" aria-hidden="true"></span>
  </button></h3>
  <div class="row__panel" id="${p.id}-panel" role="region" aria-labelledby="${p.id}-btn" hidden>
    <div class="panel">
      <div class="panel__top grid">
        <p class="panel__lead">${p.line}</p>
        <div class="panel__built">
          <h4>What we built</h4>
          <ul>${p.built.map((b) => `<li>${b}</li>`).join('')}</ul>
          <p class="panel__surf">Delivered: ${p.surfaces.join(', ')}</p>
        </div>
      </div>
      <div class="gallery" tabindex="0" role="group" aria-label="${p.name} screens">
        <div class="gallery__track">${p.screens
          .map((s) => `<figure class="shot shot--${s.kind}">${imgTag(s.name, s.kind, { alt: altFor(p, s), sizes: shotSizes(s.kind) })}</figure>`)
          .join('')}</div>
      </div>
      <div class="panel__foot">
        <p class="panel__hint"><span class="mouse">Drag sideways to see every screen</span><span class="touch">Swipe to see every screen</span></p>
        <button class="panel__close" type="button">Close<span class="x" aria-hidden="true"></span></button>
      </div>
    </div>
  </div>
</li>`;
  })
  .join('');

const rows = $$('.row', list);
const byRow = new Map(rows.map((r) => [r, projects.find((p) => p.id === r.id)]));
const headerH = () => $('#hd').offsetHeight;
const refresh = () => ScrollTrigger.refresh();

function scrollToY(y, instant) {
  y = Math.max(0, y);
  if (lenis) lenis.scrollTo(y, instant ? { immediate: true, force: true } : { duration: 1.1, force: true });
  else window.scrollTo(0, y);
}

let openRow = null;

function closeRow(row, { instant = false } = {}) {
  const panel = $('.row__panel', row);
  row.classList.remove('is-open');
  $('.row__head', row).setAttribute('aria-expanded', 'false');
  if (openRow === row) openRow = null;
  if (instant || reduced) {
    gsap.killTweensOf(panel);
    gsap.set(panel, { height: 0 });
    panel.hidden = true;
    refresh();
    return;
  }
  gsap.to(panel, { height: 0, duration: 0.75, ease: EXPO, overwrite: true, onComplete: () => { panel.hidden = true; refresh(); } });
}

function openProject(row, { instant = false, scroll = true } = {}) {
  if (openRow === row) return;
  const prev = openRow;
  let shift = 0;
  if (prev) {
    // A row above that closes moves this one up by its panel's height
    if (prev.compareDocumentPosition(row) & Node.DOCUMENT_POSITION_FOLLOWING) shift = $('.row__panel', prev).offsetHeight;
    closeRow(prev, { instant });
  }
  openRow = row;
  const panel = $('.row__panel', row);
  row.classList.add('is-open');
  $('.row__head', row).setAttribute('aria-expanded', 'true');
  panel.hidden = false;
  hidePeek();

  if (instant || reduced) {
    gsap.set(panel, { height: 'auto' });
    refresh();
  } else {
    gsap.fromTo(panel, { height: 0 }, {
      height: 'auto', duration: 0.95, ease: EXPO, overwrite: true,
      onComplete: () => { gsap.set(panel, { height: 'auto' }); refresh(); },
    });
    gsap.fromTo($$('.panel__lead, .panel__built, .shot, .panel__foot', panel), { y: 28, opacity: 0 }, {
      y: 0, opacity: 1, duration: 1, ease: EXPO, stagger: 0.035, delay: 0.12, overwrite: true, clearProps: 'transform,opacity',
    });
  }
  initDrag($('.gallery', row));
  history.replaceState(null, '', `#${row.id}`);

  if (scroll) {
    const top = row.getBoundingClientRect().top + window.scrollY - shift;
    const goingUp = top < window.scrollY;
    scrollToY(top - (goingUp ? headerH() + 8 : 8), instant);
  }
}

function toggle(row) {
  if (openRow === row) {
    closeRow(row);
    history.replaceState(null, '', location.pathname + location.search);
  } else openProject(row);
}

list.addEventListener('click', (e) => {
  const head = e.target.closest('.row__head');
  if (head) return toggle(head.closest('.row'));
  const close = e.target.closest('.panel__close');
  if (close) {
    const row = close.closest('.row');
    const top = row.getBoundingClientRect().top;
    closeRow(row);
    history.replaceState(null, '', location.pathname + location.search);
    if (top < 0) scrollToY(top + window.scrollY - headerH() - 8);
    $('.row__head', row).focus({ preventScroll: true });
  }
});

// Open a project from the URL hash, on load and when the hash changes
function fromHash(instant) {
  const id = decodeURIComponent(location.hash.slice(1));
  const row = id && document.getElementById(id);
  if (row && row.classList.contains('row')) {
    if (row.hidden) setFilter('all', true);
    openProject(row, { instant });
    return true;
  }
  return false;
}
window.addEventListener('hashchange', () => fromHash(false));

// ---------- Filters ----------
const filters = $('#filters');
filters.innerHTML = ['all', ...groups]
  .map((g) => `<button class="filter" type="button" data-group="${g}" aria-pressed="${g === 'all'}">${g === 'all' ? 'All' : g}</button>`)
  .join('');
let filterTl = null;

function setFilter(group, instant = false) {
  $$('.filter', filters).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.group === group)));
  if (filterTl) filterTl.progress(1).kill();
  const show = (r) => group === 'all' || r.dataset.group === group;
  const leaving = rows.filter((r) => !show(r) && !r.hidden);
  const entering = rows.filter((r) => show(r) && r.hidden);
  if (openRow && !show(openRow)) {
    closeRow(openRow, { instant: true });
    history.replaceState(null, '', location.pathname + location.search);
  }
  hidePeek();
  if (instant || reduced) {
    leaving.forEach((r) => { r.hidden = true; });
    entering.forEach((r) => { r.hidden = false; });
    refresh();
    return;
  }
  filterTl = gsap.timeline({ onComplete: refresh });
  if (leaving.length) {
    filterTl.to(leaving, {
      height: 0, opacity: 0, duration: 0.55, ease: EXPO, stagger: 0.03, overflow: 'hidden',
      onComplete: () => leaving.forEach((r) => { r.hidden = true; gsap.set(r, { clearProps: 'height,opacity,overflow' }); }),
    });
  }
  if (entering.length) {
    filterTl.add(() => entering.forEach((r) => { r.hidden = false; }), leaving.length ? 0.3 : 0);
    filterTl.fromTo(entering, { height: 0, opacity: 0, overflow: 'hidden' }, {
      height: 'auto', opacity: 1, duration: 0.8, ease: EXPO, stagger: 0.04, immediateRender: false,
      clearProps: 'height,opacity,overflow',
    }, leaving.length ? 0.3 : 0);
    filterTl.fromTo(entering.map((r) => $('.row__name', r)), { yPercent: 40 }, {
      yPercent: 0, duration: 0.9, ease: EXPO, stagger: 0.04, immediateRender: false, clearProps: 'transform',
    }, '<');
  }
}
filters.addEventListener('click', (e) => {
  const b = e.target.closest('.filter');
  if (b && b.getAttribute('aria-pressed') !== 'true') setFilter(b.dataset.group);
});

// ---------- Gallery: drag to scroll with a little momentum (mouse only; touch scrolls natively) ----------
function initDrag(g) {
  if (!g) return;
  // When every screen fits there is nothing to drag and no hint to show
  const fits = g.scrollWidth <= g.clientWidth + 2;
  g.closest('.panel').classList.toggle('is-fit', fits);
  g.classList.toggle('is-drag', !fits && fine.matches);
  if (fits || g.dataset.drag || !fine.matches) return;
  g.dataset.drag = '1';
  let down = false, startX = 0, startLeft = 0, lastX = 0, lastT = 0, v = 0, moved = 0;
  g.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0 || !g.classList.contains('is-drag')) return;
    down = true; moved = 0; startX = lastX = e.clientX; startLeft = g.scrollLeft; lastT = performance.now(); v = 0;
    gsap.killTweensOf(g);
    g.setPointerCapture(e.pointerId);
    g.classList.add('is-dragging');
  });
  g.addEventListener('pointermove', (e) => {
    if (!down) return;
    const now = performance.now();
    const dx = e.clientX - lastX;
    v = 0.8 * (dx / Math.max(1, now - lastT)) + 0.2 * v;
    lastX = e.clientX; lastT = now;
    moved = Math.max(moved, Math.abs(e.clientX - startX));
    g.scrollLeft = startLeft - (e.clientX - startX);
  });
  const end = () => {
    if (!down) return;
    down = false;
    g.classList.remove('is-dragging');
    if (!reduced && Math.abs(v) > 0.05) gsap.to(g, { scrollLeft: g.scrollLeft - v * 380, duration: 1.1, ease: EXPO });
  };
  g.addEventListener('pointerup', end);
  g.addEventListener('pointercancel', end);
  g.addEventListener('dragstart', (e) => e.preventDefault());
}

window.addEventListener('resize', () => { if (openRow) initDrag($('.gallery', openRow)); });

// ---------- Floating preview (desktop, fine pointer) ----------
let hidePeek = () => {};
function initPeek() {
  const peek = document.createElement('div');
  peek.className = 'peek';
  peek.setAttribute('aria-hidden', 'true');
  peek.innerHTML = '<div class="peek__screen"><img alt="" decoding="async" /><img alt="" decoding="async" /></div>';
  document.body.append(peek);
  const layers = $$('img', peek);
  let front = 0, token = 0, active = null, idx = 0, timer = 0, visible = false;
  let mx = -999, my = -999, lastX = 0;
  const xTo = gsap.quickTo(peek, 'x', { duration: 0.75, ease: 'power3' });
  const yTo = gsap.quickTo(peek, 'y', { duration: 0.75, ease: 'power3' });
  const rTo = gsap.quickTo(peek, 'rotation', { duration: 0.5, ease: 'power2' });
  const preloaded = new Set();

  const fileFor = (s) => (s.kind === 'web' ? `/work/${s.name}-640.webp 640w, /work/${s.name}.webp 1280w` : `/work/${s.name}-300.webp 300w, /work/${s.name}.webp 600w`);
  const setScreen = (s) => {
    const my = ++token;
    const back = layers[1 - front];
    back.className = s.kind;
    back.sizes = s.kind === 'web' ? '396px' : '120px';
    back.srcset = fileFor(s);
    back.src = `/work/${s.name}${s.kind === 'web' ? '-640' : '-300'}.webp`;
    back.decode().catch(() => {}).then(() => {
      if (my !== token) return;
      gsap.to(back, { opacity: 1, duration: 0.5, ease: 'power2.out', overwrite: true });
      gsap.to(layers[front], { opacity: 0, duration: 0.5, ease: 'power2.out', overwrite: true });
      front = 1 - front;
    });
  };

  const target = () => {
    const w = peek.offsetWidth, h = peek.offsetHeight, vw = window.innerWidth, vh = window.innerHeight;
    // Sit to the right of the pointer on the left of the screen and slide across to its left side
    const t = clamp(0, 1, (mx / vw - 0.42) / 0.3);
    const s = t * t * (3 - 2 * t);
    const off = 48 + (-w - 96) * s;
    return [clamp(16, vw - w - 16, mx + off), clamp(16, vh - h - 16, my - h / 2)];
  };

  const tilt = () => {
    const x = gsap.getProperty(peek, 'x');
    rTo(clamp(-7, 7, (x - lastX) * 0.45));
    lastX = x;
  };

  const show = (row) => {
    if (row === active) return;
    active = row;
    clearInterval(timer);
    if (!row) return hide();
    const p = byRow.get(row);
    idx = 0;
    setScreen(p.screens[0]);
    if (p.screens.length > 1) timer = setInterval(() => { idx = (idx + 1) % p.screens.length; setScreen(p.screens[idx]); }, 1200);
    if (!visible) {
      visible = true;
      const [x, y] = target();
      xTo(x, x); yTo(y, y); lastX = x;
      gsap.ticker.add(tilt);
      gsap.fromTo(peek, { autoAlpha: 0, scale: 0.88 }, { autoAlpha: 1, scale: 1, duration: 0.55, ease: EXPO, overwrite: 'auto' });
    }
  };
  const hide = () => {
    active = null;
    clearInterval(timer);
    if (!visible) return;
    visible = false;
    gsap.ticker.remove(tilt);
    gsap.to(peek, { autoAlpha: 0, scale: 0.92, rotation: 0, duration: 0.35, ease: 'power2.out', overwrite: 'auto' });
  };
  hidePeek = hide;

  const rowAt = (el) => {
    const head = el && el.closest && el.closest('.row__head');
    const row = head && head.closest('.row');
    return row && !row.classList.contains('is-open') ? row : null;
  };
  const update = (el) => {
    if (!desktop.matches) return hide();
    show(rowAt(el));
    if (visible) { const [x, y] = target(); xTo(x); yTo(y); }
  };

  list.addEventListener('pointerenter', () => {
    rows.forEach((r) => {
      const s = byRow.get(r).screens[0];
      if (preloaded.has(s.name)) return;
      preloaded.add(s.name);
      const i = new Image();
      i.src = `/work/${s.name}${s.kind === 'web' ? '-640' : '-300'}.webp`;
    });
  }, { once: true });
  list.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    mx = e.clientX; my = e.clientY;
    update(e.target);
  });
  list.addEventListener('pointerleave', hide);
  // The list scrolls under a still pointer: check what is under it now
  const onScroll = () => { if (mx > -999 && visible) update(document.elementFromPoint(mx, my)); };
  if (lenis) lenis.on('scroll', onScroll); else window.addEventListener('scroll', onScroll, { passive: true });
}

// ---------- Custom cursor (an addition to the system cursor) ----------
function initCursor() {
  const c = document.createElement('div');
  c.className = 'cursor';
  c.setAttribute('aria-hidden', 'true');
  c.innerHTML = '<span class="cursor__ring"><span class="cursor__label"></span></span><span class="cursor__dot"></span>';
  document.body.append(c);
  const label = $('.cursor__label', c);
  const xTo = gsap.quickTo(c, 'x', { duration: 0.28, ease: 'power3' });
  const yTo = gsap.quickTo(c, 'y', { duration: 0.28, ease: 'power3' });
  let first = true, lx = 0, ly = 0;
  const state = (el) => {
    if (!el || !el.closest) return '';
    const head = el.closest('.row__head');
    if (head) { label.textContent = head.getAttribute('aria-expanded') === 'true' ? 'Close' : 'Open'; return 'ring'; }
    if (el.closest('.gallery.is-drag')) { label.textContent = 'Drag'; return 'ring'; }
    if (el.closest('a, button')) return 'link';
    return '';
  };
  window.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    lx = e.clientX; ly = e.clientY;
    if (first) { xTo(lx, lx); yTo(ly, ly); first = false; } else { xTo(lx); yTo(ly); }
    c.classList.add('is-on');
    c.dataset.state = state(e.target);
  });
  document.documentElement.addEventListener('pointerleave', () => c.classList.remove('is-on'));
  list.addEventListener('click', () => requestAnimationFrame(() => { c.dataset.state = state(document.elementFromPoint(lx, ly)); }));
  const onScroll = () => { if (!first) c.dataset.state = state(document.elementFromPoint(lx, ly)); };
  if (lenis) lenis.on('scroll', onScroll);
}

if (fine.matches && !reduced) {
  initPeek();
  initCursor();
}

// ---------- Header: hide on the way down, return on the way up ----------
const hd = $('#hd');
const menuBtn = $('.hd__menu');
const menu = $('#menu');
let menuOpen = false;
let lastY = window.scrollY;
function onPageScroll() {
  const y = window.scrollY;
  const dy = y - lastY;
  lastY = y;
  hd.classList.toggle('is-scrolled', y > 8);
  if (menuOpen || Math.abs(dy) < 1) return;
  if (dy > 0 && y > 160) hd.classList.add('is-hidden');
  else if (dy < 0) hd.classList.remove('is-hidden');
}
window.addEventListener('scroll', onPageScroll, { passive: true });
onPageScroll();
hd.addEventListener('focusin', () => hd.classList.remove('is-hidden'));

// Mobile menu
function setMenu(open) {
  menuOpen = open;
  menuBtn.setAttribute('aria-expanded', String(open));
  $('.hd__menu-label', menuBtn).textContent = open ? 'Close' : 'Menu';
  menu.hidden = !open;
  hd.classList.remove('is-hidden');
  if (lenis) open ? lenis.stop() : lenis.start();
  document.documentElement.style.overflow = open ? 'hidden' : '';
  if (open) {
    if (!reduced) {
      gsap.fromTo($$('.menu__nav a', menu), { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.8, ease: EXPO, stagger: 0.05 });
      gsap.fromTo('.menu__foot', { opacity: 0 }, { opacity: 1, duration: 0.6, delay: 0.25 });
    }
    $('.menu__nav a', menu).focus({ preventScroll: true });
  }
}
menuBtn.addEventListener('click', () => setMenu(!menuOpen));
menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if (menuOpen) { setMenu(false); menuBtn.focus(); }
});
desktop.addEventListener('change', (e) => { if (e.matches && menuOpen) setMenu(false); });

// The turned tile in the header mark leans toward the pointer
const turn = $('.hd__turn');
if (turn && fine.matches && !reduced) {
  gsap.set(turn, { svgOrigin: '36.286 7.714', rotation: 45 });
  const rTo = gsap.quickTo(turn, 'rotation', { duration: 1, ease: 'expo.out' });
  let angle = 45;
  window.addEventListener('pointermove', (e) => {
    const r = turn.getBoundingClientRect();
    if (!r.width) return;
    const a = (Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180) / Math.PI;
    // The tile looks the same every 90°, so take the nearest equivalent angle and never spin the long way
    angle += ((((a - angle) % 90) + 135) % 90) - 45;
    rTo(angle);
  });
}

// ---------- Services, process, tools ----------
$('#svc-list').innerHTML = services
  .map((s) => `<li class="svc"><h3><span class="svc__tile" aria-hidden="true"></span>${s.title}</h3><p>${s.text}</p></li>`)
  .join('');
$('#steps').innerHTML = process
  .map((s, i) => `<li class="step"><span class="step__n">${i + 1}</span><h3>${s.title}</h3><p>${s.text}</p></li>`)
  .join('');
$('#tools').innerHTML = `<span>Built with</span> ${tools.slice(0, -1).join(', ')} and ${tools[tools.length - 1]}.`;

const steps = $$('.step');
if (reduced) {
  steps.forEach((s) => s.classList.add('is-on'));
} else {
  // Services light up one at a time: the one nearest the middle of the screen is lit
  const svcs = $$('.svc');
  const tiles = svcs.map((s) => $('.svc__tile', s));
  const light = () => {
    const vh = window.innerHeight;
    const lit = svcs.map((el) => {
      const r = el.getBoundingClientRect();
      return clamp(0, 1, 1 - Math.abs(r.top + r.height / 2 - vh * 0.5) / (vh * 0.24));
    });
    svcs.forEach((el, i) => {
      el.style.opacity = (0.2 + 0.8 * lit[i]).toFixed(3);
      tiles[i].style.transform = `rotate(${(45 * lit[i]).toFixed(2)}deg) scale(${(0.6 + 0.4 * lit[i]).toFixed(3)})`;
    });
  };
  ScrollTrigger.create({ trigger: '#svc-list', start: 'top bottom', end: 'bottom top', onUpdate: light, onRefresh: light });

  // How we work: a line draws across and each step turns on as it is reached
  const mm = gsap.matchMedia();
  mm.add({ wide: '(min-width: 761px)', narrow: '(max-width: 760px)' }, (ctx) => {
    const prop = ctx.conditions.wide ? 'scaleX' : 'scaleY';
    gsap.fromTo('.steps__fill', { [prop]: 0 }, {
      [prop]: 1, ease: 'none',
      scrollTrigger: {
        trigger: '.steps', start: ctx.conditions.wide ? 'top 72%' : 'top 70%', end: ctx.conditions.wide ? 'bottom 62%' : 'bottom 55%', scrub: 0.6,
        onUpdate(self) {
          const n = steps.length;
          steps.forEach((s, i) => s.classList.toggle('is-on', ctx.conditions.wide ? self.progress >= i / n + 0.02 : self.progress >= (i / n) * 1.05 + 0.02));
        },
      },
    });
  });
}

// ---------- Big type: lines rise from a mask ----------
function riseLines(el, vars) {
  return SplitText.create(el, {
    type: 'lines', mask: 'lines', linesClass: 'line', autoSplit: true,
    onSplit(self) {
      gsap.set(el, { visibility: 'visible' });
      return gsap.from(self.lines, { yPercent: 108, duration: 1, ease: EXPO, stagger: 0.085, ...vars });
    },
  });
}

// ---------- Footer wordmark, from the lockup's own letter paths ----------
const ftMark = $('#ft-mark');
ftMark.innerHTML = $$('.hd__logo path.wm').map((p) => `<path class="ft__l" d="${p.getAttribute('d')}" fill="currentColor"/>`).join('');

document.fonts.ready.then(() => {
  if (!reduced) {
    riseLines($('.hero__title'), { delay: 0.1 });
    gsap.from('.hero__facts > *', { opacity: 0, y: 14, duration: 1, ease: EXPO, stagger: 0.06, delay: 0.6, clearProps: 'transform,opacity' });
    riseLines($('.contact__title'), { scrollTrigger: { trigger: '.contact__title', start: 'top 82%' } });
    gsap.from('.ft__l', {
      y: 46, ease: 'none', stagger: 0.12,
      scrollTrigger: { trigger: ftMark, start: 'top bottom', end: 'bottom bottom', scrub: 0.6 },
    });
    $$('.work__title, .services__title, .process__title').forEach((t) => riseLines(t, { scrollTrigger: { trigger: t, start: 'top 88%' } }));
  }
  if (!fromHash(true)) refresh();
});

// Magnetic button in the contact section
const magnet = $('.magnet');
if (magnet && fine.matches && !reduced) {
  const btn = $('.btn', magnet);
  const mxTo = gsap.quickTo(btn, 'x', { duration: 0.7, ease: EXPO });
  const myTo = gsap.quickTo(btn, 'y', { duration: 0.7, ease: EXPO });
  const R = 40;
  window.addEventListener('pointermove', (e) => {
    const r = magnet.getBoundingClientRect();
    if (r.bottom < -R || r.top > window.innerHeight + R) return;
    const inside = e.clientX > r.left - R && e.clientX < r.right + R && e.clientY > r.top - R && e.clientY < r.bottom + R;
    if (inside) {
      mxTo(clamp(-14, 14, (e.clientX - (r.left + r.width / 2)) * 0.22));
      myTo(clamp(-10, 10, (e.clientY - (r.top + r.height / 2)) * 0.3));
    } else { mxTo(0); myTo(0); }
  });
}
