import './style.css';
import { site, services, process, tools, stats } from './data.js';
import { render as renderWork, LAYOUTS, slug } from './work.js';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const img = (name) => `/work/${name}.webp`;
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ───────── Work: one of several layouts. ?layout=grid|stack|index|rail picks one and shows
   a switcher so the layouts can be compared; without it the default layout is used. ───────── */
const params = new URLSearchParams(location.search);
const DEFAULT_LAYOUT = 'rows';
let layout = LAYOUTS[params.get('layout')] ? params.get('layout') : DEFAULT_LAYOUT;
if (!reduced) document.documentElement.classList.add('js-reveal');
let work = renderWork($('#cases'), layout, { reduced });

if (params.has('layout')) {
  document.body.insertAdjacentHTML('beforeend', `
    <nav class="lswitch" aria-label="Projects layout">
      <span class="lswitch__label">Projects layout</span>
      ${Object.entries(LAYOUTS).map(([k, v]) => `<button type="button" data-layout="${k}" aria-pressed="${k === layout}">${v}</button>`).join('')}
    </nav>`);
  $$('.lswitch button').forEach((b) => b.addEventListener('click', () => {
    if (b.dataset.layout === layout) return;
    layout = b.dataset.layout;
    work.destroy();
    work = renderWork($('#cases'), layout, { reduced });
    $$('.lswitch button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    history.replaceState(null, '', `?layout=${layout}${location.hash}`);
    $('#work').scrollIntoView({ block: 'start' });
  }));
}

/* ───────── Services: hovering or focusing a row swaps the preview ───────── */
$('#servicesList').innerHTML = services
  .map((s, i) => `<li><button type="button" class="svc${i === 0 ? ' is-on' : ''}" data-i="${i}"><span class="svc__title">${s.title}</span><span class="svc__text">${s.text}</span></button></li>`)
  .join('');
const frame = $('.services__frame');
frame.innerHTML = services
  .map((s, i) => `<img class="${s.phone ? 'is-phone' : ''}${i === 0 ? ' is-on' : ''}" src="${img(s.shot)}" alt="" loading="lazy" decoding="async" />`)
  .join('');
const caption = $('#servicesPreview figcaption');
const setService = (i) => {
  $$('.svc').forEach((b, j) => b.classList.toggle('is-on', j === i));
  $$('img', frame).forEach((im, j) => im.classList.toggle('is-on', j === i));
  caption.textContent = `From ${services[i].from}`;
};
setService(0);
$$('.svc').forEach((b) => {
  const i = +b.dataset.i;
  b.addEventListener('mouseenter', () => setService(i));
  b.addEventListener('focus', () => setService(i));
  b.addEventListener('click', () => setService(i));
});

/* ───────── Process: the line fills as the section scrolls past ───────── */
$('#steps').insertAdjacentHTML(
  'beforeend',
  process.map((s, i) => `<li class="step"><span class="step__n">${i + 1}</span><h3>${s.title}</h3><p>${s.text}</p></li>`).join(''),
);
const stepsEl = $('#steps');
const fill = $('#stepsFill');
const stepEls = $$('.step');
const onProcessScroll = () => {
  const r = stepsEl.getBoundingClientRect();
  const vh = window.innerHeight;
  const p = Math.min(1, Math.max(0, (vh * 0.8 - r.top) / (r.height + vh * 0.3)));
  fill.style.transform = `scaleX(${p}) scaleY(1)`;
  fill.parentElement.style.setProperty('--p', p);
  stepEls.forEach((el, i) => el.classList.toggle('is-on', p >= (i + 0.4) / stepEls.length || p >= 0.99));
};

$('#tools').textContent = `Built with ${tools.slice(0, -1).join(', ')} and ${tools.at(-1)}.`;
$('#mail').href = `mailto:${site.email}`;
$('#mail').textContent = site.email;
$('#loc').textContent = site.location;
$('#year').textContent = new Date().getFullYear();

/* ───────── Stats: real text first; tiles are drawn over it when WebGL is ready ───────── */
$('#stats').innerHTML = `
  <div class="wrap stats__row">
    <canvas class="stats__canvas" aria-hidden="true"></canvas>
    ${stats.map((s) => `<div class="stat"><span class="stat__num" data-value="${s.value}">${s.value}</span><p class="stat__label">${s.label}</p></div>`).join('')}
  </div>`;

/* ───────── Navigation ───────── */
const nav = $('#nav');
const toggle = $('#navToggle');
const setMenu = (open) => {
  nav.classList.toggle('is-open', open);
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
};
toggle.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
$('#navLinks').addEventListener('click', (e) => e.target.closest('a') && setMenu(false));
window.addEventListener('keydown', (e) => e.key === 'Escape' && setMenu(false));

let lastY = 0;
let ticking = false;
window.addEventListener(
  'scroll',
  () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const y = window.scrollY;
      nav.classList.toggle('is-solid', y > 24);
      nav.classList.toggle('is-hidden', y > 400 && y > lastY && !nav.classList.contains('is-open'));
      lastY = y;
      onProcessScroll();
      ticking = false;
    });
  },
  { passive: true },
);
onProcessScroll();

/* ───────── WebGL scenes: loaded after first paint so text shows immediately ───────── */
const stage = $('#stage');
const tip = $('#heroTip');

const startHero = () =>
  import('./hero3d.js')
    .then((m) =>
      m.mountHero(stage, {
        reduced,
        onHover(name, x, y) {
          if (!name) return tip.classList.remove('is-on');
          $('b', tip).textContent = name;
          tip.style.transform = `translate(${x + 16}px, ${y + 16}px)`;
          tip.classList.add('is-on');
        },
        onSelect(name) {
          tip.classList.remove('is-on');
          work.focus(slug(name));
        },
      }),
    )
    .catch(() => stage.classList.add('is-fallback'));

const startStats = () =>
  import('./stats/build.js')
    .then((m) => m.mount($('.stats__row'), { reduced }))
    .catch(() => $('.stats__row').classList.remove('is-live'));

const idle = (fn, t) => ('requestIdleCallback' in window ? requestIdleCallback(fn, { timeout: t }) : setTimeout(fn, 300));
idle(startHero, 1200);
// The stats scene loads when the row is about to scroll into view.
new IntersectionObserver((entries, o) => {
  if (entries[0].isIntersecting) { o.disconnect(); startStats(); }
}, { rootMargin: '400px 0px' }).observe($('.stats__row'));
