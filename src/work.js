// The projects section, in several layouts so one can be chosen (switch with ?layout=…).
//   rows   one project per row, text beside the screens (the original layout)
//   grid   two cards per row; screens lift and the corner tile turns on hover
//   stack  cards pin and stack as you scroll; earlier cards shrink back under the new one
//   index  a compact numbered list; hover shows a floating preview, a click opens the row
//   rail   the section pins and the cards move sideways as you scroll
// render() returns { focus(slug), destroy() } so the page can jump to a project (hero clicks).
import { projects } from './data.js';

export const LAYOUTS = { rows: 'Rows', grid: 'Grid', stack: 'Stack', index: 'Index', rail: 'Rail' };

const img = (name) => `/work/${name}.webp`;
export const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
const pad = (n) => String(n).padStart(2, '0');
const next = projects.length + 1;
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

const media = (p, cls = '') => `
  <figure class="media${p.web ? '' : ' media--phones'} ${cls}">
    ${p.web ? `<img class="shot shot--web" src="${img(p.web)}" alt="${p.name} on the web" width="1280" height="800" loading="lazy" decoding="async" />` : ''}
    ${p.phones.map((ph, i) => `<img class="shot shot--phone shot--p${i}" src="${img(ph)}" alt="${p.name} mobile app" width="600" height="1298" loading="lazy" decoding="async" />`).join('')}
  </figure>`;
const chips = (p) => `<ul class="chips" aria-label="Delivered">${p.surfaces.map((s) => `<li>${s}</li>`).join('')}</ul>`;
const built = (p) => `<ul class="built">${p.built.map((b) => `<li>${b}</li>`).join('')}</ul>`;
const where = (p) => `${p.sector} · ${p.place}`;
const tile = '<span class="turn-tile" aria-hidden="true"></span>';
const nextText = `Tell us what your customers and staff struggle with today. We’ll show you what we would build.`;
const nextBtn = '<a class="btn btn--secondary" href="#contact">Start a project</a>';

const head = (extra = '') => `
  <div class="work__head">
    <h2>Selected work</h2>
    <p class="label">${projects.length} products in daily use</p>
    ${extra}
  </div>`;

export function render(root, layout, { reduced = false } = {}) {
  const ctl = new AbortController();
  const on = (el, type, fn, opts = {}) => el.addEventListener(type, fn, { ...opts, signal: ctl.signal });
  root.dataset.layout = layout;
  const api = LAYOUT_FNS[layout] || LAYOUT_FNS.rows;
  const extra = api({ root, on, reduced, signal: ctl.signal }) || {};
  return {
    focus(id) {
      if (extra.focus) return extra.focus(id);
      document.getElementById(id)?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
    },
    destroy() {
      ctl.abort();
      extra.destroy?.();
    },
  };
}

/** Add `is-in` to each [data-reveal] element the first time it scrolls into view. */
function reveal(root, reduced) {
  const els = [...root.querySelectorAll('[data-reveal]')];
  if (reduced || !('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('is-in'));
    return () => {};
  }
  const io = new IntersectionObserver(
    (entries) => entries.forEach((e) => e.isIntersecting && (e.target.classList.add('is-in'), io.unobserve(e.target))),
    { rootMargin: '0px 0px -12% 0px' },
  );
  els.forEach((el) => io.observe(el));
  return () => io.disconnect();
}

/** Run fn on scroll and resize, at most once per frame. */
function onScroll(on, fn) {
  let ticking = false;
  const run = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { fn(); ticking = false; });
  };
  on(window, 'scroll', run, { passive: true });
  on(window, 'resize', run);
  fn();
}

