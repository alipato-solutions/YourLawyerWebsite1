// Central site content — edit firm details and section copy here.
import heroLawyer from '../assets/images/hero-lawyer.jpg';
import offerMeeting from '../assets/images/offer-meeting.jpg';
import austin from '../assets/images/lawyer-austin.jpg';
import christina from '../assets/images/lawyer-christina.jpg';
import joachim from '../assets/images/lawyer-joachim.jpg';
import victor from '../assets/images/lawyer-victor.jpg';
import sarah from '../assets/images/testimonial-sarah.jpg';
import blogSmallBusiness from '../assets/images/blog-small-business.jpg';
import blogEmployment from '../assets/images/blog-employment.jpg';
import blogProperty from '../assets/images/blog-property.jpg';
import blogDivorce from '../assets/images/blog-divorce.jpg';
import blogContract from '../assets/images/blog-contract.jpg';
import blogIp from '../assets/images/blog-ip.jpg';
import faqImage from '../assets/images/faq.jpg';

export const site = {
  name: 'yourlawyer',
  description:
    'We stand by your side, providing expert legal guidance and unwavering support to protect your rights and ensure justice is served',
  url: 'https://example.com',
  phones: ['+021 000309', '+021 000309'],
  emails: ['yourlawyer@gmail.com', 'support@gmail.com'],
  address: ['Jl. Medan Merdeka Selatan', 'No.8-9 Jakarta, DKI Jakarta'],
  openHours: 'Monday - Friday : 9:00 AM - 4:00 PM',
  social: [
    { label: 'Facebook', icon: 'ri:facebook-fill', href: '#' },
    { label: 'X', icon: 'ri:twitter-x-line', href: '#' },
    { label: 'Instagram', icon: 'ri:instagram-line', href: '#' },
    { label: 'LinkedIn', icon: 'ri:linkedin-fill', href: '#' },
  ],
};

// Each section of the home page is a file folder. `tab` is the index-tab label.
export const folders = {
  hero: { id: 'top', num: '00', tab: 'Case File', color: 'manila' },
  services: { id: 'services', num: '01', tab: 'Practice Areas', color: 'kraft' },
  lawyers: { id: 'counsel', num: '02', tab: 'Counsel', color: 'manila' },
  testimonials: { id: 'statements', num: '03', tab: 'Statements', color: 'slate' },
  blog: { id: 'notes', num: '04', tab: 'Case Notes', color: 'manila' },
  faq: { id: 'inquiries', num: '05', tab: 'Inquiries', color: 'kraft' },
  contact: { id: 'contact', num: '06', tab: 'Contact', color: 'navy' },
} as const;

export const nav = [
  { label: 'Practice', num: '01', href: '/#services' },
  { label: 'Counsel', num: '02', href: '/#counsel' },
  { label: 'Statements', num: '03', href: '/#statements' },
  { label: 'Notes', num: '04', href: '/#notes' },
  { label: 'Inquiries', num: '05', href: '/#inquiries' },
];

export const caseFile = {
  number: 'No. 2026-001',
  filed: '07 DEC 2026',
  client: 'You',
  status: 'Open',
};

export const hero = {
  titlePre: 'Your Partner on the',
  titleMark: 'Path to Justice.',
  text: site.description,
  cta: { label: 'Schedule a Consultation', href: '#contact' },
  secondary: { label: 'Review practice areas', href: '#services' },
  image: heroLawyer,
  imageCaption: 'Lead counsel',
  imageAlt: 'Portrait of a lawyer in a dark suit',
};

export const offer = {
  label: 'What We Offer',
  heading:
    'We provide tailored legal solutions to meet your unique needs, ensuring your rights are protected and justice is served.',
  image: offerMeeting,
  imageAlt: 'Lawyer meeting with clients around a table',
  cta: { label: 'See more', href: '#services' },
};

// Short codes printed on each case card.
export const serviceCodes = ['LIT', 'CORP', 'FAM', 'EMP', 'IP', 'RE', 'HR', 'TAX'];

