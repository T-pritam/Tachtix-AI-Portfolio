// All site content lives here. Edit this file to change copy, projects or contact details.
//
// Project template: keep every entry to the same shape and length:
//   name     the client or product name
//   sector   what kind of business, in two or three words
//   place    city or country
//   line     one sentence, under 12 words: the result, in the client's terms
//   built    exactly three items, each under 7 words
//   surfaces the apps and sites we delivered
//   group    which filter the project sits under on the concept pages
//   more     optional extra web screens (e.g. an admin panel); morePhones the same for phone screens
//   brand    the client's own brand colour (kept for reference; panels are neutral per the brand kit)
//   web / phones  screenshots in /public/work

export const site = {
  name: 'Tachtix',
  // TODO: replace with the real contact address before going live.
  email: 'hello@example.com',
  location: 'Based in India, with clients in India, Oman, Australia and the US',
};

export const projects = [
  {
    name: 'Urban Nawab',
    group: 'Food and hospitality',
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
    name: 'IRA Hospitality',
    group: 'Food and hospitality',
    sector: 'Hospitality studio',
    place: 'Hyderabad, India',
    line: 'The studio edits its projects, jobs and blog, and the site updates itself.',
    built: ['Website with a draggable ring of work', 'Careers with resume upload', 'Admin that republishes the site on save'],
    surfaces: ['Website', 'Admin web', 'API'],
    brand: '#2a1d14',
    web: 'ira-web',
    phones: ['ira-phone'],
    more: ['ira-admin-web', 'ira-admin-2-web'],
    morePhones: ['ira-admin-phone'],
  },
  {
    name: 'Route101',
    group: 'Commerce',
    sector: 'Editorial shopping',
    place: 'United States',
    line: 'Readers shop the clothes and products inside the stories they read.',
    built: ['Shoppable stories, reviews and clips', 'Brand shop with product pages', 'Creator tools to write and publish'],
    surfaces: ['Website', 'Mobile web', 'Creator tools'],
    brand: '#111111',
    web: 'route101-web',
    phones: ['route101-phone'],
    more: ['route101-2-web', 'route101-3-web'],
    morePhones: ['route101-2-phone', 'route101-3-phone'],
  },
  {
    name: 'Maison de Build',
    group: 'Fitness and learning',
    sector: 'Premium gym',
    place: 'India',
    line: 'Members use one app for the gate, their locker and the café.',
    built: ['QR check-in with BLE gates', 'Build Coins wallet across gym and café', 'Trainer app, classes and leaderboards'],
    surfaces: ['Member app', 'Trainer app', 'Admin', 'Gaming-zone agent'],
    brand: '#2a1530',
    web: 'maison-de-build-web',
    phones: ['maison-de-build-phone'],
  },
  {
    name: 'Tach',
    group: 'Commerce',
    sector: 'Quick commerce',
    place: 'Hyderabad, India',
    line: 'Groceries and food at the door in 21 minutes.',
    built: ['Customer app with grocery, food and subscriptions', 'Vendor app for stock, orders and payouts', 'Rider app with live tracking'],
    surfaces: ['Customer app', 'Vendor app', 'Rider app', 'Admin web'],
    brand: '#d92748',
    phones: ['tach-phone', 'tach-2-phone'],
  },
  {
    name: 'PlotCity',
    group: 'Property and home',
    sector: 'Villa plots',
    place: 'Hyderabad, India',
    line: 'Buyers book a site visit, and the sales team sees every lead.',
    built: ['Landing page with site-visit booking', 'Leads dashboard with follow-up status', 'Visitor and conversion analytics'],
    surfaces: ['Website', 'Admin web'],
    brand: '#1c1c1c',
    web: 'plotcity-web',
    phones: ['plotcity-phone'],
    more: ['plotcity-admin-web', 'plotcity-admin-3-web'],
    morePhones: ['plotcity-admin-phone'],
  },
  {
    name: '5th Element Cafe',
    group: 'Food and hospitality',
    sector: 'Café',
    place: 'India',
    line: 'Guests order from the table and the kitchen gets it straight away.',
    built: ['QR table ordering on web and app', 'Kitchen display with item-level prep', 'Captain app and rewards'],
    surfaces: ['Customer web', 'Customer app', 'Staff app'],
    brand: '#c4561c',
    web: 'fifth-element-web',
    phones: ['fifth-element-phone'],
  },
  {
    name: 'Album Hotels',
    group: 'Food and hospitality',
    sector: 'Hotel group',
    place: 'India',
    line: 'The group site, four hotel brands and each property run on one system.',
    built: ['Multi-brand sites from one codebase', 'Direct booking through STAAH', 'Corporate and travel-agent portals'],
    surfaces: ['Group site', 'Brand sites', 'Property sites', 'Portals'],
    brand: '#3d0a0c',
    web: 'album-web',
    phones: ['album-phone'],
  },
  {
    name: 'Him Life School',
    group: 'Fitness and learning',
    sector: 'CA exam mentoring',
    place: 'India',
    line: 'Students who failed CA book a free call with a mentor.',
    built: ['Story-led site with scroll scenes', 'Ad landing page with call booking', 'Leads stored in Redis and Google Sheets'],
    surfaces: ['Website', 'Landing page', 'Lead pipeline'],
    brand: '#0d1b2e',
    web: 'hls-web',
    phones: ['hls-phone'],
    morePhones: ['hls-sip-phone'],
  },
  {
    name: 'SK Car Lounge',
    group: 'Commerce',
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
    name: 'Truviews',
    group: 'Commerce',
    sector: 'Consumer reviews',
    place: 'India',
    line: 'People review local places and products and get points for it.',
    built: ['Reviews for places, products and services', 'Points, offers and quick opinions', 'Web and mobile on one API'],
    surfaces: ['Web app', 'Mobile app'],
    brand: '#2b2414',
    web: 'truviews-web',
    phones: ['truviews-phone'],
  },
  {
    name: 'Staffkey',
    group: 'Food and hospitality',
    sector: 'Hospitality hiring',
    place: 'India',
    line: 'Hotels and restaurants find staff by role, experience and area.',
    built: ['Resume parsing and automatic matching', 'Masked talent pool with paid unlocks', 'Operator console for verification'],
    surfaces: ['Candidate web', 'Employer web', 'Operator console'],
    brand: '#1d3fae',
    web: 'staffkey-web',
    phones: ['staffkey-phone'],
  },
  {
    name: 'AEM Energy',
    group: 'Property and home',
    sector: 'Home energy upgrades',
    place: 'Victoria, Australia',
    line: 'Homeowners find out which energy rebates they can claim.',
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
  { title: 'Backends and realtime', text: 'The server side that handles orders, payments and live order status.', shot: 'urban-nawab-web', from: 'Urban Nawab' },
  { title: 'AI features', text: 'Reading resumes, matching candidates and chat assistants.', shot: 'staffkey-web', from: 'Staffkey' },
  { title: 'Payments and wallets', text: 'Razorpay checkout, in-app wallets and loyalty coins, WhatsApp alerts.', shot: 'maison-de-build-phone', from: 'Maison de Build', phone: true },
  { title: 'Kiosks and hardware', text: 'Kitchen screens, Bluetooth gates and lockers, self-service kiosks.', shot: 'kitchen-display-web', from: '5th Element Cafe' },
];

// The numbers band under the work. Edit these when the studio's totals change.
export const stats = [
  { value: 13, label: 'products in daily use' },
  { value: 31, label: 'codebases written and maintained' },
  { value: 4, label: 'countries: India, Oman, Australia and the US' },
];

export const process = [
  { title: 'Discover', text: 'We sit with the owner and staff and note down how things work today.' },
  { title: 'Define', text: 'We agree on what gets built and how the data fits together before any design starts.' },
  { title: 'Build', text: 'Apps, website and server are built side by side. You see a working demo every week.' },
  { title: 'Launch and run', text: 'We go live, show your staff how to use it and stay on for fixes and new features.' },
];

export const tools = ['React Native', 'Next.js', 'React', 'TypeScript', 'Node.js', 'Fastify', 'PostgreSQL', 'Supabase', 'Redis', 'Three.js', 'Razorpay', 'Docker'];
