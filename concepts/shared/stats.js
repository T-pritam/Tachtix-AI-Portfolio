// The studio numbers band, shared by the concepts: the same tile animation as the main site
// (src/stats/build.js), placed under each concept's hero. Figures come from src/data.js.
import { stats } from '../../src/data.js';

export function mountStats(host, { reduced = false, ink, turn } = {}) {
  if (!host) return;
  host.innerHTML = `
    <div class="wrap wrap--wide stats__row">
      <canvas class="stats__canvas" aria-hidden="true"></canvas>
      ${stats.map((s) => `<div class="stat"><span class="stat__num" data-value="${s.value}">${s.value}</span><p class="stat__label">${s.label}</p></div>`).join('')}
    </div>`;
  const row = host.querySelector('.stats__row');
  const start = () =>
    import('../../src/stats/build.js')
      .then((m) => m.mount(row, { reduced, ink, turn }))
      .catch(() => row.classList.remove('is-live'));
  // The tile scene loads when the row is about to scroll into view.
  new IntersectionObserver((entries, o) => {
    if (entries[0].isIntersecting) { o.disconnect(); start(); }
  }, { rootMargin: '400px 0px' }).observe(row);
}
