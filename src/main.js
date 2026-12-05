import '@fontsource-variable/bricolage-grotesque';
import '@fontsource-variable/geist';
import './style.css';
import { site, projects, services, process, tools } from './data.js';

const $ = (s, el = document) => el.querySelector(s);
const img = (name) => `/work/${name}.webp`;
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ───────── Content ───────── */
const caseHTML = (p) => {
  const two = !p.web; // phone-only projects show two phones side by side
  return `
  <article class="case${two ? ' case--phones' : ''}" style="--brand:${p.brand}">
    <div class="case__text">
      <h3>${p.name}</h3>
      <p class="case__where">${p.sector}, ${p.place}</p>
      <p class="case__line">${p.line}</p>
      <ul class="case__built">${p.built.map((b) => `<li>${b}</li>`).join('')}</ul>
      <ul class="case__surfaces" aria-label="Delivered">${p.surfaces.map((s) => `<li>${s}</li>`).join('')}</ul>
    </div>
    <figure class="case__media">
      ${p.web ? `<img class="shot shot--web" src="${img(p.web)}" alt="${p.name} on the web" width="1280" height="800" loading="lazy" decoding="async" />` : ''}
      ${p.phones
        .map((ph, i) => `<img class="shot shot--phone shot--p${i}" src="${img(ph)}" alt="${p.name} mobile app" width="600" height="1298" loading="lazy" decoding="async" />`)
        .join('')}
    </figure>
  </article>`;
};

$('#cases').innerHTML = projects.map(caseHTML).join('');
$('#services-list').innerHTML = services.map((s) => `<li><h3>${s.title}</h3><p>${s.text}</p></li>`).join('');
$('#steps').innerHTML = process.map((s) => `<li><h3>${s.title}</h3><p>${s.text}</p></li>`).join('');
$('#tools').textContent = `Built with ${tools.slice(0, -1).join(', ')} and ${tools.at(-1)}.`;
$('#mail').href = `mailto:${site.email}`;
$('#mail').textContent = site.email;
$('#loc').textContent = site.location;
$('#year').textContent = new Date().getFullYear();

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
window.addEventListener(
  'scroll',
  () => {
    const y = window.scrollY;
    nav.classList.toggle('is-solid', y > 24);
    nav.classList.toggle('is-hidden', y > 400 && y > lastY && !nav.classList.contains('is-open'));
    lastY = y;
  },
  { passive: true },
);

/* ───────── Case studies: the screens rise into place once, when first seen ───────── */
if (!reduced && 'IntersectionObserver' in window) {
  document.documentElement.classList.add('js-reveal');
  const io = new IntersectionObserver(
    (entries) => entries.forEach((e) => e.isIntersecting && (e.target.classList.add('is-in'), io.unobserve(e.target))),
    { rootMargin: '0px 0px -12% 0px' },
  );
  document.querySelectorAll('.case').forEach((el) => io.observe(el));
}

/* ───────── Hero 3D: loaded after first paint so text shows immediately ───────── */
const stage = $('#stage');
const start3D = () =>
  import('./hero3d.js')
    .then((m) => m.mountHero(stage, { reduced }))
    .catch(() => stage.classList.add('is-fallback'));
if ('requestIdleCallback' in window) requestIdleCallback(start3D, { timeout: 1200 });
else setTimeout(start3D, 300);
