import { useCallback, useEffect, useState } from 'react';
import { Eye, Trash2, X, Loader2 } from 'lucide-react';
import { apiRequest } from '../../services/api';
import type { Grievance, GrievanceStatus } from '../../types';
import { ConfirmModal } from '../../components/ConfirmModal';

const BADGE: Record<GrievanceStatus, string> = {
  open: 'bg-rose-100 text-rose-800',
  in_review: 'bg-amber-100 text-amber-800',
  resolved: 'bg-emerald-100 text-emerald-800',
  closed: 'bg-slate-200 text-slate-700',
};

export function AdminGrievancesPage() {
  const [rows, setRows] = useState<Grievance[]>([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Grievance | null>(null);
  const [editStatus, setEditStatus] = useState<GrievanceStatus>('open');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Grievance | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    const qs = statusFilter ? `?status=${encodeURIComponent(statusFilter)}` : '';
    apiRequest<{ data: Grievance[] }>(`/grievances${qs}`, { auth: true })
      .then((res) => setRows(res.data || []))
      .catch(() => setRows([]))
      .finally(() => setLoading(false));
  }, [statusFilter]);

  useEffect(() => {
    load();
  }, [load]);

  const openItem = (g: Grievance) => {
    setSelected(g);
    setEditStatus(g.status);
    setNotes(g.admin_notes || '');
  };

  const saveUpdate = async () => {
    if (!selected) return;
    setSaving(true);
    try {
      const res = await apiRequest<{ data: Grievance }>(`/grievances/${selected.id}`, {
        method: 'PATCH',
        auth: true,
        body: JSON.stringify({ status: editStatus, admin_notes: notes }),
      });
      setSelected(res.data);
      load();
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      await apiRequest(`/grievances/${deleteTarget.id}`, { method: 'DELETE', auth: true });
      setDeleteTarget(null);
      if (selected?.id === deleteTarget.id) setSelected(null);
      load();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900">Confidential Grievances</h1>
          <p className="text-sm text-slate-500">Review worker grievances submitted through the portal.</p>
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white outline-none focus:border-saffron-500"
        >
          <option value="">All Statuses</option>
          <option value="open">Open</option>
          <option value="in_review">In Review</option>
          <option value="resolved">Resolved</option>
          <option value="closed">Closed</option>
        </select>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-16 flex justify-center">
            <Loader2 className="w-7 h-7 animate-spin text-navy-900" />
          </div>
        ) : rows.length === 0 ? (
          <div className="p-12 text-center text-sm text-slate-500">No grievances recorded.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Ref Code</th>
                  <th className="px-5 py-3.5">Worker</th>
                  <th className="px-5 py-3.5">Category</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((g) => (
                  <tr key={g.id} className="hover:bg-slate-50">
                    <td className="px-5 py-3.5 font-mono text-xs text-slate-600">{g.reference_code}</td>
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-navy-900">{g.full_name}</p>
                      <p className="text-xs text-slate-500">{g.mobile}</p>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-700">{g.category}</td>
                    <td className="px-5 py-3.5">
                      <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase ${BADGE[g.status]}`}>
                        {g.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right space-x-1 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => openItem(g)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-navy-900 hover:text-white text-xs font-semibold"
                      >
                        <Eye className="w-3.5 h-3.5" /> View
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(g)}
                        className="inline-flex items-center p-1.5 rounded-lg text-rose-500 hover:bg-rose-50"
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
              <div>
                <span className="font-mono text-xs text-slate-500">{selected.reference_code}</span>
                <h2 className="text-xl font-bold text-navy-900">{selected.category}</h2>
              </div>
              <button type="button" onClick={() => setSelected(null)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="text-sm space-y-1 text-slate-700">
              <p><strong>Name:</strong> {selected.full_name}</p>
              <p><strong>Mobile:</strong> {selected.mobile}</p>
              {selected.email && <p><strong>Email:</strong> {selected.email}</p>}
              {selected.company && <p><strong>Company:</strong> {selected.company}</p>}
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-sm text-slate-800 whitespace-pre-line">
              {selected.description}
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-navy-900 mb-1">Status</label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value as GrievanceStatus)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                >
                  <option value="open">Open</option>
                  <option value="in_review">In Review</option>
                  <option value="resolved">Resolved</option>
                  <option value="closed">Closed</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">Committee Notes</label>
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
        title="Delete Grievance"
        description={`Permanently delete grievance ${deleteTarget?.reference_code}?`}
        confirmLabel="Delete"
        loading={saving}
        onConfirm={remove}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
