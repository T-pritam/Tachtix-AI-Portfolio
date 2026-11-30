// All site content lives here — edit this file to change copy, projects or contact details.

export const site = {
  name: 'Tachtix AI',
  // TODO: replace with your real contact details before going live.
  email: 'hello@example.com',
  location: 'India · Working worldwide',
};

export const stats = [
  { value: 8, suffix: '', label: 'Product ecosystems delivered' },
  { value: 25, suffix: '', label: 'Codebases designed & built' },
  { value: 7, suffix: '', label: 'Industries served' },
  { value: 3, suffix: '', label: 'Countries — India, Oman, Australia' },
];

export const services = [
  {
    icon: 'mobile',
    title: 'Mobile apps',
    text: 'Customer, staff and partner apps for iOS and Android — offline-aware, push-enabled and fast on real devices.',
    tags: ['React Native', 'Expo', 'Capacitor'],
  },
  {
    icon: 'web',
    title: 'Web platforms',
    text: 'Marketing sites, booking engines, admin consoles and multi-brand platforms that load quickly and rank well.',
    tags: ['Next.js', 'React', 'Payload CMS'],
  },
  {
    icon: 'api',
    title: 'Backends & realtime',
    text: 'One contract-first API behind every surface: orders, sessions, ledgers and live updates the whole floor can trust.',
    tags: ['Fastify', 'PostgreSQL', 'Realtime'],
  },
  {
    icon: 'ai',
    title: 'AI & intelligence',
    text: 'Resume parsing, matching engines and intelligence layers that sit beside your existing systems — not on top of them.',
    tags: ['Matching', 'Parsing', 'Insights'],
  },
  {
    icon: 'pay',
    title: 'Payments & integrations',
    text: 'Checkout, wallets and loyalty economies, wired into the tools you already run — channel managers, WhatsApp, access control.',
    tags: ['Razorpay', 'STAAH', 'WhatsApp'],
  },
  {
    icon: 'device',
    title: 'Devices & operations',
    text: 'Software that reaches the physical world: kitchen displays, BLE gates and lockers, kiosk agents on gaming PCs.',
    tags: ['KDS', 'BLE', '.NET'],
  },
];

