import { useEffect, useState, type FormEvent } from 'react';
import { Plus, Pencil, Trash2, X, Upload, Loader2, Images } from 'lucide-react';
import { apiRequest, uploadImage, ApiError } from '../../services/api';
import { EVENT_CATEGORIES } from '../../config/organization';
import type { UnionEvent } from '../../types';
import { ConfirmModal } from '../../components/ConfirmModal';
import { MediaSlot } from '../../components/PhotoPlaceholder';

const emptyForm = {
  title: '',
  category: 'Union Meeting' as UnionEvent['category'],
  description: '',
  event_date: '',
  schedule_label: '',
  location: '',
  status: 'upcoming' as UnionEvent['status'],
  cover_image: '',
  gallery_images: [] as string[],
};

export function AdminEventsPage() {
  const [events, setEvents] = useState<UnionEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<UnionEvent | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<UnionEvent | null>(null);

  const load = () => {
    setLoading(true);
    apiRequest<{ data: UnionEvent[] }>('/events')
      .then((res) => setEvents(res.data || []))
      .catch(() => setEvents([]))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setError(null);
    setModalOpen(true);
  };

  const openEdit = (ev: UnionEvent) => {
    setEditing(ev);
    setForm({
      title: ev.title,
      category: ev.category,
      description: ev.description,
      event_date: ev.event_date || '',
      schedule_label: ev.schedule_label || '',
      location: ev.location || '',
      status: ev.status,
      cover_image: ev.cover_image || '',
      gallery_images: ev.gallery_images || [],
    });
    setError(null);
    setModalOpen(true);
  };

  const handleUploadCover = async (file?: File) => {
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const res = await uploadImage(file);
      setForm((prev) => ({ ...prev, cover_image: res.url }));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Cover upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleUploadGallery = async (files: FileList | null) => {
    if (!files || !files.length) return;
    setUploading(true);
    setError(null);
    try {
      const urls: string[] = [];
      for (const file of Array.from(files)) {
        const res = await uploadImage(file);
        urls.push(res.url);
      }
      setForm((prev) => ({ ...prev, gallery_images: [...prev.gallery_images, ...urls] }));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Gallery upload failed.');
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
        event_date: form.event_date.trim() || null,
        schedule_label: form.schedule_label.trim() || null,
        location: form.location.trim() || null,
        cover_image: form.cover_image.trim() || null,
      };
      if (editing) {
        await apiRequest(`/events/${editing.id}`, {
          method: 'PUT',
          auth: true,
          body: JSON.stringify(payload),
        });
      } else {
        await apiRequest('/events', {
          method: 'POST',
          auth: true,
          body: JSON.stringify(payload),
        });
      }
      setModalOpen(false);
      load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to save event.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      await apiRequest(`/events/${deleteTarget.id}`, { method: 'DELETE', auth: true });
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
          <h1 className="text-2xl font-extrabold text-navy-900">Activities &amp; Events</h1>
          <p className="text-sm text-slate-500">Add, edit, delete events and upload cover or gallery photos afterwards.</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 bg-saffron-500 hover:bg-saffron-600 text-white font-semibold text-sm px-4 py-2.5 rounded-xl self-start shadow-sm"
        >
          <Plus className="w-4 h-4" />
          Add Event
        </button>
      </div>

      {loading ? (
        <div className="py-16 flex justify-center">
          <Loader2 className="w-7 h-7 animate-spin text-navy-900" />
        </div>
      ) : events.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-sm text-slate-500">
          No events added yet.
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {events.map((ev) => (
            <div key={ev.id} className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm flex flex-col">
              <MediaSlot src={ev.cover_image} alt={ev.title} label="Upload cover photo via Edit" aspectClass="h-36" />
              <div className="p-5 flex-1 flex flex-col">
                <div className="flex items-center justify-between text-[11px] font-bold uppercase mb-1.5">
                  <span className="text-saffron-600">{ev.category}</span>
                  <span className="text-slate-500">{ev.status}</span>
                </div>
                <h2 className="font-bold text-navy-900">{ev.title}</h2>
                <p className="text-xs text-slate-500 mt-1 line-clamp-2 flex-1">{ev.description}</p>
                <p className="mt-3 text-xs text-slate-500 inline-flex items-center gap-1.5">
                  <Images className="w-3.5 h-3.5 text-saffron-500" />
                  {ev.gallery_images.length} gallery photo{ev.gallery_images.length === 1 ? '' : 's'}
                </p>
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => openEdit(ev)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-navy-900 hover:text-white text-xs font-semibold text-slate-700"
                  >
                    <Pencil className="w-3.5 h-3.5" /> Edit / Add Photos
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(ev)}
                    className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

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
              <h2 className="text-xl font-bold text-navy-900">{editing ? 'Edit Event' : 'Add New Event'}</h2>
              <button type="button" onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            {error && (
              <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs">{error}</div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-navy-900 mb-1">Event Title *</label>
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
                    onChange={(e) => setForm({ ...form, category: e.target.value as UnionEvent['category'] })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                  >
                    {EVENT_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-navy-900 mb-1">Status *</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value as UnionEvent['status'] })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                  >
                    <option value="upcoming">Upcoming</option>
                    <option value="ongoing">Ongoing</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-navy-900 mb-1">Date (Optional)</label>
                  <input
                    type="date"
                    value={form.event_date}
                    onChange={(e) => setForm({ ...form, event_date: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-navy-900 mb-1">Schedule Label</label>
                  <input
                    type="text"
                    value={form.schedule_label}
                    onChange={(e) => setForm({ ...form, schedule_label: e.target.value })}
                    placeholder="e.g. Date To Be Announced"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-navy-900 mb-1">Location</label>
                  <input
                    type="text"
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    placeholder="Venue / City"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-navy-900 mb-1">Description *</label>
                <textarea
                  rows={4}
                  required
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>

              {/* Cover Photo */}
              <div className="border-t border-slate-200 pt-4 space-y-2">
                <label className="block text-xs font-semibold text-navy-900">Cover Photograph</label>
                <div className="flex items-center gap-3">
                  <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-dashed border-slate-300 hover:border-saffron-500 text-xs font-semibold text-slate-700 cursor-pointer bg-slate-50">
                    <Upload className="w-3.5 h-3.5" />
                    {uploading ? 'Uploading...' : 'Upload Cover Photo'}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(e) => handleUploadCover(e.target.files?.[0])}
                    />
                  </label>
                  {form.cover_image && (
                    <button
                      type="button"
                      onClick={() => setForm({ ...form, cover_image: '' })}
                      className="text-xs text-rose-600 font-semibold"
                    >
                      Remove Cover
                    </button>
                  )}
                </div>
                {form.cover_image && (
                  <img src={form.cover_image} alt="Cover" className="h-28 w-full object-cover rounded-xl border border-slate-200" />
                )}
              </div>

              {/* Gallery Photos */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-navy-900">Event Gallery Photos</label>
                <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-dashed border-slate-300 hover:border-saffron-500 text-xs font-semibold text-slate-700 cursor-pointer bg-slate-50">
                  <Upload className="w-3.5 h-3.5" />
                  {uploading ? 'Uploading...' : 'Upload One or More Gallery Photos'}
                  <input
                    type="file"
                    multiple
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={(e) => handleUploadGallery(e.target.files)}
                  />
                </label>
                {form.gallery_images.length > 0 && (
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5 pt-2">
                    {form.gallery_images.map((url, idx) => (
                      <div key={url + idx} className="relative group aspect-square rounded-lg overflow-hidden border border-slate-200">
                        <img src={url} alt={`Gallery ${idx + 1}`} className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() =>
                            setForm((prev) => ({
                              ...prev,
                              gallery_images: prev.gallery_images.filter((_, i) => i !== idx),
                            }))
                          }
                          className="absolute top-1 right-1 w-6 h-6 rounded-full bg-rose-600 text-white flex items-center justify-center opacity-90 hover:opacity-100"
                          aria-label="Remove photo"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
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
                  {saving ? 'Saving...' : editing ? 'Save Event' : 'Create Event'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Event"
        description={`Are you sure you want to delete "${deleteTarget?.title}"?`}
        confirmLabel="Delete"
        loading={saving}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
