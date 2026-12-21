import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Megaphone, Newspaper, X, Loader2, Calendar } from 'lucide-react';
import { PageHero } from '../components/PageHero';
import { MediaSlot } from '../components/PhotoPlaceholder';
import { NEWS_CATEGORIES } from '../config/organization';
import { apiRequest } from '../services/api';
import type { NewsArticle } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { translatePublicContent } from '../i18n/publicContent';

function formatDate(iso: string, language: 'en' | 'mr'): string {
  try {
    return new Date(iso).toLocaleDateString(language === 'mr' ? 'mr-IN' : 'en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return iso;
  }
}

export function NewsPage() {
  const { language } = useLanguage();
  const content = (text: string) => translatePublicContent(text, language);
  const [searchParams, setSearchParams] = useSearchParams();
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<NewsArticle | null>(null);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (category !== 'All') params.set('category', category);
    if (search.trim()) params.set('search', search.trim());
    const qs = params.toString() ? `?${params.toString()}` : '';

    apiRequest<{ data: NewsArticle[] }>(`/news${qs}`)
      .then((res) => {
        const list = res.data || [];
        setArticles(list);
        const articleId = Number(searchParams.get('article'));
        if (articleId) {
          const found = list.find((a) => a.id === articleId);
          if (found) setSelected(found);
        }
      })
      .catch(() => setArticles([]))
      .finally(() => setLoading(false));
  }, [category, search, searchParams]);

  const closeModal = () => {
    setSelected(null);
    if (searchParams.has('article')) {
      searchParams.delete('article');
      setSearchParams(searchParams, { replace: true });
    }
  };

  return (
    <div>
      <PageHero
        eyebrow={content('Announcements & Notices')}
        title={content('News & Updates')}
        subtitle={content('Stay informed with official union announcements, labour awareness articles, notices, and updates.')}
        breadcrumb={content('News & Updates')}
      />

      {/* Search & Category Filter */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {['All', ...NEWS_CATEGORIES].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                  category === cat
                    ? 'bg-navy-900 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {content(cat)}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={content('Search announcements...')}
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-300 text-sm outline-none focus:ring-2 focus:ring-saffron-200 focus:border-saffron-500"
            />
          </div>
        </div>
      </div>

      {/* Articles */}
      <section className="py-14 sm:py-18 bg-slate-50 min-h-[420px]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {loading ? (
            <div className="py-20 flex justify-center">
              <Loader2 className="w-8 h-8 animate-spin text-navy-900" />
            </div>
          ) : articles.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
              <Newspaper className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <h2 className="text-lg font-bold text-navy-900">{content('No announcements match your search')}</h2>
              <p className="mt-1 text-sm text-slate-500">
                {content('Try clearing your filters or check back later for new union updates.')}
              </p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {articles.map((item) => (
                <article
                  key={item.id}
                  onClick={() => setSelected(item)}
                  className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-xl hover:border-saffron-400 transition-all cursor-pointer flex flex-col"
                >
                  {item.cover_image && (
                    <MediaSlot src={item.cover_image} alt={content(item.title)} aspectClass="aspect-[16/9]" />
                  )}
                  <div className="p-6 flex-1 flex flex-col">
                    <div className="flex flex-wrap items-center gap-2 mb-3">
                      <span className="px-2.5 py-0.5 rounded-full bg-navy-900/8 text-navy-900 text-xs font-semibold">
                        {content(item.category)}
                      </span>
                      {item.is_pinned && (
                        <span className="px-2.5 py-0.5 rounded-full bg-saffron-100 text-saffron-700 text-xs font-semibold inline-flex items-center gap-1">
                          <Megaphone className="w-3 h-3" /> {content('Pinned')}
                        </span>
                      )}
                    </div>
                    <h2 className="text-lg font-bold text-navy-900 leading-snug mb-2">
                      {content(item.title)}
                    </h2>
                    <p className="text-sm text-slate-600 leading-relaxed line-clamp-3 flex-1">
                      {content(item.excerpt)}
                    </p>
                    <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-saffron-500" />
                        {formatDate(item.published_at, language)}
                      </span>
                      <span className="font-semibold text-saffron-600">{content('Read More')} →</span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Article Reader Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-[80] bg-navy-950/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={closeModal}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {selected.cover_image && (
              <MediaSlot src={selected.cover_image} alt={content(selected.title)} aspectClass="aspect-[16/9]" />
            )}
            <div className="p-6 sm:p-9">
              <div className="flex items-start justify-between gap-4 mb-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-3 py-1 rounded-full bg-navy-900/8 text-navy-900 text-xs font-bold uppercase">
                    {content(selected.category)}
                  </span>
                  <span className="text-xs text-slate-500">{formatDate(selected.published_at, language)}</span>
                </div>
                <button
                  type="button"
                  onClick={closeModal}
                  aria-label={content('Close article')}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-navy-900 hover:bg-slate-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-navy-900 leading-tight">
                {content(selected.title)}
              </h2>
              <p className="mt-3 text-base font-medium text-slate-500">{content(selected.excerpt)}</p>
              <div className="mt-6 pt-6 border-t border-slate-200 text-slate-700 leading-relaxed whitespace-pre-line text-sm sm:text-base">
                {content(selected.content)}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
