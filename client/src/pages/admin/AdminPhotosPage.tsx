import { useEffect, useState } from 'react';
import { Upload, Trash2, Loader2, CheckCircle2, Camera, AlertCircle } from 'lucide-react';
import { apiRequest, uploadImage, ApiError } from '../../services/api';
import type { Leader, UploadedImageFile } from '../../types';
import { LeaderPhoto } from '../../components/PhotoPlaceholder';

export function AdminPhotosPage() {
  const [leaders, setLeaders] = useState<Leader[]>([]);
  const [media, setMedia] = useState<UploadedImageFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const notify = (type: 'ok' | 'err', text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4000);
  };

  const load = () => {
    setLoading(true);
    Promise.all([
      apiRequest<{ data: Leader[] }>('/leadership'),
      apiRequest<{ data: UploadedImageFile[] }>('/uploads/images', { auth: true }),
    ])
      .then(([lRes, mRes]) => {
        setLeaders(lRes.data || []);
        setMedia(mRes.data || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const uploadLeaderPhoto = async (leader: Leader, file?: File) => {
    if (!file) return;
    setBusyId(leader.id);
    try {
      const uploaded = await uploadImage(file);
      await apiRequest(`/leadership/${leader.id}/photo`, {
        method: 'PATCH',
        auth: true,
        body: JSON.stringify({ photo_url: uploaded.url }),
      });
      notify('ok', `Official photo updated for ${leader.name}. It is now live on the website.`);
      load();
    } catch (err) {
      notify('err', err instanceof ApiError ? err.message : 'Failed to upload photo.');
    } finally {
      setBusyId(null);
    }
  };

  const removeLeaderPhoto = async (leader: Leader) => {
    setBusyId(leader.id);
    try {
      await apiRequest(`/leadership/${leader.id}/photo`, {
        method: 'PATCH',
        auth: true,
        body: JSON.stringify({ photo_url: null }),
      });
      notify('ok', `Photo removed for ${leader.name}. Placeholder frame restored.`);
      load();
    } catch (err) {
      notify('err', err instanceof ApiError ? err.message : 'Failed to remove photo.');
    } finally {
      setBusyId(null);
    }
  };

  if (loading) {
    return (
      <div className="py-20 flex justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-navy-900" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-navy-900 flex items-center gap-2.5">
          <Camera className="w-6 h-6 text-saffron-500" />
          Leadership Photos &amp; Media Library
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Upload official photographs whenever they are ready (JPG, PNG, or WEBP, max 5 MB). Changes appear immediately on the Home and Leadership pages.
        </p>
      </div>

      {toast && (
        <div
          className={`p-3.5 rounded-xl border text-sm font-medium flex items-center gap-2 ${
            toast.type === 'ok'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          {toast.type === 'ok' ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          {toast.text}
        </div>
      )}

      {/* Leadership Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {leaders.map((leader) => {
          const isBusy = busyId === leader.id;
          return (
            <div
              key={leader.id}
              className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col"
            >
              <LeaderPhoto
                src={leader.photo_url}
                alt={`${leader.name} — ${leader.role}`}
                initials={leader.initials}
                size="lg"
              />
              <div className="p-5 flex-1 flex flex-col">
                <span className="text-[11px] font-bold uppercase tracking-wider text-saffron-600">
                  {leader.role}
                </span>
                <h2 className="text-lg font-bold text-navy-900 mt-0.5">{leader.name}</h2>

                <div className="mt-4 pt-4 border-t border-slate-100 flex items-center gap-2">
                  <label
                    className={`flex-1 inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-xs font-semibold cursor-pointer transition-colors ${
                      isBusy ? 'opacity-60 pointer-events-none' : ''
                    }`}
                  >
                    {isBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                    {leader.photo_url ? 'Replace Photo' : 'Upload Photo'}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(e) => {
                        uploadLeaderPhoto(leader, e.target.files?.[0]);
                        e.currentTarget.value = '';
                      }}
                    />
                  </label>
                  {leader.photo_url && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => removeLeaderPhoto(leader)}
                      className="p-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 disabled:opacity-50"
                      title="Remove photo"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Uploaded Media Library */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <h2 className="text-lg font-bold text-navy-900 mb-1">Uploaded Media Files</h2>
        <p className="text-xs text-slate-500 mb-4">
          All uploaded images stored in <code>server/uploads/</code>. To add event or news photos, edit the respective item under <strong>Activities &amp; Events</strong> or <strong>News &amp; Updates</strong>.
        </p>

        {media.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center text-sm text-slate-500">
            No photographs uploaded yet. Use the upload buttons above whenever you are ready to add official photos.
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3">
            {media.map((file) => (
              <a
                key={file.filename}
                href={file.url}
                target="_blank"
                rel="noreferrer"
                className="group block rounded-xl overflow-hidden border border-slate-200 bg-slate-50"
              >
                <div className="aspect-square overflow-hidden">
                  <img
                    src={file.url}
                    alt={file.filename}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                  />
                </div>
                <p className="px-2 py-1.5 text-[10px] text-slate-500 truncate">{file.filename}</p>
              </a>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
