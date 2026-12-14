// Concept C: Light table. The real screens lead: a draggable table of screens in the hero,
// then each project as a chapter with a sticky device stage that changes as you scroll.
import { gsap, ScrollTrigger, smooth, reduced, projects, services, process, email, year, src, srcset, switcher } from '../shared/kit.js';
import { mountStats } from '../shared/stats.js';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(SplitText);
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const lenis = smooth();
mountStats(document.getElementById('stats'), { reduced });
const expo = (t) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t));
const desktop = window.matchMedia('(min-width: 900px)');

// ---------- Markup helpers ----------
const altFor = (p, s) => `${p.name}${/admin/.test(s.name) ? ' admin' : ''} ${s.kind === 'web' ? 'on the web' : 'on a phone'}`;
const lower = (t) => (/^[A-Z]{2,}/.test(t) ? t : t.charAt(0).toLowerCase() + t.slice(1));
const list = (arr) => (arr.length < 2 ? arr.join('') : `${arr.slice(0, -1).join(', ')} and ${arr[arr.length - 1]}`);

// An image inside an Ink device frame. `defer` keeps the real source in data- attributes until needed.
function dev(s, { alt = '', sizes, lazy = true, defer = false, cls = '' } = {}) {
  const w = s.kind === 'web';
  const sz = sizes || (w ? '(max-width: 899px) 86vw, 640px' : '(max-width: 899px) 40vw, 300px');
  const a = defer
    ? `data-src="${src(s.name)}" data-srcset="${srcset(s.name, s.kind)}"`
    : `src="${src(s.name)}" srcset="${srcset(s.name, s.kind)}"`;
  return `<div class="dev dev--${s.kind} ${cls}"><img ${a} sizes="${sz}" width="${w ? 1280 : 600}" height="${w ? 800 : 1298}" alt="${alt}"${lazy ? ' loading="lazy"' : ''} decoding="async" draggable="false" /></div>`;
}

// A project's stage steps: the web display, then its phones (two at a time), then any extra web screens.
function stepsFor(p) {
  const webs = p.screens.filter((s) => s.kind === 'web');
  const phones = p.screens.filter((s) => s.kind === 'phone');
  const steps = [];
  if (webs[0]) steps.push([webs[0]]);
  for (let i = 0; i < phones.length; i += 2) steps.push(phones.slice(i, i + 2));
  webs.slice(1).forEach((w) => steps.push([w]));
  return steps;
}

// ---------- Header and menu ----------
const top = $('[data-top]');
const onScroll = () => top.classList.toggle('is-scrolled', window.scrollY > 8);
onScroll();
window.addEventListener('scroll', onScroll, { passive: true });

const menuBtn = $('[data-menu-btn]');
const menu = $('[data-menu]');
function setMenu(open) {
  menuBtn.setAttribute('aria-expanded', String(open));
  menu.hidden = !open;
  document.body.style.overflow = open ? 'hidden' : '';
  if (lenis) open ? lenis.stop() : lenis.start();
  if (open) $('a', menu).focus();
}
menuBtn.addEventListener('click', () => setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'));
menu.addEventListener('click', (e) => e.target.closest('a') && setMenu(false));
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !menu.hidden) { setMenu(false); menuBtn.focus(); }
});
desktop.addEventListener('change', (e) => e.matches && !menu.hidden && setMenu(false));

// ---------- Contact and footer details ----------
$$('[data-email]').forEach((a) => { a.href = `mailto:${email}`; a.textContent = email; });
$$('[data-mail]').forEach((a) => { a.href = `mailto:${email}?subject=${encodeURIComponent('A new project')}`; });
$('[data-copy]').textContent = `© ${year} Tachtix. Based in India, with clients in India, Oman, Australia and the US.`;

// ---------- Scrolling to a chapter (rail, light table) ----------
let jumping = false;
let jumpTimer;
function chapterOffset(ch) {
  if (!desktop.matches) {
    const strip = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--strip')) || 0;
    return -(top.offsetHeight + strip) + 1;
  }
  const text = $('.ch__text', ch);
  const pad = parseFloat(getComputedStyle(ch).paddingTop);
  return -(parseFloat(getComputedStyle(text).top) - pad);
}
function goTo(id) {
  const ch = document.getElementById(id);
  if (!ch) return;
  const i = chapters.indexOf(ch);
  const y = Math.max(0, ch.getBoundingClientRect().top + window.scrollY + chapterOffset(ch));
  if (!lenis) { window.scrollTo(0, y); return; }
  const done = () => { jumping = false; clearTimeout(jumpTimer); resync(); };
  jumping = true;
  if (i > -1) { show(i, 0); setActive(i, 0); }
  clearTimeout(jumpTimer);
  jumpTimer = setTimeout(done, 2400);
  lenis.scrollTo(y, { duration: 1.4, easing: expo, onComplete: done });
}