export const services = [
  {
    title: 'Litigation and Dispute Resolution',
    icon: 'mdi:gavel',
    items: ['Legal representation in court.', 'Civil, criminal, and commercial litigation.', 'Mediation and arbitration services.'],
  },
  {
    title: 'Corporate and Business Law',
    icon: 'mdi:handshake',
    items: ['Drafting and reviewing contracts.', 'Corporate compliance and governance.', 'Mergers, acquisitions, and business restructuring.'],
  },
  {
    title: 'Family Law',
    icon: 'mdi:human-male-female-child',
    items: ['Divorce and child custody.', 'Prenuptial agreements.', 'Estate planning and inheritance matters.'],
  },
  {
    title: 'Employment and Labor Law',
    icon: 'mdi:account-group',
    items: ['Workplace disputes and wrongful termination.', 'Employment contracts and policies.', 'Labor union negotiations.'],
  },
  {
    title: 'Intellectual Property Law',
    icon: 'mdi:home',
    items: ['Trademark and copyright registration.', 'IP infringement cases.', 'Licensing and patent agreements.'],
  },
  {
    title: 'Real Estate and Property Law',
    icon: 'mdi:domain',
    items: ['Property transactions and contracts.', 'Land disputes and zoning issues.', 'Lease agreements and tenant rights.'],
  },
  {
    title: 'Human Rights and Advocacy',
    icon: 'mdi:scale-balance',
    items: ['Legal aid for marginalized communities.', 'Protection of fundamental rights.', 'Representation in public interest litigation.'],
  },
  {
    title: 'Taxation and Financial Law',
    icon: 'mdi:domain',
    items: ['Tax compliance and disputes.', 'Financial regulations and audits.', 'Tax planning for individuals and businesses.'],
  },
];

export const lawyersIntro = {
  heading: 'Our Lawyers',
  text: 'Meet our team of dedicated legal professionals, committed to providing expert advice and tailored solutions to meet your legal needs.',
};

export const lawyers = [
  { name: 'Austin Distel', role: 'Family Lawyer', image: austin },
  { name: 'Christina Wocin', role: 'Intellectual Property Law', image: christina },
  { name: 'Joachim Thiele', role: 'Human Rights and Advocacy', image: joachim },
  { name: 'Victor Quiroga', role: 'Real Estate and Property Law', image: victor },
];

export const testimonialsIntro = {
  label: 'Client Testimonials',
  heading: 'Hear from our clients about their experiences.',
};

// Add more entries to enable the carousel arrows.
export const testimonials = [
  {
    quote:
      'The team provided exceptional legal guidance for our business restructuring. Their professionalism and attention to detail gave us the confidence to move forward seamlessly. Truly a partner we can rely on!',
    name: 'Sarah',
    role: 'Manager Director',
    image: sarah,
  },
];

export const blogIntro = {
  label: 'Latest Blog',
  heading: 'Stay informed with our expert insights, legal updates, and practical tips to navigate the complexities of the law.',
  cta: { label: 'See more', href: '#blog' },
};

export const posts = [
  { title: '5 Legal Tips Every Small Business Owner Should Know', date: '28 Dec 2024', category: 'Business Case', image: blogSmallBusiness, href: '#' },
  { title: 'Understanding Your Rights: A Guide to Employment Law', date: '10 Dec 2024', category: 'Employment Case', image: blogEmployment, href: '#' },
  { title: 'What to Do If You’re Facing a Property Dispute', date: '20 Nov 2024', category: 'Property Case', image: blogProperty, href: '#' },
  { title: 'Navigating Divorce: Legal Advice for a Smooth Process', date: '11 Nov 2024', category: 'Business Case', image: blogDivorce, href: '#' },
  { title: 'Top 3 Mistakes to Avoid in Contract Agreements', date: '23 Oct 2024', category: 'Contract Case', image: blogContract, href: '#' },
  { title: 'Recent Changes in Intellectual Property Law: What You Need to Know', date: '10 Oct 2024', category: 'Property Case', image: blogIp, href: '#' },
];

export const faqIntro = {
  heading: 'FAQs',
  text: 'We’ve compiled responses to the questions we hear most often to help you better understand our approach and offerings.',
  image: faqImage,
  imageAlt: 'Two clients looking at a laptop together',
};

// Only the first answer comes from the design; the rest are placeholder copy.
export const faqs = [
  {
    q: 'What types of legal services do you provide?',
    a: 'We offer services in various legal areas, including family law, business law, property law, intellectual property, and litigation.',
  },
  {
    q: 'How can I schedule a consultation with your legal team?',
    a: 'Call us, email us, or use the Schedule a Consultation button and we will arrange a time that works for you.',
  },
  {
    q: 'Do you offer free initial consultations?',
    a: 'Placeholder answer — describe your initial consultation policy here.',
  },
  {
    q: 'What are your typical fees for legal services?',
    a: 'Placeholder answer — describe your fee structure here.',
  },
  {
    q: 'Do you handle cases outside the city or internationally?',
    a: 'Placeholder answer — describe your service area here.',
  },
];

export const footerServices = [
  'Litigation and Dispute Resolution',
  'Real Estate and Property Law',
  'Human Rights and Advocacy',
  'Taxation and Financial Law',
  'Immigration Law',
];
