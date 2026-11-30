// Miniature recreations of each project's real interface, built from the
// projects' own colours, copy, logos and (where available) screenshots.
// Web screens are drawn at 760×476 and phone screens at 332×708, then scaled.

const A = `${import.meta.env.BASE_URL}projects/`;

const web = (title, inner) => `
  <div class="dv dv--web">
    <div class="dv__bar"><i></i><i></i><i></i><span>${title}</span></div>
    <div class="dv__view"><div class="dv__inner">${inner}</div></div>
  </div>`;

const phone = (inner, cls = '') => `
  <div class="dv dv--phone ${cls}"><div class="dv__view"><div class="dv__inner">${inner}</div></div></div>`;

const shot = (file, alt) => `<img class="dv__shot" src="${A}${file}" alt="${alt}" loading="lazy" decoding="async" />`;

/* ───────── Maison de Build ───────── */
const buildHome = `
<div class="s s-build">
  <header><div><small>GOOD MORNING</small><b>Arjun</b></div><span class="bell"></span><span class="av">A</span></header>
  <section class="card week">
    <div class="row"><div><small>WEEKLY OVERVIEW</small><p>November 2026</p></div><span class="streak">14 DAY STREAK</span></div>
    <div class="days">${['M', 'T', 'W', 'T', 'F', 'S', 'S']
      .map((d, i) => `<span><small>${d}</small><i class="${i < 3 ? 'on' : i === 3 ? 'today' : ''}">${23 + i}</i></span>`)
      .join('')}</div>
  </section>
  <div class="kpis">
    <div class="card"><small>BEST STREAK</small><b style="color:#ffa9fa">21 Days</b></div>
    <div class="card"><small>THIS MONTH</small><b style="color:#00CED1">8 Visits</b></div>
    <div class="card"><small>CLUB RANK</small><b style="color:#FFD700">#42</b></div>
    <div class="card"><small>LIVE OCCUPANCY</small><b style="color:#c8c6c8">36 Inside<em></em></b></div>
  </div>
  <section class="card cal">
    <div class="row"><div><small>CALORIES BURNED</small><p><b>2,840</b> kcal</p></div></div>
    <div class="bars">${[0.6, 0.4, 0.85, 0.75, 0.35, 0.25, 0.15].map((h, i) => `<i class="${i > 3 ? 'dim' : ''}" style="height:${h * 100}%"></i>`).join('')}</div>
  </section>
  <section class="coins"><img src="${A}build-coin.png" alt="" /><div><small>BUILD COINS</small><b>2,450</b><p>Tap to view transactions</p></div></section>
  <div class="fab">CHECK IN</div>
</div>`;

/* ───────── 5th Element Café ───────── */
const ticket = (id, table, time, status, items, btn, late = '') => `
  <article class="t t--${status} ${late}">
    <div class="t__top"></div>
    <div class="t__head"><div><b>#${id}</b><small>${table}</small></div><div class="t__time">${time}</div></div>
    ${items.map(([q, n, m]) => `<p><i>${q}x</i>${n}</p>${m ? `<p class="mod">${m}</p>` : ''}`).join('')}
    <div class="t__foot"><span>${btn}</span><em>86</em></div>
  </article>`;

const cafeKds = `
<div class="s s-kds">
  <header><span class="tag">KITCHEN DISPLAY</span>
    <nav><span><i style="background:#f59e0b"></i>NEW (2)</span><span><i style="background:#2563eb"></i>PREPARING (3)</span><span><i style="background:#16a34a"></i>READY (1)</span></nav>
  </header>
  <div class="grid">
    ${ticket('KOT-047', 'Table 07', '04:12', 'new', [['2', 'Filter Coffee'], ['1', 'Masala Dosa', 'Extra chutney'], ['1', 'Veg Sandwich']], 'START PREP')}
    ${ticket('KOT-045', 'Table 11', '07:48', 'prep', [['3', 'Cold Coffee', 'Less sugar'], ['2', 'Burger']], 'BUMP ✓')}
    ${ticket('KOT-044', 'Table 03', '11:05', 'prep', [['1', 'Masala Dosa'], ['2', 'Filter Coffee']], 'BUMP ✓', 'late')}
    ${ticket('KOT-042', 'Table 09', '02:30', 'ready', [['2', 'Veg Sandwich'], ['1', 'Cold Coffee']], 'READY FOR PICKUP')}
    ${ticket('KOT-048', 'Table 02', '00:54', 'new', [['1', 'Burger'], ['1', 'Filter Coffee']], 'START PREP')}
    ${ticket('KOT-046', 'Table 05', '05:21', 'prep', [['4', 'Filter Coffee']], 'BUMP ✓')}
  </div>
  <footer>6 active orders · 3-col tablet <i></i></footer>
</div>`;