// ---------- Hero: headline and the light table ----------
const track = $('[data-track]');
const table = $('[data-table]');
const sizes = ['', 'is-s', '', '', 'is-s', ''];
function tableSet(clone) {
  return `<div class="table__set"${clone ? ' aria-hidden="true" inert' : ''}>${projects
    .map((p, i) => {
      const picks = p.screens.slice(0, 2);
      return `<div class="table__group">${picks
        .map((s, j) => {
          const size = sizes[(i * 2 + j) % sizes.length];
          const eager = !clone && i < 3;
          return `<a class="tf ${size}" href="#${p.id}" data-go="${p.id}"${clone ? ' tabindex="-1"' : ''} aria-label="${altFor(p, s)}. Go to the project.">${dev(s, { alt: '', lazy: !eager, sizes: s.kind === 'web' ? '480px' : '180px' })}<span class="tf__tag" aria-hidden="true">${p.name}</span></a>`;
        })
        .join('')}</div>`;
    })
    .join('')}</div>`;
}
track.innerHTML = tableSet(false) + tableSet(true);

(function lightTable() {
  const set = $('.table__set', track);
  let W = set.offsetWidth;
  let x = 0;
  let v = 0;
  let drift = reduced ? 0 : -26;
  let driftNow = 0;
  let hover = false;
  let focusIn = false;
  let down = false;
  let moved = false;
  let startX = 0;
  let lastX = 0;
  let lastT = 0;
  let inView = true;

  const wrap = () => { if (W > 0) { x = ((x % W) - W) % W; } };
  const paint = () => { track.style.transform = `translate3d(${x.toFixed(2)}px,0,0)`; };
  const measure = () => { W = set.offsetWidth; wrap(); paint(); };
  // Start with the first screen lined up under the headline.
  x = $('.hero__title').getBoundingClientRect().left - set.offsetWidth;
  window.addEventListener('resize', measure);
  window.addEventListener('load', measure);
  paint();

  gsap.ticker.add((_, dtMs) => {
    if (!inView || down) return;
    const dt = Math.min(dtMs, 64) / 1000;
    const target = hover || focusIn ? drift * 0.15 : drift;
    driftNow += (target - driftNow) * Math.min(1, dt * 2.2);
    x += (driftNow + v) * dt;
    v *= Math.exp(-dt * 2.6);
    if (Math.abs(v) < 0.5) v = 0;
    wrap();
    paint();
  });

  new IntersectionObserver(([e]) => { inView = e.isIntersecting; }).observe(table);

  table.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') hover = true; });
  table.addEventListener('pointerleave', () => { hover = false; });
  table.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    down = true; moved = false;
    startX = lastX = e.clientX; lastT = performance.now(); v = 0;
  });
  window.addEventListener('pointermove', (e) => {
    if (!down) return;
    const now = performance.now();
    const dx = e.clientX - lastX;
    if (!moved && Math.abs(e.clientX - startX) > 6) { moved = true; table.classList.add('is-dragging'); }
    if (moved) {
      x += dx; wrap(); paint();
      const dt = Math.max(1, now - lastT);
      v = v * 0.4 + (dx / dt) * 1000 * 0.6;
    }
    lastX = e.clientX; lastT = now;
  });
  const up = () => {
    if (!down) return;
    down = false;
    table.classList.remove('is-dragging');
    if (performance.now() - lastT > 80) v = 0;
    setTimeout(() => { moved = false; }, 60);
    v = Math.max(-3000, Math.min(3000, v));
    if (reduced) v = 0;
  };
  window.addEventListener('pointerup', up);
  window.addEventListener('pointercancel', up);
  // Horizontal trackpad swipes move the table too.
  table.addEventListener('wheel', (e) => {
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { e.preventDefault(); x -= e.deltaX; v = 0; wrap(); paint(); }
  }, { passive: false });
  // A click goes to the chapter, unless it ended a drag.
  table.addEventListener('click', (e) => {
    const a = e.target.closest('[data-go]');
    if (!a) return;
    e.preventDefault(); e.stopPropagation();
    if (moved) { moved = false; return; }
    goTo(a.dataset.go);
  }, true);
  // Keyboard: bring the focused screen into view and hold the drift.
  table.addEventListener('focusin', (e) => {
    focusIn = true;
    const a = e.target.closest('.tf');
    if (!a) return;
    table.scrollLeft = 0;
    const r = a.getBoundingClientRect();
    const pad = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--pad')) || 24;
    if (r.left < pad || r.right > window.innerWidth - pad) { x -= r.left - Math.max(pad, (window.innerWidth - r.width) / 2); v = 0; wrap(); paint(); }
  });
  table.addEventListener('focusout', () => { focusIn = false; });

  // Intro: headline lines rise while the frames slide in from the right.
  if (!reduced) {
    const intro = () => {
      const title = $('[data-split]');
      const split = SplitText.create(title, { type: 'lines', mask: 'lines', linesClass: 'line', autoSplit: false });
      $$('.line', title).forEach((l) => l.parentElement?.classList.add('line-mask'));
      gsap.set(['[data-split]', '[data-rise]', '[data-track]'], { opacity: 1 });
      const frames = $$('.table__set:first-child .tf', track).slice(0, 10);
      const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
      tl.from(split.lines, { yPercent: 105, duration: 1.4, stagger: 0.09 }, 0)
        .from('[data-rise]', { y: 18, opacity: 0, duration: 1.2, stagger: 0.08 }, 0.35)
        .from(frames, { x: () => window.innerWidth * 0.7, opacity: 0, duration: 1.8, stagger: 0.07 }, 0.15)
        .add(() => { driftNow = 0; }, 0);
    };
    document.fonts.ready.then(intro);
  }
})();

