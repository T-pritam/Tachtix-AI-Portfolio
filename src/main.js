import '@fontsource-variable/bricolage-grotesque';
import '@fontsource-variable/geist';
import '@fontsource-variable/geist-mono';
import '@fontsource/instrument-serif/400-italic.css';
import './style.css';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import { site, stats, services, projects, process, capabilities, tech } from './data.js';

gsap.registerPlugin(ScrollTrigger, SplitText);

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const pad = (n) => String(n).padStart(2, '0');

/* ───────── Render content from data.js ───────── */
const icons = {
  mobile: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
  web: '<rect x="2.5" y="4" width="19" height="16" rx="3"/><path d="M2.5 9h19M6 6.5h.01M9 6.5h.01"/>',
  api: '<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/>',
  ai: '<path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"/><circle cx="12" cy="12" r="3.5"/>',
  pay: '<rect x="2.5" y="5" width="19" height="14" rx="3"/><path d="M2.5 10h19M6.5 15h4"/>',
  device: '<rect x="3" y="4" width="18" height="12" rx="2.5"/><path d="M8 20h8M12 16v4M8 10l2 2 4-4"/>',
};

$('#capMarquee').innerHTML = [...capabilities, ...capabilities].map((c) => `<span>${c}</span>`).join('');

$('#stats').innerHTML = stats
  .map((s) => `<div class="stat"><b data-count="${s.value}">${s.value}${s.suffix}</b><span>${s.label}</span></div>`)
  .join('');

$('#servicesGrid').innerHTML = services
  .map(
    (s, i) => `
  <article class="service glass" data-spot>
    <span class="service__num">${pad(i + 1)}</span>
    <div class="service__icon"><svg viewBox="0 0 24 24">${icons[s.icon]}</svg></div>
    <h3>${s.title}</h3>
    <p>${s.text}</p>
    <div class="service__tags">${s.tags.map((t) => `<span class="chip">${t}</span>`).join('')}</div>
  </article>`,
  )
  .join('');

const projectHTML = (p, i) => `
  <article class="project glass" style="--accent:${p.accent}">
    <div class="project__body">
      <p class="project__meta"><b>${pad(i + 1)}</b><i></i>${p.category}</p>
      <h3>${p.name}</h3>
      <p class="project__summary">${p.summary}</p>
      <ul class="project__points">${p.points.map((x) => `<li>${x}</li>`).join('')}</ul>
      <div class="project__chips">${p.surfaces.map((x) => `<span class="chip chip--accent">${x}</span>`).join('')}</div>
      <p class="project__stack">${p.stack.join('  ·  ')}</p>
    </div>
    <div class="project__visual" aria-hidden="true">
      <span class="project__index">${pad(i + 1)}</span>
      <div class="mock">
        <div class="mock__web">
          <div class="mock__bar"><i></i><i></i><i></i><span>${p.mock.web}</span></div>
          <div class="mock__grid"><div></div><div></div><div></div><div></div><div></div></div>
        </div>
        <div class="mock__phone">
          <strong>${p.mock.app}</strong>
          ${p.mock.rows.map((r) => `<p>${r}</p>`).join('')}
        </div>
      </div>
    </div>
  </article>`;

$('#workTrack').insertAdjacentHTML(
  'beforeend',
  projects.map(projectHTML).join('') +
    `<div class="work__end glass"><p class="eyebrow">Next</p><h3>Your product could be <em class="grad">number ${pad(projects.length + 1)}.</em></h3>
     <a class="btn btn--primary magnetic" href="#contact"><span>Start a project</span><svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a></div>`,
);

$('#processList').innerHTML = process
  .map((s, i) => `<li class="step glass"><span class="step__num">${pad(i + 1)}</span><div><h3>${s.title}</h3><p>${s.text}</p></div></li>`)
  .join('');

$('#stackRows').innerHTML = tech
  .map((row) => `<div class="stack__row">${[...row, ...row, ...row, ...row].map((t) => `<span>${t}</span>`).join('')}</div>`)
  .join('');

$('#mailBtn').href = `mailto:${site.email}`;
$('#mailText').textContent = site.email;
$('#footLoc').textContent = site.location;
$('#year').textContent = new Date().getFullYear();