const LAYOUT_FNS = {
  /* ── Rows: the original layout ── */
  rows({ root, reduced }) {
    root.innerHTML = `<div class="wrap">${projects.map((p) => `
      <article class="case" id="${slug(p.name)}" data-reveal>
        <div class="case__text">
          <h3>${p.name}</h3>
          <p class="case__where">${p.sector}, ${p.place}</p>
          <p class="case__line">${p.line}</p>
          ${built(p)}
          ${chips(p)}
        </div>
        ${media(p, 'case__media')}
      </article>`).join('')}
      <article class="case case--next">
        <div class="case__text">
          <h3>Your product could be number ${next}</h3>
          <p class="case__line">${nextText}</p>
          ${nextBtn}
        </div>
        <div class="next-box" aria-hidden="true"><span>${next}</span></div>
      </article></div>`;
    return { destroy: reveal(root, reduced) };
  },

  /* ── Grid: two per row ── */
  grid({ root, reduced }) {
    root.innerHTML = `<div class="wrap">${head()}<div class="wgrid">${projects.map((p, i) => `
      <article class="wcard" id="${slug(p.name)}" data-reveal style="--d:${(i % 2) * 90}ms">
        ${media(p, 'wcard__media')}
        <div class="wcard__body">
          <div class="wcard__title"><h3>${p.name}</h3>${tile}</div>
          <p class="label">${where(p)}</p>
          <p class="wcard__line">${p.line}</p>
          ${chips(p)}
        </div>
      </article>`).join('')}
      <article class="wcard wcard--next" data-reveal style="--d:${(projects.length % 2) * 90}ms">
        <div class="next-box wcard__media" aria-hidden="true"><span>${next}</span></div>
        <div class="wcard__body">
          <div class="wcard__title"><h3>Your product could be number ${next}</h3></div>
          <p class="wcard__line">${nextText}</p>
          ${nextBtn}
        </div>
      </article>
    </div></div>`;
    return { destroy: reveal(root, reduced) };
  },

  /* ── Stack: cards pin and pile up as you scroll ── */
  stack({ root, on, reduced }) {
    root.innerHTML = `<div class="wrap">${head()}<div class="wstack">${projects.map((p, i) => `
      <article class="scard" id="${slug(p.name)}" style="--i:${i}">
        <div class="scard__inner">
          <header class="scard__head">
            <span class="scard__n">${pad(i + 1)}</span>
            <h3>${p.name}</h3>
            <p class="label">${where(p)}</p>
          </header>
          <div class="scard__body">
            <div class="scard__text">
              <p class="scard__line">${p.line}</p>
              ${chips(p)}
            </div>
            ${media(p, 'scard__media')}
          </div>
        </div>
      </article>`).join('')}
      <article class="scard scard--next" style="--i:${projects.length}">
        <div class="scard__inner">
          <header class="scard__head"><span class="scard__n">${pad(next)}</span><h3>Your product could be number ${next}</h3></header>
          <div class="scard__body">
            <div class="scard__text"><p class="scard__line">${nextText}</p>${nextBtn}</div>
            <div class="next-box scard__media" aria-hidden="true"><span>${next}</span></div>
          </div>
        </div>
      </article>
    </div></div>`;
    if (reduced) return {};
    // A card shrinks back and fades as the next one slides over it.
    const cards = [...root.querySelectorAll('.scard')];
    onScroll(on, () => {
      cards.forEach((card, i) => {
        const nxt = cards[i + 1];
        if (!nxt) return;
        const r = card.getBoundingClientRect();
        const n = nxt.getBoundingClientRect();
        const k = clamp01((r.bottom - n.top) / r.height);
        card.style.setProperty('--k', k.toFixed(3));
      });
    });
    return {};
  },

  /* ── Index: a compact list with a floating preview and rows that open ── */
  index({ root, on, reduced }) {
    root.innerHTML = `<div class="wrap">${head()}<ol class="windex">${projects.map((p, i) => `
      <li class="irow" id="${slug(p.name)}" data-i="${i}">
        <button type="button" class="irow__head" aria-expanded="false" aria-controls="irow-${i}">
          <span class="irow__n">${pad(i + 1)}</span>
          <span class="irow__name">${p.name}</span>
          <span class="irow__where label">${where(p)}</span>
          <span class="irow__surf">${p.surfaces.join(', ')}</span>
          ${tile}
        </button>
        <div class="irow__panel" id="irow-${i}" role="region" aria-label="${p.name}">
          <div class="irow__clip">
            <div class="irow__grid">
              <div class="irow__text"><p class="irow__line">${p.line}</p>${built(p)}</div>
              ${media(p, 'irow__media')}
            </div>
          </div>
        </div>
      </li>`).join('')}
      <li class="irow irow--next">
        <a class="irow__head" href="#contact">
          <span class="irow__n">${pad(next)}</span>
          <span class="irow__name">Your product could be number ${next}</span>
          <span class="irow__where label">Start a project</span>
          <span class="irow__surf"></span>
          ${tile}
        </a>
      </li>
    </ol></div>
    <figure class="ipreview" aria-hidden="true">${projects.map((p) => `<img src="${img(p.web || p.phones[0])}" class="${p.web ? '' : 'is-phone'}" alt="" loading="lazy" decoding="async" />`).join('')}</figure>`;

    const rows = [...root.querySelectorAll('.irow:not(.irow--next)')];
    const preview = root.querySelector('.ipreview');
    const pics = [...preview.children];
    const open = (row, force) => {
      const btn = row.querySelector('.irow__head');
      const willOpen = force ?? btn.getAttribute('aria-expanded') !== 'true';
      rows.forEach((r) => {
        const on = r === row && willOpen;
        r.classList.toggle('is-open', on);
        r.querySelector('.irow__head').setAttribute('aria-expanded', String(on));
      });
      hide();
    };
    rows.forEach((row) => on(row.querySelector('.irow__head'), 'click', () => open(row)));

    // Floating preview: follows the pointer with a little lag, desktop pointers only.
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const pos = { x: 0, y: 0, tx: 0, ty: 0 };
    let raf = 0;
    let shown = -1;
    const hide = () => { preview.classList.remove('is-on'); shown = -1; };
    const tick = () => {
      pos.x += (pos.tx - pos.x) * (reduced ? 1 : 0.18);
      pos.y += (pos.ty - pos.y) * (reduced ? 1 : 0.18);
      preview.style.transform = `translate(${pos.x}px, ${pos.y}px)`;
      raf = shown >= 0 ? requestAnimationFrame(tick) : 0;
    };
    if (fine) {
      rows.forEach((row, i) => {
        const btn = row.querySelector('.irow__head');
        on(btn, 'pointerenter', (e) => {
          if (row.classList.contains('is-open')) return;
          if (shown < 0) { pos.x = pos.tx = e.clientX + 24; pos.y = pos.ty = e.clientY - 90; }
          shown = i;
          pics.forEach((p, j) => p.classList.toggle('is-on', j === i));
          preview.classList.toggle('is-phone', !projects[i].web);
          preview.classList.add('is-on');
          if (!raf) raf = requestAnimationFrame(tick);
        });
        on(btn, 'pointermove', (e) => { pos.tx = e.clientX + 24; pos.ty = e.clientY - 90; }, { passive: true });
        on(btn, 'pointerleave', hide);
      });
      on(window, 'scroll', hide, { passive: true });
    }
    return {
      focus(id) {
        const row = document.getElementById(id);
        if (!row) return;
        open(row, true);
        row.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
      },
      destroy() { cancelAnimationFrame(raf); },
    };
  },

  /* ── Rail: pinned, the cards move sideways as you scroll ── */
  rail({ root, on, reduced }) {
    root.innerHTML = `
      <div class="wrail">
        <div class="wrail__pin">
          <div class="wrap wrail__bar">
            ${head(`<p class="wrail__count"><span>01</span> / ${pad(next)}</p>`)}
            <div class="wrail__progress" aria-hidden="true"><i></i></div>
          </div>
          <div class="wrail__track">${projects.map((p) => `
            <article class="rcard" id="${slug(p.name)}">
              ${media(p, 'rcard__media')}
              <p class="label">${where(p)}</p>
              <h3>${p.name}</h3>
              <p class="rcard__line">${p.line}</p>
            </article>`).join('')}
            <article class="rcard rcard--next">
              <div class="next-box rcard__media" aria-hidden="true"><span>${next}</span></div>
              <p class="label">Next</p>
              <h3>Your product could be number ${next}</h3>
              <p class="rcard__line">${nextText}</p>
              ${nextBtn}
            </article>
          </div>
        </div>
      </div>`;
    const wrail = root.querySelector('.wrail');
    const pin = root.querySelector('.wrail__pin');
    const track = root.querySelector('.wrail__track');
    const count = root.querySelector('.wrail__count span');
    const bar = root.querySelector('.wrail__progress i');
    const cards = [...track.children];
    let dist = 0;
    let pinned = false;

    const layout = () => {
      pinned = window.innerWidth >= 760 && !reduced;
      wrail.classList.toggle('is-pinned', pinned);
      track.style.transform = '';
      if (!pinned) { wrail.style.height = ''; return; }
      // Travel until the last card sits at the same right inset as the first card's left inset.
      const first = cards[0];
      const last = cards[cards.length - 1];
      dist = Math.max(0, last.offsetLeft + last.offsetWidth + first.offsetLeft - track.clientWidth);
      wrail.style.height = `${pin.offsetHeight + dist}px`;
    };
    const update = () => {
      if (!pinned) return;
      const top = parseFloat(getComputedStyle(pin).top) || 0;
      const p = dist ? clamp01((top - wrail.getBoundingClientRect().top) / dist) : 0;
      track.style.transform = `translate3d(${-p * dist}px, 0, 0)`;
      bar.style.transform = `scaleX(${p})`;
      count.textContent = pad(Math.round(p * (cards.length - 1)) + 1);
      // The phone in each card drifts against the card's movement.
      const mid = window.innerWidth / 2;
      cards.forEach((c) => {
        const r = c.getBoundingClientRect();
        c.style.setProperty('--drift', (((r.left + r.width / 2 - mid) / mid) * -14).toFixed(1));
      });
    };
    new ResizeObserver(() => { layout(); update(); }).observe(track);
    on(window, 'resize', () => { layout(); update(); });
    onScroll(on, update);
    return {
      focus(id) {
        const card = document.getElementById(id);
        if (!card) return;
        if (!pinned) {
          wrail.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
          track.scrollTo({ left: card.offsetLeft - track.offsetLeft, behavior: 'smooth' });
          return;
        }
        const top = parseFloat(getComputedStyle(pin).top) || 0;
        const x = Math.min(dist, Math.max(0, card.offsetLeft - cards[0].offsetLeft));
        const y = wrail.getBoundingClientRect().top + window.scrollY - top + x;
        window.scrollTo({ top: y, behavior: reduced ? 'auto' : 'smooth' });
      },
    };
  },
};
