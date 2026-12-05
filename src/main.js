import '@fontsource-variable/bricolage-grotesque';
import '@fontsource-variable/geist';
import './style.css';
import { site, projects, services, process, tools, stats } from './data.js';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const img = (name) => `/work/${name}.webp`;
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(pointer: fine)').matches;

/* ───────── Case studies ───────── */
const caseHTML = (p) => `
  <article class="case${p.web ? '' : ' case--phones'}" id="${slug(p.name)}" style="--brand:${p.brand}">
    <div class="case__text">
      <h3>${p.name}</h3>
      <p class="case__where">${p.sector}, ${p.place}</p>
      <p class="case__line">${p.line}</p>
      <ul class="case__built">${p.built.map((b) => `<li>${b}</li>`).join('')}</ul>
      <ul class="case__surfaces" aria-label="Delivered">${p.surfaces.map((s) => `<li>${s}</li>`).join('')}</ul>
    </div>
    <figure class="case__media">
      ${p.web ? `<img class="shot shot--web" src="${img(p.web)}" alt="${p.name} on the web" width="1280" height="800" loading="lazy" decoding="async" />` : ''}
      ${p.phones.map((ph, i) => `<img class="shot shot--phone shot--p${i}" src="${img(ph)}" alt="${p.name} mobile app" width="600" height="1298" loading="lazy" decoding="async" />`).join('')}
    </figure>
  </article>`;

const next = String(projects.length + 1);
$('#cases').innerHTML =
  projects.map(caseHTML).join('') +
  `<article class="case case--next">
    <div class="case__text">
      <h3>Your product could be number ${next}.</h3>
      <p class="case__line">Tell us what your customers and staff struggle with today. We’ll show you what we would build.</p>
      <a class="btn btn--gold" href="#contact">Start a project</a>
    </div>
    <div class="case__media case__media--next" aria-hidden="true"><span>${next}</span></div>
  </article>`;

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

/* ───────── Stats: real text first, particles drawn over it when WebGL is ready ───────── */
$('#statsRow').insertAdjacentHTML(
  'beforeend',
  stats.map((s) => `<div class="stat"><div class="stat__num" data-value="${s.value}"><span>${s.value}</span></div><p>${s.label}</p></div>`).join(''),
);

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

/* ───────── Case studies rise into place once, when first seen ───────── */
if (!reduced && 'IntersectionObserver' in window) {
  document.documentElement.classList.add('js-reveal');
  const io = new IntersectionObserver(
    (entries) => entries.forEach((e) => e.isIntersecting && (e.target.classList.add('is-in'), io.unobserve(e.target))),
    { rootMargin: '0px 0px -12% 0px' },
  );
  $$('.case').forEach((el) => io.observe(el));
}

/* ───────── WebGL scenes: loaded after first paint so text shows immediately ───────── */
const stage = $('#stage');
const tip = $('#heroTip');
if (!finePointer) $('#heroHint').textContent = 'Swipe the screens to spin them. Tap one to open the project.';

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
          $(`#${slug(name)}`)?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
        },
      }),
    )
    .catch(() => stage.classList.add('is-fallback'));

const startStats = () =>
  import('./stats3d.js')
    .then((m) => m.mountStats($('#statsRow'), $('#statsCanvas'), { reduced }))
    .catch(() => {});

const idle = (fn, t) => ('requestIdleCallback' in window ? requestIdleCallback(fn, { timeout: t }) : setTimeout(fn, 300));
idle(startHero, 1200);
// The stats scene loads when the section is about to scroll into view.
new IntersectionObserver((entries, o) => {
  if (entries[0].isIntersecting) { o.disconnect(); startStats(); }
}, { rootMargin: '400px 0px' }).observe($('#statsRow'));
