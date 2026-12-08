// The projects section: two cards per row. Cards rise into place as they scroll in; on hover
// the screens lift and the corner tile turns 45° to terracotta (the brand's one motion).
// render() returns { focus(slug) } so the hero can jump to a project.
import { projects } from './data.js';

const img = (name) => `/work/${name}.webp`;
// Each screenshot has a half-size copy (-640 for web, -300 for phones) so phones download less.
const webSet = (n) => `srcset="/work/${n}-640.webp 640w, ${img(n)} 1280w" sizes="(max-width: 760px) 90vw, 44vw"`;
const phoneSet = (n) => `srcset="/work/${n}-300.webp 300w, ${img(n)} 600w" sizes="(max-width: 760px) 34vw, 15vw"`;
export const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
const next = projects.length + 1;

const media = (p) => `
  <figure class="media wcard__media${p.web ? '' : ' media--phones'}">
    ${p.web ? `<img class="shot shot--web" src="${img(p.web)}" ${webSet(p.web)} alt="${p.name} on the web" width="1280" height="800" loading="lazy" decoding="async" />` : ''}
    ${p.phones.map((ph, i) => `<img class="shot shot--phone shot--p${i}" src="${img(ph)}" ${phoneSet(ph)} alt="${p.name} mobile app" width="600" height="1298" loading="lazy" decoding="async" />`).join('')}
  </figure>`;
const chips = (p) => `<ul class="chips" aria-label="Delivered">${p.surfaces.map((s) => `<li>${s}</li>`).join('')}</ul>`;

export function render(root, { reduced = false } = {}) {
  root.innerHTML = `
    <div class="wrap">
      <div class="work__head">
        <h2>Selected work</h2>
        <p class="label">${projects.length} products in daily use</p>
      </div>
      <div class="wgrid">
        ${projects.map((p, i) => `
          <article class="wcard" id="${slug(p.name)}" data-reveal style="--d:${(i % 2) * 90}ms">
            ${media(p)}
            <div class="wcard__body">
              <div class="wcard__title"><h3>${p.name}</h3><span class="turn-tile" aria-hidden="true"></span></div>
              <p class="label">${p.sector} · ${p.place}</p>
              <p class="wcard__line">${p.line}</p>
              ${chips(p)}
            </div>
          </article>`).join('')}
        <article class="wcard wcard--next${projects.length % 2 === 0 ? ' wcard--wide' : ''}" data-reveal style="--d:${(projects.length % 2) * 90}ms">
          <div class="next-box wcard__media" aria-hidden="true"><span>${next}</span></div>
          <div class="wcard__body">
            <div class="wcard__title"><h3>Your business could be number ${next}</h3></div>
            <p class="wcard__line">Tell us what slows your team down and we’ll sketch out what we would build.</p>
            <a class="btn btn--secondary" href="#contact">Start a project</a>
          </div>
        </article>
      </div>
    </div>`;

  // Cards rise into place the first time they are seen.
  const cards = [...root.querySelectorAll('[data-reveal]')];
  if (reduced || !('IntersectionObserver' in window)) {
    cards.forEach((el) => el.classList.add('is-in'));
  } else {
    document.documentElement.classList.add('js-reveal');
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && (e.target.classList.add('is-in'), io.unobserve(e.target))),
      { rootMargin: '0px 0px -12% 0px' },
    );
    cards.forEach((el) => io.observe(el));
  }

  return {
    focus(id) {
      document.getElementById(id)?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
    },
  };
}
