// All site content lives here. Edit this file to change copy, projects or contact details.
//
// Project template — keep every entry to the same shape and length:
//   name     the client or product name
//   sector   what kind of business, in two or three words
//   place    city or country
//   line     one sentence, under 12 words: the result, in the client's terms
//   built    exactly three items, each under 7 words
//   surfaces the apps and sites we delivered
//   brand    the client's own brand colour (kept for reference; panels are neutral per the brand kit)
//   web / phones  screenshots in /public/work

export const site = {
  name: 'Tachtix',
  // TODO: replace with the real contact address before going live.
  email: 'hello@example.com',
  location: 'India — working with clients in India, Oman and Australia',
};

export const projects = [
  {
    name: 'Urban Nawab',
    sector: 'Restaurant',
    place: 'Muscat, Oman',
    line: 'A bilingual menu and a back office that closes the day’s books.',
    built: ['Arabic and English QR menu', 'Counter POS, kitchen and billing', 'Inventory, recipes and owner reports'],
    surfaces: ['Customer web', 'Admin web', 'Staff app'],
    brand: '#0f3b2b',
    web: 'urban-nawab-web',
    phones: ['urban-nawab-phone'],
  },
  {
    name: 'Maison de Build',
    sector: 'Premium gym',
    place: 'India',
    line: 'One membership that opens the gate, the locker and the café tab.',
    built: ['QR check-in with BLE gates', 'Build Coins wallet across gym and café', 'Trainer app, classes and leaderboards'],
    surfaces: ['Member app', 'Trainer app', 'Admin', 'Gaming-zone agent'],
    brand: '#2a1530',
    web: 'maison-de-build-web',
    phones: ['maison-de-build-phone'],
  },
  {
    name: 'Tach',
    sector: 'Quick commerce',
    place: 'Hyderabad, India',
    line: 'Groceries and food at the door in 21 minutes.',
    built: ['Customer app with grocery, food and subscriptions', 'Vendor app for stock, orders and payouts', 'Rider app with live tracking'],
    surfaces: ['Customer app', 'Vendor app', 'Rider app', 'Admin web'],
    brand: '#d92748',
    phones: ['tach-phone', 'tach-2-phone'],
  },
  {
    name: 'SK Car Lounge',
    sector: 'Pre-owned luxury cars',
    place: 'Hyderabad, India',
    line: 'A showroom buyers can walk through from their phone.',
    built: ['Inventory with filters and compare', '360° car viewer and 3D hero', 'EMI calculator and viewing bookings'],
    surfaces: ['Website'],
    brand: '#1b1915',
    web: 'sk-car-lounge-web',
    phones: ['sk-car-lounge-phone'],
  },
  {
    name: 'Build Cafe',
    sector: 'Café',
    place: 'India',
    line: 'Guests scan, order and pay; the kitchen sees it instantly.',
    built: ['QR table ordering on web and app', 'Kitchen display with item-level prep', 'Captain app and rewards'],
    surfaces: ['Customer web', 'Customer app', 'Staff app'],
    brand: '#c4561c',
    web: 'fifth-element-web',
    phones: ['fifth-element-phone'],
  },
  {
    name: 'Album Hotels',
    sector: 'Hotel group',
    place: 'India',
    line: 'One platform for the group, four brands and every property.',
    built: ['Multi-brand sites from one codebase', 'Direct booking through STAAH', 'Corporate and travel-agent portals'],
    surfaces: ['Group site', 'Brand sites', 'Property sites', 'Portals'],
    brand: '#3d0a0c',
    web: 'album-web',
    phones: ['album-phone'],
  },
  {
    name: 'Truviews',
    sector: 'Consumer reviews',
    place: 'India',
    line: 'Honest reviews that earn points and unlock offers.',
    built: ['Reviews for places, products and services', 'Points, offers and quick opinions', 'Web and mobile on one API'],
    surfaces: ['Web app', 'Mobile app'],
    brand: '#2b2414',
    web: 'truviews-web',
    phones: ['truviews-phone'],
  },
  {
    name: 'Staffkey',
    sector: 'Hospitality hiring',
    place: 'India',
    line: 'Hiring that matches people by role, level and neighbourhood.',
    built: ['Resume parsing and automatic matching', 'Masked talent pool with paid unlocks', 'Operator console for verification'],
    surfaces: ['Candidate web', 'Employer web', 'Operator console'],
    brand: '#1d3fae',
    web: 'staffkey-web',
    phones: ['staffkey-phone'],
  },
  {
    name: 'AEM Energy',
    sector: 'Home energy upgrades',
    place: 'Victoria, Australia',
    line: 'A website built around one question: am I eligible?',
    built: ['Branching eligibility quiz', 'Rebate stacking calculator', 'Six upgrade pages, one template'],
    surfaces: ['Website', 'Quiz', 'Calculator'],
    brand: '#24622f',
    web: 'aem-web',
    phones: ['aem-phone'],
  },
];

// `shot` is a screenshot from /public/work shown beside the service; `from` names the project it comes from.
export const services = [
  { title: 'Mobile apps', text: 'Customer, staff and partner apps for iOS and Android.', shot: 'tach-phone', from: 'Tach', phone: true },
  { title: 'Websites and web platforms', text: 'Marketing sites, booking engines and admin consoles.', shot: 'album-web', from: 'Album Hotels' },
  { title: 'Backends and realtime', text: 'One API behind every screen: orders, payments, live status.', shot: 'urban-nawab-web', from: 'Urban Nawab' },
  { title: 'AI features', text: 'Resume parsing, matching and assistants inside your product.', shot: 'staffkey-web', from: 'Staffkey' },
  { title: 'Payments and wallets', text: 'Razorpay checkout, loyalty coins and wallets, WhatsApp updates.', shot: 'maison-de-build-phone', from: 'Maison de Build', phone: true },
  { title: 'Hardware on the floor', text: 'Kitchen displays, BLE gates and lockers, kiosk software.', shot: 'kitchen-display-web', from: 'Build Cafe' },
];

// The studio in numbers. Each stat is drawn in tiles; `style` picks the treatment
// (build: tiles fly in and lock into the number · field: the number is cut out of a tile field
// · sequence: a pinned, scroll-driven build). `items` are shown as markers by the sequence style.
export const stats = [
  { value: 9, label: 'products in daily use', style: 'build' },
  { value: 26, label: 'codebases written and maintained', style: 'field' },
  { value: 3, label: 'countries', items: ['India', 'Oman', 'Australia'], style: 'sequence' },
];

export const process = [
  { title: 'Discover', text: 'We spend time with the people who run the business and write down how it really works.' },
  { title: 'Define', text: 'Scope, data model and API are agreed before the first screen is designed.' },
  { title: 'Build', text: 'Apps, web and backend are built in parallel, with a working demo every week.' },
  { title: 'Launch and run', text: 'We ship, train your team and stay on for what comes next.' },
];

export const tools = ['React Native', 'Next.js', 'React', 'TypeScript', 'Node.js', 'Fastify', 'PostgreSQL', 'Supabase', 'Redis', 'Three.js', 'Razorpay', 'Docker'];