// ---------- Work: chapters, rail and stage ----------
const rail = $('[data-rail] ol');
const chaptersEl = $('[data-chapters]');
const stage = $('[data-stage]');
const allSteps = projects.map(stepsFor);

rail.innerHTML = projects
  .map((p) => `<li><a href="#${p.id}" data-go="${p.id}"><span class="rail__tile" aria-hidden="true"></span>${p.name}</a></li>`)
  .join('');

chaptersEl.innerHTML = projects
  .map((p, i) => {
    const steps = allSteps[i];
    return `<article class="ch" id="${p.id}" style="--steps:${steps.length}" aria-labelledby="${p.id}-name">
      <div class="ch__text">
        <h3 class="ch__name" id="${p.id}-name">${p.name}</h3>
        <p class="ch__meta">${p.sector} in ${p.place}</p>
        <p class="ch__line">${p.line}</p>
        <ul class="ch__built">${p.built.map((b) => `<li>${b}</li>`).join('')}</ul>
        <p class="ch__surf"><b>What we shipped</b>${list(p.surfaces.map((s, k) => (k ? lower(s) : s)))}</p>
      </div>
      <div class="reel">
        <div class="reel__track" tabindex="0" aria-label="${p.name} screens, scroll sideways">${p.screens.map((s) => dev(s, { alt: altFor(p, s) })).join('')}</div>
        ${p.screens.length > 1 ? `<div class="reel__dots" aria-hidden="true">${p.screens.map((_, k) => `<span${k ? '' : ' class="is-on"'}></span>`).join('')}</div>` : ''}
      </div>
    </article>`;
  })
  .join('');

stage.innerHTML =
  projects
    .map((p, i) =>
      allSteps[i]
        .map((step, j) => `<div class="scene scene--${step.length}${i + j === 0 ? ' is-first' : ''}" data-ch="${i}" data-st="${j}">${step
          .map((s) => dev(s, { alt: altFor(p, s), defer: true, lazy: false, sizes: s.kind === 'web' ? '(max-width: 1199px) 60vw, 860px' : '320px' }))
          .join('')}</div>`)
        .join(''))
    .join('') + '<div class="stage__dots" aria-hidden="true"></div>';

const chapters = $$('.ch', chaptersEl);
const railLinks = $$('a', rail);
const scenes = projects.map((_, i) => $$(`.scene[data-ch="${i}"]`, stage));
const dots = $('.stage__dots', stage);

// Load stage images for the chapters around the current one.
function prime(i) {
  for (let k = Math.max(0, i - 1); k <= Math.min(projects.length - 1, i + 2); k++) {
    scenes[k].forEach((sc) => $$('img[data-src]', sc).forEach((img) => {
      img.srcset = img.dataset.srcset; img.src = img.dataset.src;
      img.removeAttribute('data-src'); img.removeAttribute('data-srcset');
    }));
  }
}

