// Site identity and navigation. Church facts marked TODO are placeholders
// until the church supplies verified details (see docs/content-requirements.md).

export const SITE = {
  name: 'Gospel Springs Kitale',
  shortName: 'Gospel Springs',
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'https://pray-and-work-kitale.vercel.app',
  description:
    'Gospel Springs Kitale: a church community in Kitale, Kenya. Join us for Pray & Work! on Sunday, 3 January 2027 at 9:00 AM.',
  themeColor: '#090b1c',
} as const;

// Set to true once the church has supplied the home page and section content.
// While false, "/" redirects to the event page and unfinished links are hidden.
export const CHURCH_SITE_READY: boolean = false;

import { GIVING_READY } from '@/lib/giving';

export const EVENT_PATH = '/events/pray-and-work';

export interface NavItem {
  label: string;
  href: string;
  children?: NavItem[];
}

// Structure follows the reference site: grouped top-level items with dropdowns.
const FULL_NAV: NavItem[] = [
  { label: 'Home', href: '/' },
  {
    label: 'About',
    href: '/about',
    children: [
      { label: 'About Our Church', href: '/about' },
      { label: 'Our History', href: '/about/history' },
      { label: 'Pastors & Leadership', href: '/about/leadership' },
      { label: 'Beliefs & Values', href: '/about/beliefs' },
    ],
  },
  { label: 'Ministries', href: '/ministries' },
  {
    label: 'Events',
    href: '/events',
    children: [{ label: 'Pray & Work!', href: '/events/pray-and-work' }],
  },
  { label: 'Stories & Testimonies', href: '/stories' },
  {
    label: 'Resources',
    href: '/resources',
    children: [{ label: 'Sermons & Media', href: '/media' }],
  },
  { label: 'Give / Get Involved', href: '/giving' },
  { label: 'Contact', href: '/contact' },
  { label: 'FAQ', href: '/faq' },
];

// Only finished pages, used until CHURCH_SITE_READY is true.
const EVENT_NAV: NavItem[] = [
  { label: 'Pray & Work!', href: EVENT_PATH },
  { label: 'Sermons & Media', href: '/media' },
];

// While giving is switched off (GIVING_READY), no menu item links to /giving.
const BASE_NAV: NavItem[] = CHURCH_SITE_READY ? FULL_NAV : EVENT_NAV;
export const NAV: NavItem[] = GIVING_READY
  ? BASE_NAV
  : BASE_NAV.filter(item => item.href !== '/giving');

// Pages that exist as placeholders until their content is built.
export const PLACEHOLDER_ROUTES: { slug: string[]; title: string }[] = [
  { slug: ['about'], title: 'About Our Church' },
  { slug: ['about', 'history'], title: 'Our History' },
  { slug: ['about', 'leadership'], title: 'Pastors & Leadership' },
  { slug: ['about', 'beliefs'], title: 'Beliefs & Values' },
  { slug: ['ministries'], title: 'Ministries' },
  { slug: ['events'], title: 'Events' },
  { slug: ['stories'], title: 'Stories & Testimonies' },
  { slug: ['resources'], title: 'Resources' },
  { slug: ['contact'], title: 'Contact' },
  { slug: ['faq'], title: 'FAQ' },
  { slug: ['privacy'], title: 'Privacy Policy' },
  { slug: ['terms'], title: 'Terms & Conditions' },
];
