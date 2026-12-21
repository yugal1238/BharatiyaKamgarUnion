import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Clock,
  CheckCircle2,
  XCircle,
  Newspaper,
  CalendarDays,
  Mail,
  ShieldAlert,
  Camera,
  Loader2,
  ArrowRight,
} from 'lucide-react';
import { apiRequest } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import type { DashboardOverview } from '../../types';

const STATUS_BADGE: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-800',
  approved: 'bg-emerald-100 text-emerald-800',
  rejected: 'bg-rose-100 text-rose-800',
};

export function AdminOverviewPage() {
  const { user } = useAuth();
  const [data, setData] = useState<DashboardOverview | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<DashboardOverview>('/dashboard/overview', { auth: true })
      .then(setData)
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="py-24 flex justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-navy-900" />
      </div>
    );
  }

  const s = data?.stats;

  const membershipCards = [
    { label: 'Total Applications', value: s?.totalMemberships ?? 0, icon: Users, color: 'bg-navy-900 text-saffron-400' },
    { label: 'Pending Review', value: s?.pendingMemberships ?? 0, icon: Clock, color: 'bg-amber-100 text-amber-700' },
    { label: 'Approved Members', value: s?.approvedMemberships ?? 0, icon: CheckCircle2, color: 'bg-emerald-100 text-emerald-700' },
    { label: 'Rejected Applications', value: s?.rejectedMemberships ?? 0, icon: XCircle, color: 'bg-rose-100 text-rose-700' },
  ];

  const secondaryCards = [
    { label: 'News Articles', value: s?.totalNews ?? 0, sub: `${s?.publishedNews ?? 0} published`, icon: Newspaper, to: '/admin/news' },
    { label: 'Activities & Events', value: s?.totalEvents ?? 0, sub: `${s?.upcomingEvents ?? 0} upcoming`, icon: CalendarDays, to: '/admin/events' },
    { label: 'Contact Enquiries', value: s?.totalContacts ?? 0, sub: `${s?.newContacts ?? 0} new`, icon: Mail, to: '/admin/contacts' },
    { label: 'Grievances', value: s?.totalGrievances ?? 0, sub: `${s?.openGrievances ?? 0} open / in review`, icon: ShieldAlert, to: '/admin/grievances' },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-900">Dashboard Overview</h1>
          <p className="text-sm text-slate-600 mt-1">
            Live database summary for Bhartiya Kamgar Union.
          </p>
        </div>
        <Link
          to="/admin/photos"
          className="inline-flex items-center gap-2 bg-saffron-500 hover:bg-saffron-600 text-white text-sm font-semibold px-4 py-2.5 rounded-xl shadow-sm transition-colors self-start"
        >
          <Camera className="w-4 h-4" />
          Add Leader &amp; Event Photos
        </Link>
      </div>

      {/* Membership Stats */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {membershipCards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {card.label}
                </span>
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${card.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>
              <p className="mt-4 text-3xl font-extrabold text-navy-900">{card.value}</p>
            </div>
          );
        })}
      </div>

      {/* Content & Support Stats */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {secondaryCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              to={card.to}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:border-saffron-400 transition-colors flex items-center gap-4"
            >
              <div className="w-11 h-11 rounded-xl bg-slate-100 text-navy-900 flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xl font-extrabold text-navy-900 leading-none">{card.value}</p>
                <p className="text-sm font-semibold text-slate-700 mt-1">{card.label}</p>
                <p className="text-xs text-slate-500">{card.sub}</p>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Recent Submissions (admin & super_admin only) */}
      {(user?.role === 'admin' || user?.role === 'super_admin') && (
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-navy-900">Recent Membership Applications</h2>
              <Link to="/admin/memberships" className="text-xs font-semibold text-saffron-600 hover:underline inline-flex items-center gap-1">
                Manage <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            {data?.recentMemberships?.length ? (
              <div className="divide-y divide-slate-100">
                {data.recentMemberships.map((m) => (
                  <div key={m.id} className="py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-semibold text-sm text-navy-900 truncate">{m.full_name}</p>
                      <p className="text-xs text-slate-500 truncate">
                        {m.occupation} • {m.company}
                      </p>
                    </div>
                    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase shrink-0 ${STATUS_BADGE[m.status]}`}>
                      {m.status}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-500 py-6 text-center">No membership applications submitted yet.</p>
            )}
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-navy-900">Recent Contact Enquiries</h2>
              <Link to="/admin/contacts" className="text-xs font-semibold text-saffron-600 hover:underline inline-flex items-center gap-1">
                Manage <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            {data?.recentContacts?.length ? (
              <div className="divide-y divide-slate-100">
                {data.recentContacts.map((c) => (
                  <div key={c.id} className="py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-semibold text-sm text-navy-900 truncate">{c.subject}</p>
                      <p className="text-xs text-slate-500 truncate">{c.name}</p>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[11px] font-bold uppercase shrink-0">
                      {c.status.replace('_', ' ')}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-500 py-6 text-center">No contact enquiries received yet.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