let cur = { ci: 0, sj: 0 };
let shown = scenes[0][0];
gsap.set(scenes.flat().filter((s) => s !== shown), { autoAlpha: 0 });
gsap.set(shown, { autoAlpha: 1 });
prime(0);

function renderDots(ci, sj) {
  const n = allSteps[ci].length;
  if (dots.childElementCount !== n || dots.dataset.ch !== String(ci)) {
    dots.dataset.ch = ci;
    dots.innerHTML = n > 1 ? Array.from({ length: n }, () => '<span></span>').join('') : '';
  }
  [...dots.children].forEach((d, k) => d.classList.toggle('is-on', k === sj));
}
renderDots(0, 0);

function show(ci, sj) {
  const next = scenes[ci][sj];
  if (!next || next === shown) return;
  const prev = shown;
  const prevCi = +prev.dataset.ch;
  const forward = ci > prevCi || (ci === prevCi && sj > +prev.dataset.st);
  const d = forward ? 1 : -1;
  shown = next;
  prime(ci);
  renderDots(ci, sj);
  if (reduced) { gsap.set(prev, { autoAlpha: 0 }); gsap.set(next, { autoAlpha: 1 }); return; }
  if (ci === prevCi) {
    gsap.to(prev, { autoAlpha: 0, xPercent: -5 * d, duration: 0.7, ease: 'expo.out', overwrite: true });
    gsap.fromTo(next, { autoAlpha: 0, xPercent: 7 * d, yPercent: 0, scale: 1 }, { autoAlpha: 1, xPercent: 0, duration: 1.1, ease: 'expo.out', overwrite: true });
  } else {
    gsap.to(prev, { autoAlpha: 0, yPercent: -9 * d, scale: 0.94, duration: 0.8, ease: 'expo.out', overwrite: true });
    gsap.fromTo(next, { autoAlpha: 0, yPercent: 11 * d, xPercent: 0, scale: 0.96 }, { autoAlpha: 1, yPercent: 0, scale: 1, duration: 1.2, ease: 'expo.out', overwrite: true });
    const devs = next.children;
    if (devs.length > 1) gsap.fromTo(devs, { y: 28 * d }, { y: 0, duration: 1.2, stagger: 0.08, ease: 'expo.out', overwrite: true });
  }
}

function centreRail(a) {
  const box = rail.parentElement;
  if (box.scrollWidth <= box.clientWidth + 1) return;
  const left = a.offsetLeft - (box.clientWidth - a.offsetWidth) / 2;
  box.scrollTo({ left: Math.max(0, left), behavior: reduced ? 'auto' : 'smooth' });
}

function setActive(ci, sj) {
  if (cur.ci !== ci) {
    railLinks.forEach((a, k) => {
      a.classList.toggle('is-on', k === ci);
      k === ci ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current');
    });
    chapters.forEach((c, k) => c.classList.toggle('is-on', k === ci));
    centreRail(railLinks[ci]);
  }
  cur = { ci, sj };
}
railLinks[0].classList.add('is-on');
railLinks[0].setAttribute('aria-current', 'true');
chapters[0].classList.add('is-on');

const triggers = [];
chapters.forEach((ch, i) => {
  const n = allSteps[i].length;
  const update = (self) => {
    if (!self.isActive) return;
    const sj = Math.min(n - 1, Math.floor(self.progress * n));
    if (jumping) return;
    setActive(i, sj);
    show(i, sj);
  };
  triggers.push(ScrollTrigger.create({ trigger: ch, start: 'top 50%', end: 'bottom 50%', onUpdate: update, onToggle: update }));
});
// After a programmatic jump, put the rail and stage back in line with where the page really is.
function resync() {
  ScrollTrigger.update();
  const t = triggers.find((tr) => tr.isActive);
  if (t) t.vars.onUpdate(t);
}

$('[data-rail]').addEventListener('click', (e) => {
  const a = e.target.closest('[data-go]');
  if (!a) return;
  e.preventDefault(); e.stopPropagation();
  goTo(a.dataset.go);
});

