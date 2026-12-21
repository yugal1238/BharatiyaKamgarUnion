import { useEffect, useState } from 'react';
import { Calendar, MapPin, X, Images, Loader2 } from 'lucide-react';
import { PageHero } from '../components/PageHero';
import { MediaSlot } from '../components/PhotoPlaceholder';
import { EVENT_CATEGORIES } from '../config/organization';
import { apiRequest } from '../services/api';
import type { UnionEvent } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { translatePublicContent } from '../i18n/publicContent';

const STATUS_BADGES: Record<UnionEvent['status'], string> = {
  upcoming: 'bg-saffron-100 text-saffron-700 border-saffron-200',
  ongoing: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  completed: 'bg-slate-200 text-slate-700 border-slate-300',
};

export function ActivitiesPage() {
  const { language } = useLanguage();
  const content = (text: string) => translatePublicContent(text, language);
  const [events, setEvents] = useState<UnionEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('All');
  const [selected, setSelected] = useState<UnionEvent | null>(null);

  useEffect(() => {
    setLoading(true);
    const qs = category !== 'All' ? `?category=${encodeURIComponent(category)}` : '';
    apiRequest<{ data: UnionEvent[] }>(`/events${qs}`)
      .then((res) => setEvents(res.data || []))
      .catch(() => setEvents([]))
      .finally(() => setLoading(false));
  }, [category]);

  return (
    <div>
      <PageHero
        eyebrow={content('In Action')}
        title={content('Activities & Events')}
        subtitle={content('Union meetings, worker awareness programs, labour welfare initiatives, community activities, and photo galleries.')}
        breadcrumb={content('Activities & Events')}
      />

      {/* Category Filter */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center gap-2">
          {['All', ...EVENT_CATEGORIES].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                category === cat
                  ? 'bg-navy-900 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {content(cat)}
            </button>
          ))}
        </div>
      </div>

      {/* Event Cards */}
      <section className="py-14 sm:py-18 bg-slate-50 min-h-[420px]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {loading ? (
            <div className="py-20 flex justify-center">
              <Loader2 className="w-8 h-8 animate-spin text-navy-900" />
            </div>
          ) : events.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
              <Images className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <h2 className="text-lg font-bold text-navy-900">{content('No events in this category yet')}</h2>
              <p className="mt-1 text-sm text-slate-500">
                {content('New programs and event photos will be published here by the union administration.')}
              </p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {events.map((ev) => (
                <article
                  key={ev.id}
                  onClick={() => setSelected(ev)}
                  className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-xl hover:border-saffron-400 transition-all cursor-pointer flex flex-col"
                >
                  <MediaSlot
                    src={ev.cover_image}
                    alt={content(ev.title)}
                    label={content('Event photos will be added afterwards')}
                    aspectClass="aspect-[16/10]"
                  />
                  <div className="p-6 flex-1 flex flex-col">
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-saffron-600">
                        {content(ev.category)}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full border text-[11px] font-semibold capitalize ${
                          STATUS_BADGES[ev.status]
                        }`}
                      >
                        {content(ev.status)}
                      </span>
                    </div>

                    <h2 className="text-lg font-bold text-navy-900 leading-snug mb-2">
                      {content(ev.title)}
                    </h2>
                    <p className="text-sm text-slate-600 leading-relaxed line-clamp-3 flex-1">
                      {content(ev.description)}
                    </p>

                    <div className="mt-5 pt-4 border-t border-slate-100 space-y-1.5 text-xs text-slate-500">
                      <p className="flex items-center gap-2">
                        <Calendar className="w-3.5 h-3.5 text-saffron-500" />
                        <span>{content(ev.schedule_label || ev.event_date || 'Date To Be Announced')}</span>
                      </p>
                      <p className="flex items-center gap-2">
                        <MapPin className="w-3.5 h-3.5 text-saffron-500" />
                        <span>{content(ev.location || 'Venue To Be Updated')}</span>
                      </p>
                      {ev.gallery_images.length > 0 && (
                        <p className="flex items-center gap-2 text-navy-800 font-medium pt-1">
                          <Images className="w-3.5 h-3.5 text-saffron-600" />
                          {ev.gallery_images.length} {content(ev.gallery_images.length === 1 ? 'gallery photo' : 'gallery photos')}
                        </p>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Event Detail & Gallery Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-[80] bg-navy-950/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative">
              <MediaSlot
                src={selected.cover_image}
                alt={content(selected.title)}
                label={content('Official event photograph slot')}
                aspectClass="aspect-[16/9]"
              />
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label={content('Close modal')}
                className="absolute top-3 right-3 w-9 h-9 rounded-full bg-navy-950/80 text-white hover:bg-navy-900 flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span className="px-3 py-1 rounded-full bg-saffron-100 text-saffron-700 text-xs font-bold uppercase">
                  {content(selected.category)}
                </span>
                <span
                  className={`px-3 py-1 rounded-full border text-xs font-semibold capitalize ${
                    STATUS_BADGES[selected.status]
                  }`}
                >
                  {content(selected.status)}
                </span>
              </div>
              <h2 className="text-2xl font-extrabold text-navy-900">{content(selected.title)}</h2>
              <div className="mt-3 flex flex-wrap gap-5 text-sm text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-saffron-500" />
                  {content(selected.schedule_label || selected.event_date || 'Date To Be Announced')}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-saffron-500" />
                  {content(selected.location || 'Venue To Be Updated')}
                </span>
              </div>
              <p className="mt-5 text-slate-700 leading-relaxed whitespace-pre-line">
                {content(selected.description)}
              </p>

              {/* Image Gallery */}
              <div className="mt-8 pt-6 border-t border-slate-200">
                <h3 className="font-bold text-navy-900 text-sm uppercase tracking-wider mb-4">
                  {content('Photo Gallery')}
                </h3>
                {selected.gallery_images.length > 0 ? (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {selected.gallery_images.map((img, i) => (
                      <a
                        key={img + i}
                        href={img}
                        target="_blank"
                        rel="noreferrer"
                        className="block aspect-[4/3] rounded-xl overflow-hidden bg-slate-100 border border-slate-200"
                      >
                        <img src={img} alt={`${content(selected.title)} ${i + 1}`} className="w-full h-full object-cover" />
                      </a>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-xs text-slate-500">
                    {content('Gallery photographs for this activity can be uploaded afterwards from the Admin Dashboard.')}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