export const projects = [
  {
    name: 'Maison de Build',
    category: 'Fitness & lifestyle',
    accent: '#D98C5F',
    summary:
      'A complete operating system for a premium gym: the member app, the trainer app, a gaming zone, and an AI layer beside it all.',
    points: [
      'Digital membership with QR check-in and BLE gate & locker access',
      'Build Coins wallet shared between the gym floor and the in-house café',
      'Workout tracking, class booking, leaderboards and a community feed',
      'Windows kiosk agent that meters gaming-zone sessions by QR',
    ],
    surfaces: ['Member app', 'Trainer app', 'Admin app', 'Landing site', 'Windows agent', 'API'],
    stack: ['React Native', 'Node.js', 'PostgreSQL', 'Socket.io', 'Razorpay', '.NET 8'],
    mock: { web: 'Trainer dashboard', app: 'Membership', rows: ['Check-in · Gate A', 'Build Coins · 1,240', 'Leg day · 6 exercises'] },
  },
  {
    name: '5th Element Café',
    category: 'Food & beverage',
    accent: '#C7A6C9',
    summary:
      'Scan the table, order, pay, and watch it arrive. A QR ordering ecosystem that connects guests, chefs and captains in real time.',
    points: [
      'QR table sessions on native app or straight in the browser',
      'Kitchen display with item-level prep tracking and audio alerts',
      'Captain dashboard with geofenced delivery assignments',
      'Integrated payments and a rewards engine across visits',
    ],
    surfaces: ['Customer app', 'Customer web', 'Staff app', 'API'],
    stack: ['React Native', 'React', 'Fastify', 'Supabase Realtime', 'Razorpay', 'Firebase'],
    mock: { web: 'Kitchen display', app: 'Your order', rows: ['Table 12 · Preparing', 'Flat white ×2', 'Ready in 4 min'] },
  },
  {
    name: 'Urban Nawab',
    category: 'Restaurant operations',
    accent: '#CF8A84',
    summary:
      'Front of house to back office for a restaurant in Oman — one platform for the counter, the kitchen, the ledger and the guest.',
    points: [
      'Bilingual English / Arabic QR menu with WhatsApp enquiries',
      'Counter POS, kitchen display, billing and settlement',
      'Recipes, inventory, purchases and expiry tracking',
      'Ledger, attendance, checklists and owner reports',
    ],
    surfaces: ['Customer web', 'Admin web', 'Staff app', 'API'],
    stack: ['React 19', 'React Native', 'Fastify 5', 'Drizzle ORM', 'PostgreSQL'],
    mock: { web: 'Counter POS', app: 'Menu · القائمة', rows: ['Biryani · Large', 'Add-ons · 2', 'Send on WhatsApp'] },
  },
  {
    name: 'Tach',
    category: 'Food delivery marketplace',
    accent: '#93A6CC',
    summary:
      'A three-sided delivery marketplace — customers, restaurants and riders — coordinated by a single realtime backend.',
    points: [
      'Customer app with search, cart, wallet and subscriptions',
      'Vendor app for menus, orders and availability',
      'Rider app with live delivery tracking and geofencing',
      'Operations console for the whole network',
    ],
    surfaces: ['Customer app', 'Vendor app', 'Rider app', 'Admin web', 'API'],
    stack: ['React Native', 'Expo', 'React', 'Fastify', 'Redis', 'WebSockets'],
    mock: { web: 'Operations console', app: 'Track order', rows: ['Rider · 1.2 km away', 'Picked up 12:41', 'Arriving in 6 min'] },
  },
  {
    name: 'Staffkey',
    category: 'Hiring marketplace',
    accent: '#9CBFB4',
    summary:
      'Hospitality hiring, rebuilt around matching. Candidates upload a resume; employers find the right person by role, ladder and locality.',
    points: [
      'Resume parsing and automatic candidate–vacancy matching',
      'Masked talent pool with credit-based contact unlocks',
      'Operator console for verification and review queues',
      'Animated public landing page for both sides of the market',
    ],
    surfaces: ['Candidate web', 'Employer web', 'Operator console', 'Landing site'],
    stack: ['Next.js 16', 'TypeScript', 'PostgreSQL', 'GSAP', 'Docker'],
    mock: { web: 'Employer search', app: 'Match found', rows: ['Front office · 4 yrs', '92% role match', 'Unlock contact'] },
  },
  {
    name: 'Album Hotels',
    category: 'Hospitality platform',
    accent: '#D9BE8E',
    summary:
      'One platform for a hotel group: the group site, four brand sites, every property — with direct booking built in.',
    points: [
      'Multi-brand, multi-property sites from a single codebase',
      'Direct booking through the STAAH channel manager',
      'Corporate and travel-agent portals',
      'Editorial CMS and brand tokens generated from one source',
    ],
    surfaces: ['Group site', 'Brand sites', 'Property sites', 'Portals', 'Admin'],
    stack: ['Next.js', 'Payload 3', 'PostgreSQL', 'STAAH', 'Vercel'],
    mock: { web: 'Property · Rooms', app: 'Booking', rows: ['Deluxe room · 2 nights', 'Corporate rate', 'Confirm stay'] },
  },
  {
    name: 'Truviews',
    category: 'Consumer reviews',
    accent: '#D6B25E',
    summary:
      'An India-wide review platform for places, products and services — where honest opinions earn points and unlock offers.',
    points: [
      'Reviews across places, products and services',
      'Points and offers that reward contribution',
      'Opinions — quick takes alongside full reviews',
      'Web and mobile from one contract-first API',
    ],
    surfaces: ['Web app', 'Mobile app', 'API', 'Workers'],
    stack: ['TypeScript', 'PostgreSQL', 'Capacitor', 'OpenAPI', 'Docker'],
    mock: { web: 'Discover places', app: 'Write a review', rows: ['★★★★★ · Great service', '+50 points earned', 'Offer unlocked'] },
  },
  {
    name: 'AEM Energy',
    category: 'Energy & sustainability',
    accent: '#A3BF8F',
    summary:
      'A conversion-focused website for an accredited energy-upgrade provider in Victoria, Australia — built around two interactive tools.',
    points: [
      'Branching eligibility quiz as the centrepiece',
      'Interactive rebate stacking calculator',
      'Six upgrade pages from one reusable template',
      'Modular, content-separated sections for fast iteration',
    ],
    surfaces: ['Marketing site', 'Eligibility quiz', 'Calculator'],
    stack: ['Next.js 15', 'React 19', 'Tailwind CSS v4', 'TypeScript'],
    mock: { web: 'Check eligibility', app: 'Your rebate', rows: ['Heat pump upgrade', 'Stacked incentives', 'Book assessment'] },
  },
];

export const process = [
  {
    title: 'Discover',
    text: 'We sit with the people who run the floor — the chef, the trainer, the front desk — and write down how the business really works.',
  },
  {
    title: 'Define',
    text: 'One contract for every surface. Scope, data model and API are agreed and frozen before the first screen is built.',
  },
  {
    title: 'Build',
    text: 'Apps, web and backend move in parallel against that contract, with tests, previews on every change and weekly demos.',
  },
  {
    title: 'Launch & run',
    text: 'We ship, hand over cleanly, and stay on for what comes next: new surfaces, new markets, new intelligence.',
  },
];

export const capabilities = [
  'Mobile apps', 'Web platforms', 'Realtime backends', 'AI layers', 'Payments', 'Kitchen displays', 'Booking engines', 'Marketplaces',
];

export const tech = [
  ['React Native', 'Next.js', 'React', 'TypeScript', 'Expo', 'Tailwind CSS', 'GSAP', 'Capacitor', 'Payload CMS', 'Vite'],
  ['Node.js', 'Fastify', 'PostgreSQL', 'Drizzle ORM', 'Supabase', 'Redis', 'Socket.io', 'Firebase', 'Razorpay', 'Docker', '.NET'],
];