const cafeItem = (name, desc, price, tone, added) => `
  <div class="item"><div class="ph" style="background:${tone}"><i></i></div><b>${name}</b><small>${desc}</small>
  <div class="row"><strong>₹${price}</strong>${added ? '<span class="step">− 1 +</span>' : '<span class="add">ADD</span>'}</div></div>`;

const cafeMenu = `
<div class="s s-cafe">
  <header><span class="table">Table 7</span><span class="find"></span></header>
  <h4>Good evening, Aarav.</h4><p class="sub">What feels right today?</p>
  <div class="search">Search filter coffee, sandwiches…</div>
  <div class="chips"><span class="on">All</span><span>Coffee</span><span>Breakfast</span><span>Bites</span></div>
  <div class="row head"><h5>All Items</h5><small>12 items</small></div>
  <div class="items">
    ${cafeItem('Filter Coffee', 'Slow-dripped, served hot', 120, 'linear-gradient(135deg,#8a5a3a,#d9a877)', true)}
    ${cafeItem('Masala Dosa', 'Crisp, with sambar & chutney', 180, 'linear-gradient(135deg,#e0a64a,#f4d9a0)')}
    ${cafeItem('Veg Sandwich', 'Grilled, three layers', 150, 'linear-gradient(135deg,#9bb86a,#e6dfae)')}
    ${cafeItem('Cold Coffee', 'Thick and chilled', 160, 'linear-gradient(135deg,#6b4a3a,#c9a58a)')}
  </div>
  <div class="track"><b>#A1B2C3</b> Preparing your order ›</div>
</div>`;

/* ───────── Urban Nawab ───────── */
const unTicket = (no, time, table, color, items, online = false, ready = false) => `
  <article class="k ${online ? 'online' : ''}" style="--u:${color}">
    <div class="k__head"><div class="row"><b>${no}</b><strong>${time}</strong></div><div class="row"><span>${table}</span>${online ? '<em>ONLINE</em>' : ''}</div></div>
    <div class="k__body">${items.map(([q, n, m]) => `<p><b>${q}</b>${n}</p>${m ? `<small>${m}</small>` : ''}`).join('')}</div>
    <div class="k__foot">${ready ? '<span class="serve">Mark served</span>' : '<span class="no">Reject</span><span class="ok">Ready</span>'}</div>
  </article>`;

const unKitchen = `
<div class="s s-unk">
  <aside><div class="brand"><img src="${A}un-logo.png" alt="" /><b>Urban Nawab</b></div>
    <small>Service</small><a>Dashboard</a><a>Counter</a><a>Ready to serve</a><a>Requests</a><a>Party orders</a><a>Orders</a><a class="on">Kitchen</a>
    <small>Back office</small><a>Menu</a><a>Inventory</a><a>Ledger</a>
  </aside>
  <main>
    <div class="bar"><h4>Kitchen</h4><div class="chips"><span class="on">All 5</span><span>New 2</span><span>Cooking 2</span><span>Ready 1</span></div><span class="live"><i></i>Live</span></div>
    <div class="grid">
      ${unTicket('0042', '7:42', 'Table 04', 'rgb(124,179,66)', [['2', 'Chicken Biryani', 'Large · extra raita'], ['1', 'Mint Lemonade']])}
      ${unTicket('0043', '3:10', 'Table 09', 'rgb(46,139,87)', [['1', 'Mandi Laham'], ['2', 'Karak Chai']], true)}
      ${unTicket('0040', '12:26', 'Table 01', 'rgb(240,140,0)', [['3', 'Chicken Biryani'], ['3', 'Karak Chai', 'Less sugar']])}
      ${unTicket('0039', '1:05', 'Table 06', 'rgb(46,139,87)', [['2', 'Mint Lemonade']], false, true)}
      ${unTicket('0044', '0:48', 'Table 02', 'rgb(46,139,87)', [['1', 'Chicken Biryani', 'Regular']])}
      ${unTicket('0041', '16:02', 'Table 07', 'rgb(122,12,12)', [['4', 'Karak Chai'], ['1', 'Mandi Laham']])}
    </div>
  </main>
</div>`;

const unMenu = `
<div class="s s-unm">
  <header><div><b>Urban Nawab</b><small>Table 4</small></div><span class="lang">العربية</span></header>
  <div class="rail"><span class="on">Biryani</span><span>Mandi</span><span>Grills</span><span>Drinks</span></div>
  <h4>Biryani</h4>
  <div class="dish">
    <div class="top"><span>★ 4.6 <small>128 reviews</small></span><span>2.800 OMR</span></div>
    <div class="bot"><h5>Chicken Biryani</h5><p>برياني دجاج · Slow-cooked basmati, saffron and whole spices.</p><span class="addb">Add</span></div>
  </div>
  <div class="dish dish--b">
    <div class="top"><span>★ 4.8 <small>96 reviews</small></span><span>1.200 OMR</span></div>
    <div class="bot"><h5>Mint Lemonade</h5></div>
  </div>
  <div class="cart"><div><b>2 items</b><small>4.000 OMR</small></div><span>View cart</span></div>
</div>`;

