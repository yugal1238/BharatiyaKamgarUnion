import { useState, type FormEvent } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  ShieldAlert,
  Newspaper,
  CalendarDays,
  Mail,
  Camera,
  LogOut,
  Menu,
  X,
  ExternalLink,
  KeyRound,
  CheckCircle2,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { BrandLogo } from '../../components/BrandLogo';
import { ApiError, apiRequest } from '../../services/api';

const NAV_ITEMS = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true, roles: ['super_admin', 'admin', 'editor'] },
  { to: '/admin/memberships', label: 'Memberships', icon: Users, roles: ['super_admin', 'admin'] },
  { to: '/admin/grievances', label: 'Grievances', icon: ShieldAlert, roles: ['super_admin', 'admin'] },
  { to: '/admin/news', label: 'News & Updates', icon: Newspaper, roles: ['super_admin', 'admin', 'editor'] },
  { to: '/admin/events', label: 'Activities & Events', icon: CalendarDays, roles: ['super_admin', 'admin', 'editor'] },
  { to: '/admin/photos', label: 'Leadership & Photos', icon: Camera, roles: ['super_admin', 'admin', 'editor'] },
  { to: '/admin/contacts', label: 'Contact Enquiries', icon: Mail, roles: ['super_admin', 'admin'] },
];

export function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [pwModal, setPwModal] = useState(false);
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '' });
  const [pwMsg, setPwMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [pwSaving, setPwSaving] = useState(false);

  const visibleItems = NAV_ITEMS.filter((item) => user && item.roles.includes(user.role));

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  const submitPassword = async (e: FormEvent) => {
    e.preventDefault();
    setPwMsg(null);
    setPwSaving(true);
    try {
      await apiRequest('/auth/change-password', {
        method: 'POST',
        auth: true,
        body: JSON.stringify(pwForm),
      });
      setPwMsg({ type: 'ok', text: 'Password updated successfully.' });
      setPwForm({ currentPassword: '', newPassword: '' });
    } catch (err) {
      setPwMsg({
        type: 'err',
        text: err instanceof ApiError ? err.message : 'Could not update password.',
      });
    } finally {
      setPwSaving(false);
    }
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-navy-950 text-slate-200">
      <div className="h-[3px] tricolour-rule" />
      <div className="p-5 border-b border-white/10">
        <BrandLogo variant="light" />
        <p className="mt-2.5 text-[11px] text-slate-400 uppercase tracking-widest font-semibold">
          Administration Console
        </p>
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {visibleItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-saffron-500 text-white shadow-md'
                    : 'text-slate-300 hover:bg-white/8 hover:text-white'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              {item.label}
            </NavLink>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/10 space-y-2">
        <Link
          to="/"
          target="_blank"
          className="flex items-center justify-center gap-2 w-full px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-medium text-slate-300"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          View Public Website
        </Link>
        <button
          type="button"
          onClick={() => {
            setPwMsg(null);
            setPwModal(true);
          }}
          className="flex items-center justify-center gap-2 w-full px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-medium text-slate-300"
        >
          <KeyRound className="w-3.5 h-3.5" />
          Change Password
        </button>
        <button
          type="button"
          onClick={handleLogout}
          className="flex items-center justify-center gap-2 w-full px-3 py-2 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-xs font-semibold text-rose-300"
        >
          <LogOut className="w-3.5 h-3.5" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-slate-100">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-72 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-72 h-full relative z-10 shadow-2xl">{sidebarContent}</div>
          <div className="flex-1 bg-navy-950/60" onClick={() => setSidebarOpen(false)} />
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => setSidebarOpen((v) => !v)}
            className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
            aria-label="Toggle sidebar"
          >
            {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <div className="hidden sm:block text-sm font-semibold text-navy-900">
            Bhartiya Kamgar Union — Management Portal
          </div>

          <div className="flex items-center gap-3 ml-auto">
            <div className="text-right">
              <p className="text-sm font-bold text-navy-900 leading-tight">{user?.name}</p>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-saffron-600">
                {user?.role.replace('_', ' ')}
              </p>
            </div>
            <div className="w-9 h-9 rounded-full bg-navy-900 text-saffron-400 font-bold text-sm flex items-center justify-center">
              {user?.name?.charAt(0).toUpperCase() || 'A'}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>

      {/* Change Password Modal */}
      {pwModal && (
        <div
          className="fixed inset-0 z-50 bg-navy-950/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setPwModal(false)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-md w-full p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-navy-900">Change Password</h2>
              <button type="button" onClick={() => setPwModal(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>
            {pwMsg && (
              <div
                className={`mb-4 p-3 rounded-xl text-xs font-medium flex items-center gap-2 ${
                  pwMsg.type === 'ok'
                    ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                    : 'bg-rose-50 border border-rose-200 text-rose-800'
                }`}
              >
                {pwMsg.type === 'ok' && <CheckCircle2 className="w-4 h-4" />}
                {pwMsg.text}
              </div>
            )}
            <form onSubmit={submitPassword} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-navy-900 mb-1">Current Password</label>
                <input
                  type="password"
                  required
                  value={pwForm.currentPassword}
                  onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm outline-none focus:border-saffron-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-navy-900 mb-1">New Password (min 8 chars)</label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={pwForm.newPassword}
                  onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm outline-none focus:border-saffron-500"
                />
              </div>
              <button
                type="submit"
                disabled={pwSaving}
                className="w-full bg-navy-900 hover:bg-navy-800 text-white font-semibold py-2.5 rounded-xl text-sm disabled:opacity-60"
              >
                {pwSaving ? 'Updating...' : 'Update Password'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
