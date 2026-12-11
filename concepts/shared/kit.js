// Shared helpers for the design concepts: project data with screen paths, smooth scroll,
// the logo, the concept switcher and the contact details. Content comes from src/data.js.
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { projects as raw, services, process, tools, site } from '../../src/data.js';

gsap.registerPlugin(ScrollTrigger);
export { gsap, ScrollTrigger, services, process, tools, site };

export const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

// Every image has a full-size file and a half-size copy (-640 for web, -300 for phones).
export const src = (name) => `/work/${name}.webp`;
export const srcset = (name, kind) =>
  kind === 'web' ? `/work/${name}-640.webp 640w, /work/${name}.webp 1280w` : `/work/${name}-300.webp 300w, /work/${name}.webp 600w`;
export const imgTag = (name, kind, { alt = '', sizes, cls = '', lazy = true } = {}) =>
  `<img class="${cls}" src="${src(name)}" srcset="${srcset(name, kind)}" sizes="${sizes || (kind === 'web' ? '(max-width: 760px) 92vw, 50vw' : '(max-width: 760px) 40vw, 16vw')}" width="${kind === 'web' ? 1280 : 600}" height="${kind === 'web' ? 800 : 1298}" alt="${alt}"${lazy ? ' loading="lazy"' : ''} decoding="async" />`;

// Projects with a flat list of their screens: [{ name, kind: 'web' | 'phone' }]
export const projects = raw.map((p) => ({
  ...p,
  id: slug(p.name),
  screens: [
    ...(p.web ? [{ name: p.web, kind: 'web' }] : []),
    ...p.phones.map((n) => ({ name: n, kind: 'phone' })),
    ...(p.more || []).map((n) => ({ name: n, kind: 'web' })),
    ...(p.morePhones || []).map((n) => ({ name: n, kind: 'phone' })),
  ],
}));
export const groups = [...new Set(projects.map((p) => p.group))];

// The mark, from the brand kit's production SVG. `ink` and `turn` set the two colours.
export const mark = ({ ink = '#14110F', turn = '#B5472B', size = 28, cls = 'mark' } = {}) => `
  <svg class="${cls}" viewBox="0 0 60 60" width="${size}" height="${size}" aria-hidden="true">
    <rect x="2" y="2" width="16" height="16" rx="2" fill="${ink}"/>
    <rect x="22" y="2" width="16" height="16" rx="2" fill="${ink}"/>
    <rect class="mark__turn" x="43" y="3" width="14" height="14" rx="1.6" fill="${turn}" transform="rotate(45 50 10)"/>
    <rect x="22" y="22" width="16" height="16" rx="2" fill="${ink}"/>
    <rect x="22" y="42" width="16" height="16" rx="2" fill="${ink}"/>
  </svg>`;

// Smooth scrolling (Lenis) driving GSAP's ScrollTrigger. Skipped for reduced motion.
export function smooth() {
  if (reduced) return null;
  const lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || a.getAttribute('href') === '#') return;
    const el = document.getElementById(decodeURIComponent(a.getAttribute('href').slice(1)));
    if (!el) return;
    e.preventDefault();
    lenis.scrollTo(el, { offset: -72, duration: 1.2 });
  });
  window.__lenis = lenis;
  return lenis;
}

// The bar at the bottom that moves between concepts while the user reviews them.
export function switcher(current) {
  const names = { a: 'A · Field', b: 'B · Index', c: 'C · Light table' };
  const nav = document.createElement('nav');
  nav.className = 'cswitch';
  nav.setAttribute('aria-label', 'Design concepts');
  nav.innerHTML = `<a href="/concepts/">All</a>${Object.entries(names)
    .map(([k, v]) => `<a href="/concepts/${k}/"${k === current ? ' aria-current="page"' : ''}>${v}</a>`)
    .join('')}`;
  document.body.append(nav);
}

export const email = site.email;
export const year = new Date().getFullYear();