/* ───────── Tach ───────── */
const tachProduct = (name, unit, price, mrp, tone, added) => `
  <div class="prod"><div class="ph" style="background:${tone}">${added ? '<span class="step">- 1 +</span>' : '<span class="add">ADD</span>'}</div>
  <em>${unit}</em><b>${name}</b><small>12% OFF</small><p>₹${price} <s>MRP ₹${mrp}</s></p></div>`;

const tachHome = `
<div class="s s-tach">
  <header style="background-image:url(${A}tach-header.jpg)"><div><small>Delivery in</small><b>10 minutes</b><p>Home · Banjara Hills, Hyderabad ▾</p></div><span class="user"></span></header>
  <div class="search">Search</div>
  <img class="banner" src="${A}tach-banner.jpg" alt="" />
  <h5>Vegetables &amp; Fruits</h5>
  <div class="tiles"><div><img src="${A}tach-tile.jpg" alt="" /><span>Fresh Fruits</span></div><div><i style="background:#dfeccd"></i><span>Vegetables</span></div><div><i style="background:#f6e3c5"></i><span>Munchies</span></div></div>
  <h5>Milk</h5>
  <div class="prods">
    ${tachProduct('Toned Milk', '500 ml', 33, 35, '#eef3f8', true)}
    ${tachProduct('Fresh Curd', '400 g', 44, 50, '#f7f1e6')}
    ${tachProduct('Paneer', '200 g', 88, 100, '#f3f0ea')}
  </div>
  <nav><span class="on">Home</span><span>Food</span><span>Cart</span></nav>
</div>`;

const tachTrack = `
<div class="s s-tachtrack">
  <header>‹ <b>Track Your Order</b></header>
  <div class="panel">
    <h4>Out For Delivery</h4><p>Your order will be delivered soon</p>
    <ol>${['Order Placed', 'Order Picked', 'Out For Delivery', 'Order Reached', 'Order Delivered']
      .map((s, i) => `<li class="${i < 2 ? 'done' : i === 2 ? 'now' : ''}"><i></i>${s}</li>`)
      .join('')}</ol>
    <span class="btn">View Order Details</span>
  </div>
  <div class="panel again"><div class="row"><b>Buy Again</b><small>See all products →</small></div>
    <div class="mini"><i style="background:#eef3f8"></i><i style="background:#f7f1e6"></i><i style="background:#dfeccd"></i></div></div>
</div>`;

/* ───────── Staffkey ───────── */
const skRow = (id, role, exp, city, avail, jobs, viewed) => `
  <article>
    <div><span class="key">${id}</span><b>${role}</b><small>${exp} experience</small></div>
    <div><p>${city}</p><span class="badge"><i></i>${avail}</span><small>updated 3 days ago</small></div>
    <div><p>${jobs}</p><small class="tick">✓ Employer confirmed</small></div>
    <div>${viewed ? '<span class="seen">Profile viewed</span><span class="btn ghost">Open profile ↗</span>' : '<span class="btn">View profile</span>'}</div>
  </article>`;

const skSearch = `
<div class="s s-sk">
  <header><img src="${A}staffkey-black.svg" alt="Staffkey" /><nav><a class="on">Search</a><a>Vacancies</a><a>Credits</a></nav><span class="av">TH</span></header>
  <div class="title"><h4>Search candidates <em>128</em></h4><div class="filters"><span>City</span><span>Experience</span><span>Availability</span><span>Notice period</span></div></div>
  ${skRow('SKC48213', 'Sous Chef', '5–8 years', 'Hyderabad', 'Available now', '3 jobs · 2019–2022, 2021–present')}
  ${skRow('SKC51907', 'Front Office Associate', '2–4 years', 'Bengaluru', 'In 30 days', '2 jobs · 2022–present', true)}
  ${skRow('SKC47752', 'Captain', '8+ years', 'Goa', 'Available now', '4 jobs · 2015–present')}
  ${skRow('SKC50338', 'Housekeeping Supervisor', '5–8 years', 'Mumbai', 'In 15 days', '3 jobs · 2018–present')}
</div>`;

