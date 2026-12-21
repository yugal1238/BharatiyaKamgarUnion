export type AdminRole = 'super_admin' | 'admin' | 'editor';

export interface AdminUser {
  id: number;
  name: string;
  email: string;
  role: AdminRole;
}

export interface Leader {
  id: number;
  name: string;
  role: string;
  initials: string;
  display_order: number;
  photo_url: string | null;
  updated_at?: string;
}

export type MembershipStatus = 'pending' | 'approved' | 'rejected';

export interface MembershipApplication {
  id: number;
  reference_code: string;
  full_name: string;
  mobile: string;
  email: string;
  date_of_birth: string;
  gender: string | null;
  address: string;
  occupation: string;
  designation: string | null;
  salary: number | null;
  company: string;
  work_location: string;
  category: string;
  message: string | null;
  status: MembershipStatus;
  admin_notes: string | null;
  reviewed_by: number | null;
  reviewed_at: string | null;
  created_at: string;
  updated_at: string;
}

export type GrievanceStatus = 'open' | 'in_review' | 'resolved' | 'closed';

export interface Grievance {
  id: number;
  reference_code: string;
  full_name: string;
  mobile: string;
  email: string | null;
  company: string | null;
  category: string;
  description: string;
  status: GrievanceStatus;
  admin_notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface NewsArticle {
  id: number;
  title: string;
  slug: string;
  category: 'Announcements' | 'Updates' | 'Awareness' | 'Notices' | 'Press Releases';
  excerpt: string;
  content: string;
  cover_image: string | null;
  published: boolean;
  is_pinned: boolean;
  published_at: string;
  created_at: string;
  updated_at: string;
}

export interface UnionEvent {
  id: number;
  title: string;
  category:
    | 'Union Meeting'
    | 'Awareness Program'
    | 'Welfare Initiative'
    | 'Community Activity'
    | 'Upcoming Event';
  description: string;
  event_date: string | null;
  schedule_label: string | null;
  location: string | null;
  status: 'upcoming' | 'ongoing' | 'completed';
  cover_image: string | null;
  gallery_images: string[];
  created_at: string;
  updated_at: string;
}

export interface ContactEnquiry {
  id: number;
  name: string;
  mobile: string;
  email: string;
  subject: string;
  message: string;
  status: 'new' | 'in_progress' | 'resolved';
  admin_notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface PaginationInfo {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface DashboardOverview {
  stats: {
    totalMemberships: number;
    pendingMemberships: number;
    approvedMemberships: number;
    rejectedMemberships: number;
    totalNews: number;
    publishedNews: number;
    totalEvents: number;
    upcomingEvents: number;
    totalContacts: number;
    newContacts: number;
    totalGrievances: number;
    openGrievances: number;
  };
  recentMemberships: Array<{
    id: number;
    reference_code: string;
    full_name: string;
    occupation: string;
    company: string;
    category: string;
    status: MembershipStatus;
    created_at: string;
  }>;
  recentContacts: Array<{
    id: number;
    name: string;
    subject: string;
    status: string;
    created_at: string;
  }>;
}

export interface UploadedImageFile {
  filename: string;
  url: string;
  size: number;
  uploadedAt: string;
}
