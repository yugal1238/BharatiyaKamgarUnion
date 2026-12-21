import { useCallback, useEffect, useState } from 'react';
import {
  Search,
  Download,
  Eye,
  Trash2,
  X,
  CheckCircle2,
  XCircle,
  Clock,
  Loader2,
} from 'lucide-react';
import { apiRequest, downloadAuthenticatedCsv } from '../../services/api';
import { MEMBERSHIP_CATEGORIES } from '../../config/organization';
import type { MembershipApplication, MembershipStatus, PaginationInfo } from '../../types';
import { Pagination } from '../../components/Pagination';
import { ConfirmModal } from '../../components/ConfirmModal';

const STATUS_BADGE: Record<MembershipStatus, string> = {
  pending: 'bg-amber-100 text-amber-800 border-amber-200',
  approved: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  rejected: 'bg-rose-100 text-rose-800 border-rose-200',
};

export function AdminMembershipsPage() {
  const [rows, setRows] = useState<MembershipApplication[]>([]);
  const [pagination, setPagination] = useState<PaginationInfo>({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [category, setCategory] = useState('');
  const [selected, setSelected] = useState<MembershipApplication | null>(null);
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<MembershipApplication | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const fetchList = useCallback(
    (page = 1) => {
      setLoading(true);
      const params = new URLSearchParams({ page: String(page), limit: '10' });
      if (search.trim()) params.set('search', search.trim());
      if (status) params.set('status', status);
      if (category) params.set('category', category);

      apiRequest<{ data: MembershipApplication[]; pagination: PaginationInfo }>(
        `/memberships?${params.toString()}`,
        { auth: true }
      )
        .then((res) => {
          setRows(res.data);
          setPagination(res.pagination);
        })
        .catch(() => setRows([]))
        .finally(() => setLoading(false));
    },
    [search, status, category]
  );

  useEffect(() => {
    const t = setTimeout(() => fetchList(1), 200);
    return () => clearTimeout(t);
  }, [fetchList]);

  const openDetail = (item: MembershipApplication) => {
    setSelected(item);
    setNotes(item.admin_notes || '');
  };

  const updateStatus = async (newStatus: MembershipStatus) => {
    if (!selected) return;
    setSaving(true);
    try {
      const res = await apiRequest<{ data: MembershipApplication; message: string }>(
        `/memberships/${selected.id}/status`,
        {
          method: 'PATCH',
          auth: true,
          body: JSON.stringify({ status: newStatus, admin_notes: notes }),
        }
      );
      setSelected(res.data);
      showToast(res.message);
      fetchList(pagination.page);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      await apiRequest(`/memberships/${deleteTarget.id}`, { method: 'DELETE', auth: true });
      showToast('Application deleted.');
      setDeleteTarget(null);
      if (selected?.id === deleteTarget.id) setSelected(null);
      fetchList(pagination.page);
    } finally {
      setSaving(false);
    }
  };

  const handleExport = async () => {
    const qs = status ? `?status=${encodeURIComponent(status)}` : '';
    await downloadAuthenticatedCsv(`/memberships/export/csv${qs}`, 'bku-memberships.csv');
    showToast('CSV exported successfully.');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900">Membership Applications</h1>
          <p className="text-sm text-slate-500">Review, approve, reject, search, and export member applications.</p>
        </div>
        <button
          type="button"
          onClick={handleExport}
          className="inline-flex items-center gap-2 bg-navy-900 hover:bg-navy-800 text-white text-sm font-semibold px-4 py-2.5 rounded-xl self-start"
        >
          <Download className="w-4 h-4" />
          Export CSV
        </button>
      </div>

      {toast && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-medium">
          {toast}
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 grid sm:grid-cols-3 gap-3 shadow-sm">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, mobile, company, ref..."
            className="w-full pl-10 pr-3 py-2 rounded-xl border border-slate-300 text-sm outline-none focus:border-saffron-500"
          />
        </div>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white outline-none focus:border-saffron-500"
        >
          <option value="">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white outline-none focus:border-saffron-500"
        >
          <option value="">All Categories</option>
          {MEMBERSHIP_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-16 flex justify-center">
            <Loader2 className="w-7 h-7 animate-spin text-navy-900" />
          </div>
        ) : rows.length === 0 ? (
          <div className="p-12 text-center text-sm text-slate-500">
            No membership applications found matching your criteria.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Ref Code</th>
                  <th className="px-5 py-3.5">Applicant</th>
                  <th className="px-5 py-3.5">Work Details</th>
                  <th className="px-5 py-3.5">Category</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((m) => (
                  <tr key={m.id} className="hover:bg-slate-50/80">
                    <td className="px-5 py-3.5 font-mono text-xs text-slate-600 whitespace-nowrap">
                      {m.reference_code}
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-navy-900">{m.full_name}</p>
                      <p className="text-xs text-slate-500">{m.mobile}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="text-slate-800">{m.occupation}</p>
                      <p className="text-xs text-slate-500">{m.designation || 'Designation not specified'}</p>
                      <p className="text-xs text-slate-500">{m.company}</p>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-600">{m.category}</td>
                    <td className="px-5 py-3.5">
                      <span className={`inline-block px-2.5 py-0.5 rounded-full border text-[11px] font-bold uppercase ${STATUS_BADGE[m.status]}`}>
                        {m.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right whitespace-nowrap space-x-1">
                      <button
                        type="button"
                        onClick={() => openDetail(m)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-navy-900 hover:text-white text-xs font-semibold text-slate-700 transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Review
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(m)}
                        className="inline-flex items-center p-1.5 rounded-lg text-rose-500 hover:bg-rose-50"
                        title="Delete application"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div className="px-5 py-4">
          <Pagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            total={pagination.total}
            onPageChange={fetchList}
          />
        </div>
      </div>

      {/* Review Drawer / Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 bg-navy-950/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6 border-b border-slate-200 flex items-start justify-between gap-4">
              <div>
                <span className="font-mono text-xs text-slate-500">{selected.reference_code}</span>
                <h2 className="text-xl font-extrabold text-navy-900">{selected.full_name}</h2>
              </div>
              <button type="button" onClick={() => setSelected(null)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5 text-sm">
              <div className="grid sm:grid-cols-2 gap-4">
                {[
                  ['Mobile', selected.mobile],
                  ['Email', selected.email],
                  ['Date of Birth', selected.date_of_birth],
                  ['Gender', selected.gender || 'Not specified'],
                  ['Occupation', selected.occupation],
                  ['Designation', selected.designation || 'Not specified'],
                  ['Monthly Salary (INR)', selected.salary == null ? 'Not specified' : Number(selected.salary).toLocaleString('en-IN')],
                  ['Company / Org', selected.company],
                  ['Work Location', selected.work_location],
                  ['Category', selected.category],
                ].map(([label, val]) => (
                  <div key={label} className="bg-slate-50 rounded-xl p-3 border border-slate-200">
                    <span className="block text-[11px] font-semibold uppercase text-slate-500">{label}</span>
                    <span className="block font-medium text-navy-900 mt-0.5 break-words">{val}</span>
                  </div>
                ))}
              </div>

              <div className="bg-slate-50 rounded-xl p-3 border border-slate-200">
                <span className="block text-[11px] font-semibold uppercase text-slate-500">Residential Address</span>
                <span className="block text-navy-900 mt-0.5">{selected.address}</span>
              </div>

              {selected.message && (
                <div className="bg-slate-50 rounded-xl p-3 border border-slate-200">
                  <span className="block text-[11px] font-semibold uppercase text-slate-500">Applicant Message</span>
                  <span className="block text-navy-900 mt-0.5 whitespace-pre-line">{selected.message}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold uppercase text-slate-600 mb-1.5">
                  Admin Review Notes
                </label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Optional internal verification notes..."
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm outline-none focus:border-saffron-500"
                />
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => updateStatus('approved')}
                  className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-4 py-2.5 rounded-xl text-sm disabled:opacity-60"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Approve
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => updateStatus('pending')}
                  className="inline-flex items-center gap-1.5 bg-amber-500 hover:bg-amber-600 text-white font-semibold px-4 py-2.5 rounded-xl text-sm disabled:opacity-60"
                >
                  <Clock className="w-4 h-4" />
                  Mark Pending
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => updateStatus('rejected')}
                  className="inline-flex items-center gap-1.5 bg-rose-600 hover:bg-rose-700 text-white font-semibold px-4 py-2.5 rounded-xl text-sm disabled:opacity-60"
                >
                  <XCircle className="w-4 h-4" />
                  Reject
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Membership Application"
        description={`Are you sure you want to permanently delete ${deleteTarget?.full_name}'s application (${deleteTarget?.reference_code})?`}
        confirmLabel="Delete"
        loading={saving}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