/* ───────── Album Hotels ───────── */
const albumHome = `
<div class="s s-album" style="background-image:url(${A}album-hero.jpg)">
  <header><nav><a>Hotels</a><a>Our brands</a><a>Dining</a></nav><img src="${A}album-wordmark-ivory.svg" alt="Album Hotels" /><span class="book">Book Now</span></header>
  <div class="panel">
    <div class="cells"><div><small>Destination or hotel</small><b>Hyderabad, Madhapur, Arrival…</b></div><div><small>Dates</small><b>20–22 Nov 2026 · 2 nights</b></div><span class="find">Find Hotels</span></div>
    <div class="chips"><span>1 room, 2 guests</span><span class="on">Best available rate</span><span>Corporate code</span><span>Travel agent code</span><span>Promo code</span></div>
  </div>
  <div class="ask">Search hotels or ask Album AI</div>
</div>`;

const albumPhone = `
<div class="s s-albump">
  <img class="emblem" src="${A}album-emblem-oxblood.svg" alt="" />
  <h4>Every stay adds a page.</h4>
  <div class="cell"><small>Destination or hotel</small><b>Hyderabad</b></div>
  <div class="cell"><small>Check-in / Check-out</small><b>20–22 Nov 2026 · 2 nights</b></div>
  <div class="cell"><small>Guests</small><b>1 room, 2 guests</b></div>
  <div class="chips"><span class="on">Best available rate</span><span>Corporate code</span><span>Travel agent code</span></div>
  <span class="find">Find Hotels</span>
  <p class="langs">English · हिंदी · తెలుగు</p>
</div>`;

/* ───────── AEM Energy ───────── */
const aemQuiz = `
<div class="s s-aem">
  <header><img src="${A}aem-logo.png" alt="AEM Energy" /></header>
  <small class="eyebrow">Check eligibility</small>
  <h4>See what you qualify for.</h4>
  <div class="row meta"><span>Step 4 of 6</span><span>No obligation</span></div>
  <div class="bar"><i></i></div>
  <h5>Which upgrades are you interested in?</h5>
  <div class="opts"><div class="on"><i></i>Solar<em></em></div><div class="on"><i></i>Heat Pumps<em></em></div><div><i></i>Battery<em></em></div><div><i></i>Air Con<em></em></div></div>
  <div class="row quiznav"><span>← Back</span><b>Continue</b></div>
</div>`;

const visuals = {
  'Maison de Build': () => web('Maison de Build', shot('mdb-web.jpg', 'Maison de Build website')) + phone(buildHome),
  '5th Element Café': () => web('Kitchen display', cafeKds) + phone(cafeMenu),
  'Urban Nawab': () => web('Kitchen', unKitchen) + phone(unMenu),
  Tach: () => phone(tachTrack, 'dv--back') + phone(tachHome),
  Staffkey: () => web('Employer · Search candidates', skSearch) + phone(shot('staffkey-phone.png', 'Staffkey candidate app')),
  'Album Hotels': () => web('Album Hotels', albumHome) + phone(albumPhone),
  Truviews: () => web('Truviews', shot('truviews-web.jpg', 'Truviews home')) + phone(shot('truviews-phone.jpg', 'Truviews points screen')),
  'AEM Energy': () => web('AEM Energy', shot('aem-web.jpg', 'AEM Energy website')) + phone(aemQuiz),
};

export const projectVisual = (name) => (visuals[name] ? visuals[name]() : '');

// Screens for the hero showcase rail: web screens are 760×476, phone screens 332×708.
export const heroPanels = [
  { kind: 'web', name: 'Maison de Build', label: 'Landing site', html: shot('mdb-web.jpg', '') },
  { kind: 'phone', name: 'Tach', label: 'Customer app', html: tachHome },
  { kind: 'web', name: '5th Element Café', label: 'Kitchen display', html: cafeKds },
  { kind: 'phone', name: 'Album Hotels', label: 'Mobile booking', html: albumPhone },
  { kind: 'web', name: 'Truviews', label: 'Web app', html: shot('truviews-web.jpg', '') },
  { kind: 'phone', name: 'Maison de Build', label: 'Member app', html: buildHome },
  { kind: 'web', name: 'Staffkey', label: 'Employer console', html: skSearch },
  { kind: 'phone', name: 'Urban Nawab', label: 'QR menu', html: unMenu },
  { kind: 'web', name: 'AEM Energy', label: 'Marketing site', html: shot('aem-web.jpg', '') },
  { kind: 'phone', name: 'Staffkey', label: 'Candidate app', html: shot('staffkey-phone.png', '') },
  { kind: 'web', name: 'Album Hotels', label: 'Group site', html: albumHome },
  { kind: 'phone', name: 'Tach', label: 'Live tracking', html: tachTrack },
  { kind: 'web', name: 'Urban Nawab', label: 'Kitchen tickets', html: unKitchen },
  { kind: 'phone', name: 'AEM Energy', label: 'Eligibility quiz', html: aemQuiz },
  { kind: 'phone', name: 'Truviews', label: 'Mobile app', html: shot('truviews-phone.jpg', '') },
  { kind: 'phone', name: '5th Element Café', label: 'Table ordering', html: cafeMenu },
];
