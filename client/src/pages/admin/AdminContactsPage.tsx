import { useCallback, useEffect, useState } from 'react';
import { Search, Download, Eye, Trash2, X, Loader2 } from 'lucide-react';
import { apiRequest, downloadAuthenticatedCsv } from '../../services/api';
import type { ContactEnquiry, PaginationInfo } from '../../types';
import { Pagination } from '../../components/Pagination';
import { ConfirmModal } from '../../components/ConfirmModal';

const BADGE: Record<ContactEnquiry['status'], string> = {
  new: 'bg-saffron-100 text-saffron-800',
  in_progress: 'bg-blue-100 text-blue-800',
  resolved: 'bg-emerald-100 text-emerald-800',
};

export function AdminContactsPage() {
  const [rows, setRows] = useState<ContactEnquiry[]>([]);
  const [pagination, setPagination] = useState<PaginationInfo>({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [selected, setSelected] = useState<ContactEnquiry | null>(null);
  const [editStatus, setEditStatus] = useState<ContactEnquiry['status']>('new');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ContactEnquiry | null>(null);

  const load = useCallback(
    (page = 1) => {
      setLoading(true);
      const params = new URLSearchParams({ page: String(page), limit: '10' });
      if (search.trim()) params.set('search', search.trim());
      if (status) params.set('status', status);

      apiRequest<{ data: ContactEnquiry[]; pagination: PaginationInfo }>(
        `/contacts?${params.toString()}`,
        { auth: true }
      )
        .then((res) => {
          setRows(res.data);
          setPagination(res.pagination);
        })
        .catch(() => setRows([]))
        .finally(() => setLoading(false));
    },
    [search, status]
  );

  useEffect(() => {
    const t = setTimeout(() => load(1), 200);
    return () => clearTimeout(t);
  }, [load]);

  const openDetail = (c: ContactEnquiry) => {
    setSelected(c);
    setEditStatus(c.status);
    setNotes(c.admin_notes || '');
  };

  const saveUpdate = async () => {
    if (!selected) return;
    setSaving(true);
    try {
      const res = await apiRequest<{ data: ContactEnquiry }>(`/contacts/${selected.id}`, {
        method: 'PATCH',
        auth: true,
        body: JSON.stringify({ status: editStatus, admin_notes: notes }),
      });
      setSelected(res.data);
      load(pagination.page);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      await apiRequest(`/contacts/${deleteTarget.id}`, { method: 'DELETE', auth: true });
      setDeleteTarget(null);
      if (selected?.id === deleteTarget.id) setSelected(null);
      load(pagination.page);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900">Contact Enquiries</h1>
          <p className="text-sm text-slate-500">Manage messages received from the Contact Us page.</p>
        </div>
        <button
          type="button"
          onClick={() => downloadAuthenticatedCsv('/contacts/export/csv', 'bku-contact-enquiries.csv')}
          className="inline-flex items-center gap-2 bg-navy-900 hover:bg-navy-800 text-white text-sm font-semibold px-4 py-2.5 rounded-xl self-start"
        >
          <Download className="w-4 h-4" />
          Export CSV
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-4 grid sm:grid-cols-2 gap-3 shadow-sm">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, mobile, subject..."
            className="w-full pl-10 pr-3 py-2 rounded-xl border border-slate-300 text-sm outline-none focus:border-saffron-500"
          />
        </div>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
        >
          <option value="">All Statuses</option>
          <option value="new">New</option>
          <option value="in_progress">In Progress</option>
          <option value="resolved">Resolved</option>
        </select>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-16 flex justify-center">
            <Loader2 className="w-7 h-7 animate-spin text-navy-900" />
          </div>
        ) : rows.length === 0 ? (
          <div className="p-12 text-center text-sm text-slate-500">No contact enquiries found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Sender</th>
                  <th className="px-5 py-3.5">Subject</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-navy-900">{c.name}</p>
                      <p className="text-xs text-slate-500">{c.mobile} • {c.email}</p>
                    </td>
                    <td className="px-5 py-3.5 text-slate-700">{c.subject}</td>
                    <td className="px-5 py-3.5">
                      <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase ${BADGE[c.status]}`}>
                        {c.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right space-x-1 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => openDetail(c)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-navy-900 hover:text-white text-xs font-semibold"
                      >
                        <Eye className="w-3.5 h-3.5" /> View
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(c)}
                        className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 inline-flex items-center"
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
            onPageChange={load}
          />
        </div>
      </div>

      {selected && (
        <div
          className="fixed inset-0 z-50 bg-navy-950/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl max-w-xl w-full p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <h2 className="text-xl font-bold text-navy-900">{selected.subject}</h2>
              <button type="button" onClick={() => setSelected(null)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="text-sm text-slate-600 space-y-1">
              <p><strong>From:</strong> {selected.name}</p>
              <p><strong>Mobile:</strong> {selected.mobile}</p>
              <p><strong>Email:</strong> {selected.email}</p>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-sm text-slate-800 whitespace-pre-line">
              {selected.message}
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-navy-900 mb-1">Status</label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value as ContactEnquiry['status'])}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                >
                  <option value="new">New</option>
                  <option value="in_progress">In Progress</option>
                  <option value="resolved">Resolved</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">Internal Notes</label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <button
              type="button"
              disabled={saving}
              onClick={saveUpdate}
              className="bg-navy-900 hover:bg-navy-800 text-white font-semibold px-5 py-2.5 rounded-xl text-sm disabled:opacity-60"
            >
              {saving ? 'Saving...' : 'Save Status & Notes'}
            </button>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Enquiry"
        description={`Delete contact enquiry from ${deleteTarget?.name}?`}
        confirmLabel="Delete"
        loading={saving}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
