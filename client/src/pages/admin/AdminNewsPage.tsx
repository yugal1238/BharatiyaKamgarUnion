import { useEffect, useState, type FormEvent } from 'react';
import { Plus, Pencil, Trash2, X, Upload, Loader2, Megaphone } from 'lucide-react';
import { apiRequest, uploadImage, ApiError } from '../../services/api';
import { NEWS_CATEGORIES } from '../../config/organization';
import type { NewsArticle } from '../../types';
import { ConfirmModal } from '../../components/ConfirmModal';

const emptyForm = {
  title: '',
  category: 'Announcements' as NewsArticle['category'],
  excerpt: '',
  content: '',
  cover_image: '' as string,
  published: true,
  is_pinned: false,
};

export function AdminNewsPage() {
  const [items, setItems] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<NewsArticle | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<NewsArticle | null>(null);

  const load = () => {
    setLoading(true);
    apiRequest<{ data: NewsArticle[] }>('/news/admin/all', { auth: true })
      .then((res) => setItems(res.data || []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setError(null);
    setModalOpen(true);
  };

  const openEdit = (item: NewsArticle) => {
    setEditing(item);
    setForm({
      title: item.title,
      category: item.category,
      excerpt: item.excerpt,
      content: item.content,
      cover_image: item.cover_image || '',
      published: item.published,
      is_pinned: item.is_pinned,
    });
    setError(null);
    setModalOpen(true);
  };

  const handleCoverUpload = async (file?: File) => {
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const res = await uploadImage(file);
      setForm((prev) => ({ ...prev, cover_image: res.url }));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Image upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const payload = {
        ...form,
        cover_image: form.cover_image.trim() || null,
      };
      if (editing) {
        await apiRequest(`/news/${editing.id}`, {
          method: 'PUT',
          auth: true,
          body: JSON.stringify(payload),
        });
      } else {
        await apiRequest('/news', {
          method: 'POST',
          auth: true,
          body: JSON.stringify(payload),
        });
      }
      setModalOpen(false);
      load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to save article.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      await apiRequest(`/news/${deleteTarget.id}`, { method: 'DELETE', auth: true });
      setDeleteTarget(null);
      load();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900">News &amp; Announcements</h1>
          <p className="text-sm text-slate-500">Publish, edit, pin, draft, or delete union updates and notices.</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 bg-saffron-500 hover:bg-saffron-600 text-white font-semibold text-sm px-4 py-2.5 rounded-xl self-start shadow-sm"
        >
          <Plus className="w-4 h-4" />
          Publish News
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-16 flex justify-center">
            <Loader2 className="w-7 h-7 animate-spin text-navy-900" />
          </div>
        ) : items.length === 0 ? (
          <div className="p-12 text-center text-sm text-slate-500">No announcements published yet.</div>
        ) : (
          <div className="divide-y divide-slate-100">
            {items.map((item) => (
              <div key={item.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="px-2 py-0.5 rounded-full bg-navy-900/8 text-navy-900 text-[11px] font-bold">
                      {item.category}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                        item.published ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {item.published ? 'Published' : 'Draft'}
                    </span>
                    {item.is_pinned && (
                      <span className="px-2 py-0.5 rounded-full bg-saffron-100 text-saffron-700 text-[11px] font-bold inline-flex items-center gap-1">
                        <Megaphone className="w-3 h-3" /> Pinned
                      </span>
                    )}
                  </div>
                  <h2 className="font-bold text-navy-900 truncate">{item.title}</h2>
                  <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">{item.excerpt}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-navy-900 hover:text-white text-xs font-semibold text-slate-700"
                  >
                    <Pencil className="w-3.5 h-3.5" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(item)}
                    className="inline-flex items-center p-1.5 rounded-lg text-rose-500 hover:bg-rose-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create/Edit Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-navy-950/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-xl font-bold text-navy-900">
                {editing ? 'Edit Announcement' : 'Publish New Announcement'}
              </h2>
              <button type="button" onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            {error && (
              <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-navy-900 mb-1">Title *</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm outline-none focus:border-saffron-500"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-navy-900 mb-1">Category *</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value as NewsArticle['category'] })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                  >
                    {NEWS_CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-navy-900 mb-1">Cover Photo (Optional)</label>
                  <div className="flex items-center gap-2">
                    <label className="flex-1 inline-flex items-center justify-center gap-2 px-3 py-2 rounded-xl border border-dashed border-slate-300 hover:border-saffron-500 text-xs font-semibold text-slate-700 cursor-pointer bg-slate-50">
                      <Upload className="w-3.5 h-3.5" />
                      {uploading ? 'Uploading...' : form.cover_image ? 'Replace Photo' : 'Upload Photo'}
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="hidden"
                        onChange={(e) => handleCoverUpload(e.target.files?.[0])}
                      />
                    </label>
                    {form.cover_image && (
                      <button
                        type="button"
                        onClick={() => setForm({ ...form, cover_image: '' })}
                        className="text-xs text-rose-600 font-semibold px-2"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {form.cover_image && (
                <img src={form.cover_image} alt="Preview" className="h-32 w-full object-cover rounded-xl border border-slate-200" />
              )}

              <div>
                <label className="block text-xs font-semibold text-navy-900 mb-1">Short Summary / Excerpt *</label>
                <textarea
                  rows={2}
                  required
                  value={form.excerpt}
                  onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm outline-none focus:border-saffron-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-navy-900 mb-1">Full Content *</label>
                <textarea
                  rows={6}
                  required
                  value={form.content}
                  onChange={(e) => setForm({ ...form, content: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm outline-none focus:border-saffron-500"
                />
              </div>

              <div className="flex flex-wrap gap-6 text-sm">
                <label className="inline-flex items-center gap-2 font-medium text-navy-900">
                  <input
                    type="checkbox"
                    checked={form.published}
                    onChange={(e) => setForm({ ...form, published: e.target.checked })}
                    className="rounded border-slate-300 accent-saffron-500"
                  />
                  Published (visible publicly)
                </label>
                <label className="inline-flex items-center gap-2 font-medium text-navy-900">
                  <input
                    type="checkbox"
                    checked={form.is_pinned}
                    onChange={(e) => setForm({ ...form, is_pinned: e.target.checked })}
                    className="rounded border-slate-300 accent-saffron-500"
                  />
                  Pin to top
                </label>
              </div>

              <div className="pt-3 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-sm font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving || uploading}
                  className="px-5 py-2 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-sm font-semibold disabled:opacity-60"
                >
                  {saving ? 'Saving...' : editing ? 'Save Changes' : 'Publish Article'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Announcement"
        description={`Are you sure you want to delete "${deleteTarget?.title}"?`}
        confirmLabel="Delete"
        loading={saving}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
