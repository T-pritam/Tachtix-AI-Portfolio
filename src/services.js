// "What we take on": the section pins while you scroll through it, and each stretch of scroll
// highlights the next service. The active service opens its description, a terracotta bar
// fills down its edge as you scroll on, its tile turns (the brand's one motion), and the
// preview moves to a screen from the project it comes from. Clicking a service scrolls to it.
// If the section does not fit the screen, or motion is reduced, nothing pins: hover, focus
// and click choose the service instead.
import { services } from './data.js';

const pad = (n) => String(n).padStart(2, '0');
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

export function mountServices(section, { reduced = false } = {}) {
  const track = section.querySelector('.services__track');
  const pin = section.querySelector('.services__pin');
  const list = section.querySelector('.services__list');
  const frame = section.querySelector('.services__frame');
  const caption = section.querySelector('.services__from');
  const count = section.querySelector('.services__count span');
  const n = services.length;
  section.style.setProperty('--n', n);

  list.innerHTML = services.map((s, i) => `
    <li>
      <button type="button" class="svc" data-i="${i}">
        <span class="svc__n">${pad(i + 1)}</span>
        <span class="svc__title">${s.title}</span>
        <span class="turn-tile" aria-hidden="true"></span>
        <span class="svc__more"><span class="svc__clip"><span class="svc__text">${s.text}</span></span></span>
        <span class="svc__bar" aria-hidden="true"><i></i></span>
      </button>
    </li>`).join('');
  frame.innerHTML = services
    .map((s) => `<img class="${s.phone ? 'is-phone' : ''}" src="/work/${s.shot}.webp" srcset="/work/${s.shot}-${s.phone ? 300 : 640}.webp ${s.phone ? 300 : 640}w, /work/${s.shot}.webp ${s.phone ? 600 : 1280}w" sizes="${s.phone ? '(max-width: 760px) 40vw, 18vw' : '(max-width: 760px) 90vw, 45vw'}" alt="" loading="lazy" decoding="async" />`)
    .join('');
  const items = [...list.querySelectorAll('.svc')];
  const shots = [...frame.children];

  let active = -1;
  const set = (i) => {
    if (i === active) return;
    active = i;
    items.forEach((b, j) => {
      b.classList.toggle('is-on', j === i);
      b.setAttribute('aria-current', j === i ? 'true' : 'false');
    });
    shots.forEach((im, j) => {
      im.classList.toggle('is-on', j === i);
      im.classList.toggle('is-past', j < i);
    });
    caption.textContent = `From ${services[i].from}`;
    count.textContent = pad(i + 1);
  };

  let pinned = false;
  const grid = pin.firstElementChild;
  // `resized` is true for window resizes. Content size changes (late CSS, fonts, a service
  // opening) may only turn pinning on, so the section never unpins in the middle of a scroll.
  const layout = (resized = true) => {
    if (pinned && !resized) return;
    // Pin only when the section fits on screen in its pinned layout (measured with the
    // pinned padding, which is tighter than the normal section padding), with room to spare
    // for a description that runs to two lines.
    section.classList.add('is-pinned');
    const cs = getComputedStyle(pin);
    const room = window.innerHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    pinned = !reduced && grid.offsetHeight + 24 <= room;
    section.classList.toggle('is-pinned', pinned);
    if (!pinned) items.forEach((b) => b.style.setProperty('--fill', 1));
    update();
  };

  const progress = () => {
    const r = track.getBoundingClientRect();
    const run = r.height - window.innerHeight;
    return { p: run > 0 ? clamp01(-r.top / run) : 0, run, top: r.top + window.scrollY };
  };
  const update = () => {
    if (!pinned) return;
    const f = progress().p * n;
    const i = Math.min(n - 1, Math.floor(f));
    set(i);
    items.forEach((b, j) => b.style.setProperty('--fill', j < i ? 1 : j > i ? 0 : clamp01(f - i).toFixed(3)));
  };

  items.forEach((b, i) => {
    b.addEventListener('click', () => {
      if (!pinned) return set(i);
      const { run, top } = progress();
      window.scrollTo({ top: top + run * ((i + 0.08) / n), behavior: reduced ? 'auto' : 'smooth' });
    });
    b.addEventListener('mouseenter', () => !pinned && set(i));
    b.addEventListener('focus', () => !pinned && set(i));
  });

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { update(); ticking = false; });
  }, { passive: true });
  // Measure again whenever the content changes size: the stylesheet, fonts and screenshots
  // can arrive after this runs, and the window can be resized.
  let t = 0;
  let resized = false;
  const later = (fromWindow) => {
    resized ||= fromWindow;
    clearTimeout(t);
    t = setTimeout(() => { layout(resized); resized = false; }, 120);
  };
  window.addEventListener('resize', () => later(true));
  new ResizeObserver(() => later(false)).observe(grid);
  document.fonts?.ready.then(() => later(false));

  set(0);
  layout();
}