// Reel dots follow the swipe position.
$$('.reel').forEach((reel) => {
  const t = $('.reel__track', reel);
  const ds = $$('.reel__dots span', reel);
  if (!ds.length) return;
  const items = [...t.children];
  let raf = 0;
  t.addEventListener('scroll', () => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      const atEnd = t.scrollLeft + t.clientWidth >= t.scrollWidth - 4;
      let k = 0;
      if (atEnd) k = items.length - 1;
      else items.forEach((it, idx) => { if (it.offsetLeft - t.offsetLeft - 24 <= t.scrollLeft) k = idx; });
      ds.forEach((d, idx) => d.classList.toggle('is-on', idx === k));
    });
  }, { passive: true });
});

// ---------- Services ----------
$('[data-services]').innerHTML = services
  .map((s) => {
    const shot = { name: s.shot, kind: s.phone ? 'phone' : 'web' };
    const alt = `${s.from}${/kitchen/.test(s.shot) ? ' kitchen display' : ''} ${s.phone ? 'on a phone' : 'on the web'}`;
    return `<li>
      <span class="svc__corner" aria-hidden="true"></span>
      <div class="svc__shot">${dev(shot, { alt, sizes: s.phone ? '120px' : '(max-width: 899px) 80vw, 340px' })}</div>
      <h3>${s.title}</h3>
      <p>${s.text}</p>
      <p class="svc__from">Screen from ${s.from}</p>
    </li>`;
  })
  .join('');

// ---------- How we work: a hairline fills and each step arrives as it is reached ----------
const stepsEl = $('[data-steps]');
stepsEl.insertAdjacentHTML('beforeend', process
  .map((s, i) => `<li class="step${i === process.length - 1 ? ' is-last' : ''}"><span class="step__node" aria-hidden="true"></span><span class="step__n">Step ${i + 1}</span><h3>${s.title}</h3><p>${s.text}</p></li>`)
  .join(''));
const stepItems = $$('.step', stepsEl);
const fill = $('[data-fill]');
// The hairline runs from the first node to the last, across on wide screens and down on phones.
const line = $('.steps__line');
function placeLine() {
  const a = $('.step__node', stepItems[0]).getBoundingClientRect();
  const b = $('.step__node', stepItems[stepItems.length - 1]).getBoundingClientRect();
  const box = line.parentElement.getBoundingClientRect();
  const across = desktop.matches;
  Object.assign(line.style, {
    left: `${a.left - box.left + a.width / 2}px`,
    top: `${a.top - box.top + a.height / 2}px`,
    width: across ? `${b.left - a.left}px` : '1px',
    height: across ? '1px' : `${b.top - a.top}px`,
  });
}
placeLine();
window.addEventListener('resize', placeLine);
window.addEventListener('load', placeLine);
document.fonts.ready.then(placeLine);
if (reduced) {
  stepItems.forEach((s) => s.classList.add('is-on'));
  gsap.set(fill, { scaleX: 1, scaleY: 1 });
} else {
  ScrollTrigger.create({
    trigger: stepsEl,
    start: 'top 85%',
    end: 'top 30%',
    onUpdate: (self) => {
      const p = self.progress;
      gsap.to(fill, { [desktop.matches ? 'scaleX' : 'scaleY']: p, [desktop.matches ? 'scaleY' : 'scaleX']: 1, duration: 0.5, ease: 'power3.out', overwrite: true });
      stepItems.forEach((s, i) => s.classList.toggle('is-on', p >= (i / (stepItems.length - 1)) * 0.97));
    },
    onEnter: () => stepItems[0].classList.add('is-on'),
  });
}

// ---------- Contact: screens drift past the right edge ----------
const peekPicks = ['tach-phone', 'album-web', 'staffkey-web', 'hls-phone', 'maison-de-build-phone', 'plotcity-web', 'ira-admin-web', 'fifth-element-phone', 'truviews-phone', 'aem-web'];
const peekSet = () => {
  const rows = [];
  for (let i = 0; i < peekPicks.length; i += 2) rows.push(peekPicks.slice(i, i + 2));
  return `<div class="peek__set">${rows
    .map((r, k) => `<div class="peek__row"${k % 2 ? ' style="margin-left:56px"' : ''}>${r
      .map((n) => dev({ name: n, kind: /phone/.test(n) ? 'phone' : 'web' }, { sizes: /phone/.test(n) ? '150px' : '420px' }))
      .join('')}</div>`)
    .join('')}</div>`;
};
$('[data-peek]').innerHTML = peekSet() + peekSet();

// ---------- Keep ScrollTrigger in step with late layout ----------
const refresh = () => ScrollTrigger.refresh();
window.addEventListener('load', refresh);
document.fonts.ready.then(refresh);
desktop.addEventListener('change', refresh);

switcher('c');