/* ───────── Smooth scroll ───────── */
let lenis = null;
if (!reduced) {
  lenis = new Lenis({ lerp: 0.1, anchors: false });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  lenis.stop();
}

const scrollToTarget = (hash) => {
  const target = hash === '#top' ? 0 : $(hash);
  if (target == null) return;
  if (lenis) lenis.scrollTo(target, { duration: 1.4, offset: 0 });
  else (target === 0 ? document.body : target).scrollIntoView({ behavior: 'auto' });
};

/* ───────── Mobile menu ───────── */
const menu = $('#menu');
const toggle = $('#navToggle');
let menuOpen = false;
const setMenu = (open) => {
  if (open === menuOpen) return;
  menuOpen = open;
  document.body.classList.toggle('menu-open', open);
  toggle.setAttribute('aria-expanded', open);
  toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  menu.setAttribute('aria-hidden', !open);
  if (lenis) open ? lenis.stop() : lenis.start();
  gsap.killTweensOf([menu, $$('a', menu)]);
  if (open) {
    gsap.to(menu, { autoAlpha: 1, duration: 0.35 });
    gsap.fromTo($$('a', menu), { y: 40, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.06, duration: 0.6, ease: 'power3.out', delay: 0.05 });
  } else {
    gsap.to(menu, { autoAlpha: 0, duration: 0.3 });
  }
};
toggle.addEventListener('click', () => setMenu(!menuOpen));
window.addEventListener('keydown', (e) => e.key === 'Escape' && setMenu(false));

document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a || a.id === 'mailBtn') return;
  const hash = a.getAttribute('href');
  if (hash.length < 2) return;
  e.preventDefault();
  setMenu(false);
  scrollToTarget(hash);
});

/* ───────── Animations ───────── */
function splitHeading(el) {
  return SplitText.create(el, { type: 'lines', mask: 'lines', linesClass: 'line' });
}

function intro() {
  const title = splitHeading($('.hero__title'));
  const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
  tl.from('.nav', { yPercent: -160, opacity: 0, duration: 1 }, 0)
    .from('.hero__eyebrow', { y: 20, opacity: 0, duration: 0.8 }, 0.1)
    .from(title.lines, { yPercent: 115, duration: 1.2, stagger: 0.1 }, 0.15)
    .from('.hero__lede', { y: 26, opacity: 0, duration: 1 }, 0.55)
    .from('.hero__cta .btn', { y: 26, opacity: 0, duration: 0.9, stagger: 0.08 }, 0.7)
    .from('.stage__ring', { scale: 0.6, opacity: 0, duration: 1.6, ease: 'expo.out' }, 0.3)
    .from('.float', { y: 70, opacity: 0, scale: 0.9, duration: 1.2, stagger: 0.12, clearProps: 'scale' }, 0.5)
    .from('.hero__scroll', { opacity: 0, duration: 1 }, 1.2);
  return tl;
}

