// The wall: every project as one tile in an asymmetric mosaic, a filter row, and the project sheet.
import { gsap, reduced, projects, groups, imgTag, mark } from '../shared/kit.js';
import { Flip } from 'gsap/Flip';

gsap.registerPlugin(Flip);

const where = (p) => `${p.sector} in ${p.place}`;
const list = (a) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}`);
const alt = (p, s) => `${p.name}${/admin/.test(s.name) ? ' admin' : ''} ${s.kind === 'web' ? 'on the web' : 'on a phone'}`;
const web = (p) => p.screens.find((s) => s.kind === 'web');
const phones = (p) => p.screens.filter((s) => s.kind === 'phone');

const mqMobile = window.matchMedia('(max-width: 759px)');

// Rows alternate between two cells (7 + 5 columns) and three cells (4 + 4 + 4), so any set packs cleanly.
function rowsFor(n) {
  if (n <= 3) return [n];
  const rows = [];
  let rem = n, next = 2;
  while (rem > 0) {
    if (rem <= 3) { rows.push(rem); break; }
    if (rem === 4) { rows.push(2, 2); break; }
    rows.push(next); rem -= next; next = 5 - next;
  }
  return rows;
}

function layout(items) {
  const out = [];
  let flip = false;
  rowsFor(items.length).forEach((count) => {
    const row = items.splice(0, count);
    if (count === 1) out.push({ p: row[0], shape: 'big', c: 12, r: 5 });
    if (count === 2) {
      const spans = flip ? [5, 7] : [7, 5];
      row.forEach((p, i) => out.push({ p, shape: spans[i] === 7 ? 'big' : 'mid', c: spans[i], r: 4 }));
      flip = !flip;
    }
    if (count === 3) row.forEach((p) => out.push({ p, shape: 'small', c: 4, r: 5 }));
  });
  // On phones small cells pair up two to a row; a lone one becomes a full-width cell.
  if (mqMobile.matches) {
    for (let i = 0; i < out.length; ) {
      let j = i;
      while (j < out.length && out[j].shape === 'small') j++;
      if ((j - i) % 2) out[j - 1].shape = 'mid';
      i = j === i ? i + 1 : j;
    }
  }
  return out;
}

function frameImg(s, p, cls, sizes) {
  return `<span class="wf wf--${s.kind} ${cls}">${imgTag(s.name, s.kind, { alt: alt(p, s), sizes })}</span>`;
}

function media(p, shape) {
  const w = web(p), ph = phones(p);
  if (shape === 'small' || !w) {
    const two = shape !== 'small' && ph.length > 1;
    return `<span class="pose pose--phones${two ? ' is-two' : ''}">${ph
      .slice(0, two ? 2 : 1)
      .map((s) => frameImg(s, p, '', '(max-width: 759px) 40vw, 260px'))
      .join('')}</span>`;
  }
  if (shape === 'mid' && ph.length) {
    return `<span class="pose pose--pair">${frameImg(w, p, 'pair__web', '(max-width: 759px) 80vw, 420px')}${frameImg(ph[0], p, 'pair__phone', '(max-width: 759px) 26vw, 140px')}</span>`;
  }
  return `<span class="pose pose--web">${frameImg(w, p, '', '(max-width: 759px) 86vw, 640px')}</span>`;
}

export function initWall() {
  const wall = document.querySelector('.wall');
  const filters = document.querySelector('.filters');
  if (!wall) return;

  // Filter row
  filters.innerHTML = ['All', ...groups]
    .map((g, i) => `<li><button type="button" class="filter" aria-pressed="${i === 0}" data-group="${g}"><span class="tile" aria-hidden="true"></span>${g}</button></li>`)
    .join('');

  // One cell per project
  wall.innerHTML = projects
    .map(
      (p) => `<li class="cell" data-id="${p.id}" data-group="${p.group}">
        <a class="cell__link" href="#${p.id}" aria-label="${p.name}, ${where(p)}. Open project">
          <span class="cell__media"></span>
          <span class="cell__tile" aria-hidden="true"></span>
          <span class="cell__cap" aria-hidden="true"><span class="cell__name">${p.name}</span><span class="cell__where">${where(p)}</span></span>
        </a>
      </li>`
    )
    .join('');
  const cells = [...wall.querySelectorAll('.cell')];
  const byId = Object.fromEntries(cells.map((c) => [c.dataset.id, c]));
  let current = 'All';
  let visibleList = projects;

  function apply() {
    visibleList = projects.filter((p) => current === 'All' || p.group === current);
    const shown = new Set(visibleList.map((p) => p.id));
    cells.forEach((c) => c.classList.toggle('is-hidden', !shown.has(c.dataset.id)));
    layout([...visibleList]).forEach(({ p, shape, c, r }, i) => {
      const el = byId[p.id];
      el.style.order = i;
      el.style.setProperty('--c', c);
      el.style.setProperty('--r', r);
      if (el.dataset.shape !== shape) {
        el.dataset.shape = shape;
        el.querySelector('.cell__media').innerHTML = media(p, shape);
      }
    });
  }
  apply();
  mqMobile.addEventListener('change', apply);

  filters.addEventListener('click', (e) => {
    const b = e.target.closest('.filter');
    if (!b || b.dataset.group === current) return;
    current = b.dataset.group;
    filters.querySelectorAll('.filter').forEach((f) => f.setAttribute('aria-pressed', f === b));
    if (reduced) return apply();
    const state = Flip.getState(cells);
    const h0 = wall.offsetHeight;
    apply();
    const h1 = wall.offsetHeight;
    // Hold the wall's height while the cells move, so the page below doesn't jump.
    gsap.fromTo(wall, { height: h0 }, { height: h1, duration: 0.8, ease: 'expo.out', clearProps: 'height' });
    Flip.from(state, {
      duration: 0.8,
      ease: 'expo.out',
      absolute: true,
      stagger: 0.02,
      onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.94 }, { opacity: 1, scale: 1, duration: 0.6, delay: 0.15, ease: 'expo.out' }),
      onLeave: (els) => gsap.to(els, { opacity: 0, scale: 0.94, duration: 0.3, ease: 'power2.in' }),
    });
  });

  // Gentle entrance for the wall, once.
  if (!reduced) {
    gsap.set(cells, { opacity: 0, y: 32 });
    const io = new IntersectionObserver((entries) => {
      const ins = entries.filter((e) => e.isIntersecting).map((e) => e.target);
      if (!ins.length) return;
      ins.forEach((t) => io.unobserve(t));
      gsap.to(ins, { opacity: 1, y: 0, duration: 1, ease: 'expo.out', stagger: 0.08 });
    }, { rootMargin: '0px 0px -10% 0px' });
    cells.forEach((c) => io.observe(c));
  }

  initSheet(wall, () => visibleList);
}

function initSheet(wall, getList) {
  const sheet = document.querySelector('.sheet');
  const body = sheet.querySelector('.sheet__body');
  const title = sheet.querySelector('.sheet__title');
  const content = sheet.querySelector('.sheet__content');
  const strip = sheet.querySelector('.strip');
  const btnPrev = sheet.querySelector('[data-prev]');
  const btnNext = sheet.querySelector('[data-next]');
  const btnClose = sheet.querySelector('[data-close]');
  const outside = [...document.querySelectorAll('body > header, body > main, body > footer')];
  let openId = null, opener = null, tween = null, drag = null;

  const listFor = () => (getList().some((p) => p.id === openId) ? getList() : projects);
  const neighbours = () => {
    const l = listFor();
    const i = l.findIndex((p) => p.id === openId);
    return [l[(i - 1 + l.length) % l.length], l[(i + 1) % l.length]];
  };

  function fill(p) {
    title.textContent = p.name;
    sheet.querySelector('.sheet__where').textContent = where(p);
    sheet.querySelector('.sheet__line').textContent = p.line;
    sheet.querySelector('.sheet__built').innerHTML = p.built.map((b) => `<li><span class="tile" aria-hidden="true"></span>${b}</li>`).join('');
    sheet.querySelector('.sheet__surfaces').textContent = list(p.surfaces);
    strip.innerHTML = p.screens
      .map((s, i) => `<li class="shot shot--${s.kind}"><span class="frame">${imgTag(s.name, s.kind, { alt: alt(p, s), lazy: i > 2, sizes: s.kind === 'web' ? '(max-width: 759px) 90vw, 1000px' : '(max-width: 759px) 50vw, 300px' })}</span></li>`)
      .join('');
    strip.scrollLeft = 0;
    const [prev, next] = neighbours();
    btnPrev.querySelector('.sheet__nm').textContent = prev.name;
    btnNext.querySelector('.sheet__nm').textContent = next.name;
    btnPrev.setAttribute('aria-label', `Previous project: ${prev.name}`);
    btnNext.setAttribute('aria-label', `Next project: ${next.name}`);
  }

  function lock(on) {
    if (window.__lenis) on ? window.__lenis.stop() : window.__lenis.start();
    document.documentElement.classList.toggle('is-locked', on);
    outside.forEach((el) => (el.inert = on));
  }

  function open(id, { from } = {}) {
    const p = projects.find((x) => x.id === id);
    if (!p) return;
    if (openId) return swap(id);
    openId = id;
    opener = from || document.activeElement;
    fill(p);
    sheet.hidden = false;
    lock(true);
    history.replaceState(null, '', `#${id}`);
    body.scrollTop = 0;
    if (!reduced) {
      tween?.kill();
      tween = gsap.timeline()
        .fromTo(sheet, { yPercent: 100 }, { yPercent: 0, duration: 0.9, ease: 'expo.out' })
        .fromTo(content.children, { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, ease: 'expo.out', stagger: 0.06 }, 0.25)
        .fromTo(strip.children, { x: 80, opacity: 0 }, { x: 0, opacity: 1, duration: 1, ease: 'expo.out', stagger: 0.05 }, 0.35);
    }
    setupDrag();
    btnClose.focus({ preventScroll: true });
  }

  function swap(id) {
    const p = projects.find((x) => x.id === id);
    if (!p || id === openId) return;
    openId = id;
    history.replaceState(null, '', `#${id}`);
    if (reduced) { fill(p); body.scrollTop = 0; return; }
    tween?.kill();
    tween = gsap.timeline()
      .to([content, strip], { opacity: 0, y: -16, duration: 0.25, ease: 'power2.in' })
      .add(() => { fill(p); body.scrollTop = 0; })
      .set(strip, { opacity: 1, y: 0 })
      .fromTo(content, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.7, ease: 'expo.out' })
      .fromTo(strip.children, { x: 60, opacity: 0 }, { x: 0, opacity: 1, duration: 0.8, ease: 'expo.out', stagger: 0.04 }, '<0.05');
  }

  function close() {
    if (!openId) return;
    openId = null;
    history.replaceState(null, '', location.pathname + location.search);
    const done = () => {
      sheet.hidden = true;
      lock(false);
      opener?.focus?.({ preventScroll: true });
    };
    if (reduced) return done();
    tween?.kill();
    tween = gsap.to(sheet, { yPercent: 100, duration: 0.6, ease: 'power3.inOut', onComplete: done });
  }

  // Drag the strip with a mouse; it glides on a little after release. Touch uses native scrolling.
  function setupDrag() {
    if (drag || !window.matchMedia('(pointer: fine)').matches) return;
    drag = true;
    let x0 = 0, s0 = 0, lastX = 0, lastT = 0, v = 0, down = false, moved = false;
    strip.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      down = true; moved = false;
      x0 = lastX = e.clientX; s0 = strip.scrollLeft; lastT = performance.now(); v = 0;
      gsap.killTweensOf(strip);
    });
    window.addEventListener('pointermove', (e) => {
      if (!down) return;
      const dx = e.clientX - x0;
      if (!moved && Math.abs(dx) > 4) { moved = true; strip.classList.add('is-dragging'); strip.setPointerCapture?.(e.pointerId); }
      if (!moved) return;
      strip.scrollLeft = s0 - dx;
      const now = performance.now();
      v = 0.8 * ((e.clientX - lastX) / Math.max(1, now - lastT)) + 0.2 * v;
      lastX = e.clientX; lastT = now;
    });
    window.addEventListener('pointerup', () => {
      if (!down) return;
      down = false;
      strip.classList.remove('is-dragging');
      if (moved && Math.abs(v) > 0.05) gsap.to(strip, { scrollLeft: strip.scrollLeft - v * 420, duration: 1, ease: 'expo.out' });
    });
  }

  function stepStrip(dir) {
    const items = [...strip.children];
    const left = strip.scrollLeft;
    const pad = parseFloat(getComputedStyle(strip).paddingLeft) || 0;
    const xs = items.map((el) => el.offsetLeft - pad);
    const target = dir > 0 ? xs.find((x) => x > left + 4) : [...xs].reverse().find((x) => x < left - 4);
    if (target === undefined) return;
    const max = strip.scrollWidth - strip.clientWidth;
    gsap.to(strip, { scrollLeft: Math.min(Math.max(target, 0), max), duration: reduced ? 0 : 0.7, ease: 'expo.out' });
  }

  wall.addEventListener('click', (e) => {
    const a = e.target.closest('.cell__link');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    e.stopPropagation();
    open(a.closest('.cell').dataset.id, { from: a });
  });
  btnClose.addEventListener('click', close);
  btnPrev.addEventListener('click', () => swap(neighbours()[0].id));
  btnNext.addEventListener('click', () => swap(neighbours()[1].id));

  sheet.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); stepStrip(e.key === 'ArrowRight' ? 1 : -1); }
    if (e.key === 'Tab') {
      // Keep focus inside the sheet.
      const f = [...sheet.querySelectorAll('button, [href], [tabindex]:not([tabindex="-1"])')].filter((el) => !el.disabled && el.offsetParent !== null);
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  const fromHash = () => {
    const id = decodeURIComponent(location.hash.slice(1));
    if (projects.some((p) => p.id === id)) open(id);
    else if (!id && openId) close();
  };
  window.addEventListener('hashchange', fromHash);
  fromHash();

  // Draw the sheet's small mark.
  const m = sheet.querySelector('.sheet__mark');
  if (m) m.innerHTML = mark({ ink: '#FAF7F2', turn: '#C9664C', size: 24 });
}
