// Concept A: Field. The brand's tile system as the interface.
import { gsap, ScrollTrigger, smooth, reduced, services, process, email, year, imgTag, switcher } from '../shared/kit.js';
import { mountStats } from '../shared/stats.js';
import { SplitText } from 'gsap/SplitText';
import { createField } from './field.js';
import { initWall } from './wall.js';

gsap.registerPlugin(SplitText);
smooth();
switcher('a');
mountStats(document.getElementById('stats'), { reduced });

// Contact details and year
const mailto = `mailto:${email}?subject=${encodeURIComponent('New project')}`;
document.querySelectorAll('[data-mailto]').forEach((a) => (a.href = mailto));
document.querySelectorAll('[data-email]').forEach((a) => { a.href = `mailto:${email}`; a.textContent = email; });
document.querySelectorAll('[data-year]').forEach((s) => (s.textContent = year));

// Header: hairline once the page moves, and the phone menu.
const hdr = document.querySelector('.hdr');
const onScroll = () => hdr.classList.toggle('is-scrolled', window.scrollY > 8);
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

const menuBtn = document.querySelector('.hdr__menu');
const menu = document.getElementById('menu');
function setMenu(open) {
  menuBtn.setAttribute('aria-expanded', open);
  hdr.classList.toggle('is-open', open);
  menu.hidden = !open;
  document.querySelector('.hdr__menu-txt').textContent = open ? 'Close' : 'Menu';
  if (window.__lenis) open ? window.__lenis.stop() : window.__lenis.start();
  document.documentElement.classList.toggle('is-locked', open);
  document.querySelectorAll('body > main, body > footer').forEach((el) => (el.inert = open));
  if (open && !reduced) gsap.fromTo(menu.querySelectorAll('.menu__nav a, .menu__foot'), { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: 'expo.out', stagger: 0.05 });
}
menuBtn.addEventListener('click', () => setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'));
menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !menu.hidden) { setMenu(false); menuBtn.focus(); }
});
window.matchMedia('(min-width: 760px)').addEventListener('change', (e) => e.matches && !menu.hidden && setMenu(false));

// Services: a calm list; the row under the pointer turns its tile and shows its screen beside it.
const svcList = document.querySelector('.svc');
const peek = document.querySelector('.svc-peek');
svcList.innerHTML = services
  .map((s, i) => `<li class="svc__row${i === 0 ? ' is-on' : ''}" data-i="${i}">
      <span class="svc__tile" aria-hidden="true"></span>
      <h3>${s.title}</h3>
      <p>${s.text}</p>
      <p class="svc__from">For example ${s.from}</p>
    </li>`)
  .join('');
peek.innerHTML = services
  .map((s, i) => `<figure class="peek${i === 0 ? ' is-on' : ''}${s.phone ? ' peek--phone' : ''}" data-i="${i}">
      <span class="peek__frame">${imgTag(s.shot, s.phone ? 'phone' : 'web', { alt: '', sizes: s.phone ? '220px' : '480px' })}</span>
      <figcaption>${s.from}</figcaption>
    </figure>`)
  .join('');
const rows = [...svcList.children];
const peeks = [...peek.children];
const showSvc = (i) => {
  rows.forEach((r, j) => r.classList.toggle('is-on', j === i));
  peeks.forEach((p, j) => p.classList.toggle('is-on', j === i));
};
rows.forEach((r, i) => r.addEventListener('pointerenter', (e) => e.pointerType !== 'touch' && showSvc(i)));

// How we work: four tiles that turn one after another as the section scrolls in.
const steps = document.querySelector('.steps');
steps.innerHTML = process
  .map((s, i) => `<li class="step">
      <span class="step__tile" aria-hidden="true"></span>
      <span class="step__n">Step ${i + 1}</span>
      <h3>${s.title}</h3>
      <p>${s.text}</p>
    </li>`)
  .join('');
const stepEls = [...steps.children];
const setStep = (k) => stepEls.forEach((el, i) => {
  el.classList.toggle('is-done', i <= k);
  el.classList.toggle('is-now', i === k);
});
if (reduced) setStep(3);
else {
  ScrollTrigger.create({
    trigger: steps,
    start: 'top 80%',
    end: 'bottom 45%',
    onUpdate: (st) => setStep(Math.min(3, Math.floor(st.progress * 4.2) - (st.progress === 0 ? 1 : 0))),
    onLeave: () => setStep(3),
    onLeaveBack: () => setStep(-1),
  });
}

// The work
initWall();

// The field, in the hero and again on the contact panel.
const hero = document.querySelector('.hero');
const heroCanvas = document.querySelector('.hero__field');
const title = document.querySelector('.hero__title');

document.fonts.ready.then(() => {
  const narrow = () => window.innerWidth < 760;
  createField(hero, heroCanvas, {
    avoid: [...document.querySelectorAll('.hero__title, .hero__lead, .hero__cta')],
    margin: 24,
    falloff: 170,
    // Strongest at the top-right corner, thinning toward the bottom-left.
    shape: (u, v, w, h) => {
      const tall = h > w;
      const d = Math.hypot((1 - u) / (tall ? 1.25 : 0.95), v / (tall ? 0.72 : 0.9));
      return 1 - smoothstep(0.3, 1.05, d);
    },
    featured: (w, h) => [w * (narrow() ? 0.62 : 0.74), h * (narrow() ? 0.16 : 0.3)],
    accentRate: 0.04,
    ripple: true,
    introDelay: 120,
    still: reduced,
  });

  createField(document.querySelector('.contact__panel'), document.querySelector('.contact__field'), {
    ink: '#FAF7F2',
    accent: '#C9664C',
    sizes: (w) => (w < 600 ? [9, 3] : [12, 4]),
    radius: (w) => (w < 600 ? 90 : 130),
    avoid: [...document.querySelectorAll('.contact__in > *')],
    margin: 32,
    falloff: 140,
    accentRate: 0.06,
    shape: (u, v, w, h) => {
      if (w < 760) return smoothstep(0.2, 0.9, u) * (1 - smoothstep(0.12, 0.4, v));
      return smoothstep(0.58, 0.98, u) * (1 - smoothstep(0.55, 1.05, Math.abs(v - 0.45) * 2));
    },
    featured: (w, h) => [w * 0.86, h * (w < 760 ? 0.1 : 0.4)],
    ripple: true,
    still: reduced,
  });

  if (!reduced) {
    // The headline rises line by line while the field builds behind it.
    let played = false;
    SplitText.create(title, {
      type: 'lines', mask: 'lines', linesClass: 'ln', autoSplit: true,
      onSplit(self) {
        if (played) return;
        played = true;
        return gsap.from(self.lines, { yPercent: 105, duration: 1.2, ease: 'expo.out', stagger: 0.09, delay: 0.1 });
      },
    });
    gsap.from('.hero__lead, .hero__cta', { opacity: 0, y: 16, duration: 1, ease: 'expo.out', stagger: 0.08, delay: 0.45 });
  }
  title.classList.add('is-ready');
  document.documentElement.classList.add('is-ready');
});

function smoothstep(a, b, v) {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

// The field drifts up a little slower than the page.
if (!reduced) {
  gsap.to(heroCanvas, {
    yPercent: 28,
    ease: 'none',
    scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true },
  });
}