function initScroll() {
  // Ambient orbs drift
  gsap.to('.orb--a', { x: '12vw', y: '10vh', duration: 16, repeat: -1, yoyo: true, ease: 'sine.inOut' });
  gsap.to('.orb--b', { x: '-10vw', y: '16vh', duration: 20, repeat: -1, yoyo: true, ease: 'sine.inOut' });
  gsap.to('.orb--c', { x: '8vw', y: '-12vh', duration: 18, repeat: -1, yoyo: true, ease: 'sine.inOut' });
  gsap.to('.ambient', { '--shift': 1, ease: 'none', scrollTrigger: { scrub: true } });

  // Floating hero cards: idle bob + scroll parallax
  $$('.float').forEach((el, i) => {
    gsap.to(el, { yPercent: i % 2 ? 8 : -8, duration: 3 + i * 0.6, repeat: -1, yoyo: true, ease: 'sine.inOut' });
  });
  gsap.to('.hero__stage', { yPercent: -14, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.hero__copy', { yPercent: 10, opacity: 0.2, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

  // Nav hide / show on scroll direction
  const nav = $('#nav');
  ScrollTrigger.create({
    start: 200,
    end: 'max',
    onUpdate: (self) => nav.classList.toggle('is-hidden', self.direction === 1 && !menuOpen),
    onLeaveBack: () => nav.classList.remove('is-hidden'),
  });

  // Marquees, sped up by scroll velocity
  const loops = [gsap.to('#capMarquee', { xPercent: -50, duration: 28, ease: 'none', repeat: -1 })];
  $$('.stack__row').forEach((row, i) => {
    loops.push(gsap.fromTo(row, { xPercent: i % 2 ? -50 : 0 }, { xPercent: i % 2 ? 0 : -50, duration: 60, ease: 'none', repeat: -1 }));
  });
  const settle = gsap.quickTo(loops, 'timeScale', { duration: 0.8, ease: 'power2.out' });
  ScrollTrigger.create({
    onUpdate: (self) => {
      const boost = 1 + Math.min(Math.abs(self.getVelocity()) / 250, 7);
      gsap.set(loops, { timeScale: boost });
      settle(1);
    },
  });

  // Headings: masked line reveal
  $$('[data-split]:not(.hero__title)').forEach((el) => {
    const split = splitHeading(el);
    gsap.from(split.lines, { yPercent: 115, duration: 1.1, ease: 'power4.out', stagger: 0.09, scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
  });
  $$('[data-reveal], .section__lede').forEach((el) => {
    gsap.from(el, { y: 28, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
  });

  // Stats counters
  gsap.from('.stats__grid', { y: 60, opacity: 0, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: '.stats', start: 'top 88%', once: true } });
  $$('[data-count]').forEach((el, i) => {
    const end = +el.dataset.count;
    const suffix = el.textContent.replace(String(end), '');
    const o = { v: 0 };
    gsap.to(o, {
      v: end, duration: 1.8, delay: i * 0.12, ease: 'power2.out',
      onUpdate: () => (el.textContent = Math.round(o.v) + suffix),
      scrollTrigger: { trigger: '.stats', start: 'top 85%', once: true },
    });
  });

  // Services
  ScrollTrigger.batch('.service', {
    start: 'top 90%', once: true,
    onEnter: (els) => gsap.from(els, { y: 70, opacity: 0, rotateX: -12, transformOrigin: '50% 0%', duration: 1, ease: 'power3.out', stagger: 0.1, clearProps: 'transform' }),
  });

  // Work: horizontal pinned scroll on desktop, stacked reveal on smaller screens
  const mm = gsap.matchMedia();
  const work = $('#work');
  const track = $('#workTrack');
  const cards = $$('.project', track);

  mm.add('(min-width: 1024px) and (min-height: 620px)', () => {
    work.classList.add('is-horizontal');
    const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);
    const scroll = gsap.to(track, {
      x: () => -distance(),
      ease: 'none',
      scrollTrigger: {
        trigger: work,
        pin: true,
        scrub: 0.8,
        start: 'top top',
        end: () => '+=' + distance(),
        invalidateOnRefresh: true,
        anticipatePin: 1,
      },
      onUpdate() {
        gsap.set('#workBar', { scaleX: this.progress() });
        const mid = window.innerWidth / 2;
        let active = 0;
        cards.forEach((c, i) => c.getBoundingClientRect().left < mid && (active = i));
        $('#workCount').textContent = `${pad(active + 1)} / ${pad(cards.length)}`;
      },
    });
    cards.forEach((card) => {
      const st = { trigger: card, containerAnimation: scroll, start: 'left right', end: 'right left', scrub: true };
      gsap.fromTo($('.mock', card), { x: 40 }, { x: -40, ease: 'none', scrollTrigger: st });
      gsap.fromTo($('.project__index', card), { x: 160 }, { x: -60, ease: 'none', scrollTrigger: st });
      gsap.from($$('.project__body > *', card), {
        y: 40, opacity: 0, duration: 0.8, stagger: 0.06, ease: 'power3.out',
        scrollTrigger: { trigger: card, containerAnimation: scroll, start: 'left 82%', toggleActions: 'play none none reverse' },
      });
    });
    return () => {
      work.classList.remove('is-horizontal');
      gsap.set(track, { clearProps: 'all' });
    };
  });

  mm.add('(max-width: 1023px), (max-height: 619px)', () => {
    cards.forEach((card) => {
      gsap.from(card, { y: 80, opacity: 0, scale: 0.96, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: card, start: 'top 88%', once: true } });
      gsap.fromTo($('.mock', card), { y: 40 }, { y: -40, ease: 'none', scrollTrigger: { trigger: card, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
  });

  // Process
  gsap.to('#processLine', { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '.process', start: 'top 70%', end: 'bottom 60%', scrub: 0.6 } });
  $$('.step').forEach((el) => {
    gsap.from(el, { x: 60, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 85%', once: true } });
  });

  // CTA + footer
  gsap.from('.cta', { scale: 0.92, opacity: 0, y: 60, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: '.cta', start: 'top 88%', once: true } });
  gsap.fromTo('.cta__glow', { xPercent: 20, yPercent: 10 }, { xPercent: -30, yPercent: -30, ease: 'none', scrollTrigger: { trigger: '.cta', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.from('.footer__word', { yPercent: 40, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.footer', start: 'top bottom', end: 'bottom bottom', scrub: true } });
}

function initPointer() {
  if (!finePointer) return;

  // Soft glow following the cursor
  const cursor = $('.cursor');
  const cx = gsap.quickTo(cursor, 'x', { duration: 0.6, ease: 'power3' });
  const cy = gsap.quickTo(cursor, 'y', { duration: 0.6, ease: 'power3' });
  window.addEventListener('pointermove', (e) => {
    cx(e.clientX);
    cy(e.clientY);
    gsap.to(cursor, { opacity: 1, duration: 0.4, overwrite: 'auto' });
  }, { passive: true });

  // Hero cards parallax with the pointer
  const hero = $('.hero');
  const movers = $$('.float').map((el) => ({
    d: +el.dataset.depth,
    x: gsap.quickTo(el, 'x', { duration: 0.9, ease: 'power3' }),
    r: gsap.quickTo(el, 'rotationY', { duration: 0.9, ease: 'power3' }),
  }));
  hero.addEventListener('pointermove', (e) => {
    const nx = e.clientX / window.innerWidth - 0.5;
    movers.forEach((m) => { m.x(nx * 34 * m.d); m.r(nx * 8); });
  });

  // Spotlight on glass cards
  $$('[data-spot]').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${e.clientX - r.left}px`);
      el.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  });

  // 3D tilt on project mockups
  $$('.project__visual').forEach((el) => {
    const mock = $('.mock', el);
    const rx = gsap.quickTo(mock, 'rotationX', { duration: 0.7, ease: 'power3' });
    const ry = gsap.quickTo(mock, 'rotationY', { duration: 0.7, ease: 'power3' });
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      ry(((e.clientX - r.left) / r.width - 0.5) * 16);
      rx(((e.clientY - r.top) / r.height - 0.5) * -12);
    });
    el.addEventListener('pointerleave', () => { rx(0); ry(0); });
  });

  // Magnetic buttons
  $$('.magnetic').forEach((el) => {
    const x = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3' });
    const y = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3' });
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      x((e.clientX - r.left - r.width / 2) * 0.3);
      y((e.clientY - r.top - r.height / 2) * 0.4);
    });
    el.addEventListener('pointerleave', () => { x(0); y(0); });
  });
}

/* ───────── Boot ───────── */
async function boot() {
  if (reduced) {
    document.body.classList.remove('is-loading');
    return; // static, fully readable page
  }

  const counter = { v: 0 };
  const loading = gsap.to(counter, {
    v: 100, duration: 1.5, ease: 'power2.inOut',
    onUpdate: () => {
      $('#loaderCount').textContent = Math.round(counter.v);
      gsap.set('#loaderBar', { scaleX: counter.v / 100 });
    },
  });
  await Promise.all([loading, Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 3000))])]);

  window.scrollTo(0, 0);
  initScroll();
  initPointer();

  gsap.timeline()
    .to('.loader__inner, .loader__bar', { opacity: 0, y: -20, duration: 0.45, ease: 'power2.in' })
    .to('.loader', { yPercent: -100, duration: 0.9, ease: 'expo.inOut' })
    .add(() => {
      document.body.classList.remove('is-loading');
      $('.loader').remove();
      lenis.start();
      ScrollTrigger.refresh();
    })
    .add(intro(), '-=0.55');
}

if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
boot();
window.addEventListener('load', () => ScrollTrigger.refresh());
