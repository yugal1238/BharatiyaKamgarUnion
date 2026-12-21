import type { Leader } from '../types';

export const ORGANIZATION = {
  name: 'Bhartiya Kamgar Union',
  shortName: 'BKU',
  tagline: 'The only union run by workers, for workers, in accordance with the Constitution shaped by the revered Dr. Babasaheb Ambedkar.',
  heroHeading: 'Together We Stand. Together We Grow.',
  contact: {
    email: 'bhartiyakamgarunion97@gmail.com',
    phoneNumbers: ['9892345169', '7303162425', '9082187003'],
    instagram: 'https://www.instagram.com/bhartiyakamgarunion/',
    offices: [
      {
        label: 'Registered Office',
        address: 'Tata Colony, Prabudha Nagar, R. C. Marg, Chembur, Mumbai',
      },
      {
        label: 'Head Office',
        address: 'Patel Building, Near Jogeshwari Phatak (West), Mumbai',
      },
      {
        label: 'Chembur Branch Office',
        address: 'Jai Ambe Garage, Siddarth Colony Road, Chembur Naka, Chembur, Mumbai',
      },
      {
        label: 'Chhatrapati Sambhajinagar Branch Office',
        address: 'Nikaje Complex, Eknath Nagar Road, Phule Nagar, Peer Bazar, Usmanpura, Chhatrapati Sambhajinagar',
      },
    ],
  },
} as const;

// Accurate leadership fallback before API responds (zero invented bios/qualifications/photos)
export const FALLBACK_LEADERSHIP: Leader[] = [
  { id: 1, name: 'Late.Ulhas Yogendra Mhatre', role: 'Founder', initials: 'UM', display_order: 1, photo_url: '/uploads/ulhas-mhatre.png' },
  { id: 2, name: 'Vrushali Ulhas Mhatre', role: 'President', initials: 'VM', display_order: 2, photo_url: '/uploads/vrushali-ulhas-mhatre-v.png' },
  { id: 3, name: 'Ayush Bhimjiyani', role: 'Vice President', initials: 'AB', display_order: 3, photo_url: '/uploads/ayush-bhimjiyani-a.png' },
  { id: 4, name: 'Urmila Ulhas Mhatre', role: 'Treasurer', initials: 'UM', display_order: 4, photo_url: '/uploads/urmila-ulhas-mhatre-u.png' },
  { id: 5, name: 'Yogita Ulhas Mhatre', role: 'General Secretary', initials: 'YM', display_order: 5, photo_url: '/uploads/yogita-ulhas-mhatre-y.png' },
  { id: 6, name: 'Vicky Chavan', role: 'Mumbai District President', initials: 'VC', display_order: 6, photo_url: '/uploads/vicky-chavan-committee.png' },
  { id: 7, name: 'Buddhpriya Dhondiram Pagare', role: 'Dhule District President', initials: 'BP', display_order: 7, photo_url: '/uploads/buddhpriya-pagare.png' },
  { id: 8, name: 'Dr. Jaychand Kasliwal', role: 'Maharashtra Working President', initials: 'JK', display_order: 8, photo_url: '/uploads/jaychand-kasliwal.png' },
];

const MARATHI_LEADERS: Record<number, { name: string; role: string }> = {
  1: { name: 'कै.उल्हास योगेंद्र म्हात्रे साहेब', role: 'संस्थापक' },
  2: { name: 'मा.वृषाली उल्हास म्हात्रे', role: 'अध्यक्षा' },
  3: { name: 'मा.आयुष भीमजियानी', role: 'उपाध्यक्ष' },
  4: { name: 'मा.उर्मिला उल्हास म्हात्रे', role: 'खजिनदार' },
  5: { name: 'कु.योगिता उल्हास म्हात्रे', role: 'सरचिटणीस' },
  6: { name: 'श्री विकी चव्हाण', role: 'मुंबई जिल्हा अध्यक्ष' },
  7: { name: 'श्रीमती बुद्धप्रिया धोंडीराम पगारे', role: 'धुळे जिल्हा अध्यक्षा' },
  8: { name: 'डॉ. जयचंद कासलीवाल', role: 'महाराष्ट्र कार्य अध्यक्ष' },
};

export function getLocalizedLeader(leader: Leader, language: 'en' | 'mr'): Leader {
  if (language === 'en') return leader;
  const translation = MARATHI_LEADERS[leader.id];
  return translation ? { ...leader, ...translation } : leader;
}

export const MEMBERSHIP_CATEGORIES = [
  'Industrial / Factory Worker',
  'Contract / Casual Worker',
  'Transport / Logistics Worker',
  'Construction Worker',
  'Service / Office Employee',
  'Self-Employed / Gig Worker',
  'Other',
] as const;

export const NEWS_CATEGORIES = [
  'Announcements',
  'Updates',
  'Awareness',
  'Notices',
  'Press Releases',
] as const;

export const EVENT_CATEGORIES = [
  'Union Meeting',
  'Awareness Program',
  'Welfare Initiative',
  'Community Activity',
  'Upcoming Event',
] as const;

export const GRIEVANCE_CATEGORIES = [
  'Unpaid or Delayed Wages',
  'Workplace Safety Concern',
  'Working Hours / Overtime Issue',
  'Unfair Termination / Dispute',
  'Harassment or Discrimination',
  'Social Security / Benefits',
  'Other',
] as const;
