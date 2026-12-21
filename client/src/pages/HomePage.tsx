import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ShieldCheck,
  Scale,
  Users,
  HeartHandshake,
  HardHat,
  Clock,
  BadgeIndianRupee,
  Megaphone,
  Calendar,
  Newspaper,
  CheckCircle2,
  Compass,
  Eye,
  FileText,
} from 'lucide-react';
import { apiRequest } from '../services/api';
import { FALLBACK_LEADERSHIP, getLocalizedLeader, ORGANIZATION } from '../config/organization';
import type { Leader, NewsArticle, UnionEvent } from '../types';
import { LeaderPhoto, MediaSlot } from '../components/PhotoPlaceholder';
import { useLanguage } from '../context/LanguageContext';
import { translatePublicContent } from '../i18n/publicContent';

const WHY_JOIN = [
  {
    icon: Users,
    title: 'Strong Collective Voice',
    description: 'Stand together with fellow workers so legitimate workplace concerns are represented constructively and respectfully.',
  },
  {
    icon: Scale,
    title: 'Fair Representation',
    description: 'Seek guidance and organized support on workplace disputes, service conditions, and statutory entitlements.',
  },
  {
    icon: HardHat,
    title: 'Safety & Dignity First',
    description: 'Promote safer environments, dignity of labour, protective standards, and responsible workplace practices.',
  },
  {
    icon: FileText,
    title: 'Clear Rights Awareness',
    description: 'Access straightforward educational resources covering minimum wages, working hours, and social security awareness.',
  },
  {
    icon: HeartHandshake,
    title: 'Welfare Focus',
    description: 'Support initiatives centered on the well-being of workers and their families across sectors.',
  },
  {
    icon: ShieldCheck,
    title: 'Confidential Support',
    description: 'Private membership applications and confidential grievance submissions handled exclusively by authorized office bearers.',
  },
];

const RIGHTS_PREVIEW = [
  { icon: BadgeIndianRupee, label: 'Minimum Wages', desc: 'Fair, timely pay aligned with applicable wage norms.' },
  { icon: HardHat, label: 'Workplace Safety', desc: 'Safe conditions, training, and protective measures.' },
  { icon: Clock, label: 'Working Hours & Overtime', desc: 'Standard hours, rest breaks, and lawful overtime.' },
  { icon: Scale, label: 'Fair Treatment', desc: 'Dignity and protection against unfair practices.' },
];

export function HomePage() {
  const { language, t } = useLanguage();
  const mr = language === 'mr';
  const content = (text: string) => translatePublicContent(text, language);
  const [leaders, setLeaders] = useState<Leader[]>(FALLBACK_LEADERSHIP);
  const [news, setNews] = useState<NewsArticle[]>([]);
  const [events, setEvents] = useState<UnionEvent[]>([]);

  useEffect(() => {
    apiRequest<{ data: Leader[] }>('/leadership')
      .then((res) => {
        if (res.data?.length) setLeaders(res.data);
      })
      .catch(() => {});

    apiRequest<{ data: NewsArticle[] }>('/news?limit=3')
      .then((res) => setNews(res.data || []))
      .catch(() => {});

    apiRequest<{ data: UnionEvent[] }>('/events')
      .then((res) => setEvents((res.data || []).slice(0, 3)))
      .catch(() => {});
  }, []);

  return (
    <div>
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto">
          <img
            src="/bku-home-banner.png"
            alt={mr ? 'भारतीय कामगार युनियनचे बॅनर' : 'Bhartiya Kamgar Union banner'}
            className="block w-full h-auto"
          />
        </div>
      </section>

      {/* 1. HERO SECTION */}
      <section className="relative hero-pattern text-white overflow-hidden">
        <div className="absolute inset-0 subtle-grid opacity-60" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-18 sm:py-24 lg:py-28">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 animate-fade-in-up">
              <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-saffron-500/15 border border-saffron-400/35 text-saffron-300 text-xs font-semibold uppercase tracking-[0.16em] mb-6">
                <span className="w-2 h-2 rounded-full bg-saffron-400" />
                {content(ORGANIZATION.name)}
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-[3.6rem] font-extrabold tracking-tight leading-[1.1] text-white">
                {t('heroTitle1')}
                <br />
                <span className="text-saffron-400">{t('heroTitle2')}</span>
              </h1>

              <p className="mt-5 max-w-3xl text-sm sm:text-base font-semibold leading-relaxed text-saffron-200">
                {content(ORGANIZATION.tagline)}
              </p>

              <p className="mt-6 text-slate-300 text-lg sm:text-xl leading-relaxed max-w-2xl">
                {t('heroSubtitle')}
              </p>

              <div className="mt-9 flex flex-col sm:flex-row gap-4">
                <Link
                  to="/membership"
                  className="inline-flex items-center justify-center gap-2 bg-saffron-500 hover:bg-saffron-600 text-white font-semibold px-7 py-3.5 rounded-xl shadow-lg shadow-saffron-600/25 transition-all hover:-translate-y-0.5"
                >
                  {t('member')}
                  <ArrowRight className="w-5 h-5" />
                </Link>
                <Link
                  to="/workers-rights"
                  className="inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/15 border border-white/25 text-white font-semibold px-7 py-3.5 rounded-xl transition-all"
                >
                  {t('knowRights')}
                </Link>
              </div>

              <div className="mt-10 pt-8 border-t border-white/10 flex flex-wrap gap-x-8 gap-y-3 text-sm text-slate-300">
                {[t('unity'), t('dignity'), t('representation'), t('welfare')].map((pill) => (
                  <span key={pill} className="inline-flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-saffron-400" />
                    {pill}
                  </span>
                ))}
              </div>
            </div>

            {/* Right Architectural Identity Panel (clean industrial/unity motif — no fake photos) */}
            <div className="lg:col-span-5 hidden lg:block">
              <div className="relative rounded-3xl bg-white/[0.04] border border-white/15 backdrop-blur-sm p-8 shadow-2xl">
                <div className="absolute top-0 inset-x-8 h-[3px] tricolour-rule rounded-b-full" />
                <div className="flex flex-col items-center text-center">
                  {/* Large Institutional Emblem */}
                  <div className="w-28 h-28 rounded-2xl bg-navy-950 border-2 border-saffron-400/60 flex items-center justify-center shadow-xl mb-6 overflow-hidden">
                    <img
                      src="/bku-logo.png"
                      alt=""
                      className="w-full h-full object-contain p-1"
                    />
                  </div>
                  <h2 className="text-xl font-bold text-white">{content(ORGANIZATION.name)}</h2>

                  <div className="mt-7 w-full grid grid-cols-2 gap-3 text-left">
                    {[
                      { label: 'Core Principle', value: 'Unity & Justice' },
                      { label: 'Approach', value: 'Collective Voice' },
                      { label: 'Representation', value: 'Multi-Sector' },
                      { label: 'Data Privacy', value: 'Protected Portal' },
                    ].map((item) => (
                      <div key={item.label} className="rounded-xl bg-navy-950/70 border border-white/10 p-3.5">
                        <span className="block text-[11px] text-slate-400 uppercase tracking-wider">
                          {content(item.label)}
                        </span>
                        <span className="block text-sm font-semibold text-white mt-0.5">{content(item.value)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. ABOUT INTRODUCTION */}
      <section className="py-18 sm:py-22 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6">
              <span className="text-saffron-600 text-xs font-bold uppercase tracking-[0.2em]">
                {t('aboutUnion')}
              </span>
              <h2 className="mt-2.5 text-3xl sm:text-4xl font-extrabold text-navy-900 tracking-tight leading-tight">
                {t('aboutTitle')}
              </h2>
              <p className="mt-5 text-slate-600 text-base sm:text-lg leading-relaxed">
                {mr ? 'भारतीय कामगार युनियन ही कामगारांच्या सन्मान, न्याय आणि सुरक्षिततेवर विश्वास ठेवणारी भारतीय कामगार संघटना आहे.' : 'Bhartiya Kamgar Union is an Indian labour organization founded on the belief that progress at the workplace must go hand in hand with fairness, respect, and safety for the people who keep industries and services running every day.'}
              </p>
              <p className="mt-4 text-slate-600 leading-relaxed">
                {mr ? 'संघटित प्रतिनिधित्व, कामगार अधिकार जागृती आणि रचनात्मक संवादाद्वारे आम्ही कायदेशीर संरक्षण, कार्यस्थळातील सुसंवाद आणि सामूहिक पाठिंबा यासाठी प्रयत्न करतो.' : 'Through organized representation, worker rights awareness, and constructive engagement, we strive to uphold statutory protections, encourage workplace harmony, and stand beside workers when they need collective support.'}
              </p>
              <div className="mt-7 flex flex-wrap gap-4">
                <Link
                  to="/about"
                  className="inline-flex items-center gap-2 bg-navy-900 hover:bg-navy-800 text-white font-semibold px-6 py-3 rounded-xl transition-colors"
                >
                  {t('readAbout')}
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/objectives"
                  className="inline-flex items-center gap-2 border border-slate-300 hover:border-navy-900 text-navy-900 font-semibold px-6 py-3 rounded-xl transition-colors"
                >
                  {t('objectives')}
                </Link>
              </div>
            </div>

            {/* Mission & Vision Cards */}
            <div className="lg:col-span-6 grid sm:grid-cols-2 gap-6">
              <div className="rounded-2xl bg-navy-900 text-white p-7 shadow-lg flex flex-col justify-between">
                <div>
                  <div className="w-12 h-12 rounded-xl bg-saffron-500/20 border border-saffron-400/40 text-saffron-400 flex items-center justify-center mb-5">
                    <Compass className="w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-bold mb-3">{t('mission')}</h3>
                  <p className="text-slate-300 text-sm leading-relaxed">
                    {mr ? 'लोकशाही प्रतिनिधित्वाद्वारे कामगारांना एकत्र करणे, अधिकारांची जागृती वाढवणे आणि सुरक्षित, न्याय्य व सन्मानजनक कामाच्या परिस्थितीसाठी लढणे हे आमचे ध्येय आहे.' : 'To unite workers through democratic representation, promote awareness of workplace rights, advocate for safe and equitable conditions, and champion fair treatment with integrity and accountability.'}
                  </p>
                </div>
                <div className="mt-6 h-1 w-14 rounded-full bg-saffron-500" />
              </div>

              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-7 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="w-12 h-12 rounded-xl bg-navy-900 text-saffron-400 flex items-center justify-center mb-5">
                    <Eye className="w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-bold text-navy-900 mb-3">{t('vision')}</h3>
                  <p className="text-slate-600 text-sm leading-relaxed">
                    {mr ? 'प्रत्येक कामगाराला सन्मान, न्याय्य मोबदला, सुरक्षितता आणि कुटुंब व राष्ट्राच्या प्रगतीमध्ये विश्वासाने योगदान देण्याची संधी मिळेल अशी कार्यसंस्कृती निर्माण करणे.' : 'A dignified working culture where every worker is respected, fairly compensated, protected by safe standards, and empowered to contribute confidently to family welfare and national growth.'}
                  </p>
                </div>
                <div className="mt-6 h-1 w-14 rounded-full bg-navy-900" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. LEADERSHIP HIGHLIGHTS */}
      <section className="py-18 sm:py-22 bg-slate-100 border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <div>
              <span className="text-saffron-600 text-xs font-bold uppercase tracking-[0.2em]">
                {content('Office Bearers')}
              </span>
              <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold text-navy-900 tracking-tight">
                {content('Our Leadership Team')}
              </h2>
              <p className="mt-3 text-slate-600 max-w-2xl">
                {content("Guiding Bhartiya Kamgar Union with unity, responsibility, and dedication to every worker's rights and dignity.")}
              </p>
            </div>
            <Link
              to="/leadership"
              className="inline-flex items-center gap-1.5 text-navy-900 hover:text-saffron-600 font-semibold text-sm shrink-0 transition-colors"
            >
              {content('View Full Leadership')}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {leaders.map((leader) => {
              const localizedLeader = getLocalizedLeader(leader, language);
              return (
              <div
                key={leader.id}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-lg hover:border-saffron-400 transition-all group"
              >
                <div className="p-5 flex flex-col items-center text-center">
                  <LeaderPhoto
                    src={leader.photo_url}
                    alt={`${localizedLeader.name} — ${localizedLeader.role}`}
                    initials={leader.initials}
                    size="md"
                  />
                  <span className="mt-4 inline-block px-3 py-1 rounded-full bg-saffron-50 text-saffron-700 border border-saffron-200 text-[11px] font-bold uppercase tracking-wider">
                    {localizedLeader.role}
                  </span>
                  <h3 className="mt-2.5 font-bold text-navy-900 text-base leading-snug">
                    {localizedLeader.name}
                  </h3>
                </div>
              </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. WHY JOIN OUR UNION */}
      <section className="py-18 sm:py-22 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-14">
            <span className="text-saffron-600 text-xs font-bold uppercase tracking-[0.2em]">
              {content('Membership Benefits')}
            </span>
            <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold text-navy-900 tracking-tight">
              {content('Why Join Bhartiya Kamgar Union?')}
            </h2>
            <p className="mt-4 text-slate-600 text-base sm:text-lg">
              {content("Strength grows through solidarity. Joining the union connects you to a structured, supportive, and principled network focused on workers' welfare.")}
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {WHY_JOIN.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="p-7 rounded-2xl bg-slate-50 border border-slate-200 hover:bg-white hover:border-saffron-400 hover:shadow-md transition-all"
                >
                  <div className="w-12 h-12 rounded-xl bg-navy-900 text-saffron-400 flex items-center justify-center mb-5">
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold text-navy-900 mb-2">{content(item.title)}</h3>
                  <p className="text-slate-600 text-sm leading-relaxed">{content(item.description)}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. WORKERS' RIGHTS AWARENESS BAND */}
      <section className="py-18 bg-navy-900 text-white relative overflow-hidden">
        <div className="absolute inset-0 subtle-grid opacity-40" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5">
              <span className="text-saffron-400 text-xs font-bold uppercase tracking-[0.2em]">
                {content("Workers' Awareness")}
              </span>
              <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight">
                {content('Informed Workers Build Safer Workplaces')}
              </h2>
              <p className="mt-4 text-slate-300 leading-relaxed">
                {content('Explore clear, accessible educational guides covering minimum wages, workplace safety, working hours, overtime, social security literacy, grievance representation, and protection against discrimination.')}
              </p>
              <Link
                to="/workers-rights"
                className="mt-7 inline-flex items-center gap-2 bg-saffron-500 hover:bg-saffron-600 text-white font-semibold px-6 py-3 rounded-xl transition-colors"
              >
                {content("Explore Workers' Rights")}
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="lg:col-span-7 grid sm:grid-cols-2 gap-4">
              {RIGHTS_PREVIEW.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.label}
                    className="rounded-2xl bg-white/[0.06] border border-white/15 p-6 hover:bg-white/[0.09] transition-colors"
                  >
                    <Icon className="w-7 h-7 text-saffron-400 mb-3" />
                    <h3 className="font-bold text-white text-lg">{content(item.label)}</h3>
                    <p className="mt-1.5 text-sm text-slate-300 leading-relaxed">{content(item.desc)}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 6. LATEST NEWS & ACTIVITIES */}
      <section className="py-18 sm:py-22 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-12 gap-10">
            {/* Latest News */}
            <div className="lg:col-span-7">
              <div className="flex items-end justify-between mb-7 gap-4">
                <div>
                  <span className="text-saffron-600 text-xs font-bold uppercase tracking-[0.2em] inline-flex items-center gap-1.5">
                    <Newspaper className="w-3.5 h-3.5" />
                    {content('News & Updates')}
                  </span>
                  <h2 className="mt-1.5 text-2xl sm:text-3xl font-extrabold text-navy-900">
                    {content('Latest Announcements')}
                  </h2>
                </div>
                <Link to="/news" className="text-sm font-semibold text-navy-900 hover:text-saffron-600 inline-flex items-center gap-1 shrink-0">
                  {content('All News')} <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              <div className="space-y-4">
                {news.length === 0 ? (
                  <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-slate-500 text-sm">
                    {content('Official announcements and notices will appear here.')}
                  </div>
                ) : (
                  news.map((item) => (
                    <Link
                      key={item.id}
                      to={`/news?article=${item.id}`}
                      className="block bg-white rounded-2xl border border-slate-200 p-6 hover:border-saffron-400 hover:shadow-md transition-all group"
                    >
                      <div className="flex flex-wrap items-center gap-2 mb-2.5">
                        <span className="px-2.5 py-0.5 rounded-full bg-navy-900/8 text-navy-900 text-xs font-semibold">
                          {content(item.category)}
                        </span>
                        {item.is_pinned && (
                          <span className="px-2.5 py-0.5 rounded-full bg-saffron-100 text-saffron-700 text-xs font-semibold inline-flex items-center gap-1">
                            <Megaphone className="w-3 h-3" /> {content('Pinned')}
                          </span>
                        )}
                      </div>
                      <h3 className="text-lg font-bold text-navy-900 group-hover:text-saffron-600 transition-colors">
                        {content(item.title)}
                      </h3>
                      <p className="mt-2 text-sm text-slate-600 line-clamp-2 leading-relaxed">
                        {content(item.excerpt)}
                      </p>
                    </Link>
                  ))
                )}
              </div>
            </div>

            {/* Upcoming Activities */}
            <div className="lg:col-span-5">
              <div className="flex items-end justify-between mb-7 gap-4">
                <div>
                  <span className="text-saffron-600 text-xs font-bold uppercase tracking-[0.2em] inline-flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" />
                    {content('Activities')}
                  </span>
                  <h2 className="mt-1.5 text-2xl sm:text-3xl font-extrabold text-navy-900">
                    {content('Programs & Events')}
                  </h2>
                </div>
                <Link to="/activities" className="text-sm font-semibold text-navy-900 hover:text-saffron-600 inline-flex items-center gap-1 shrink-0">
                  {content('View All')} <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              <div className="space-y-4">
                {events.map((ev) => (
                  <Link
                    key={ev.id}
                    to="/activities"
                    className="block bg-white rounded-2xl border border-slate-200 overflow-hidden hover:border-saffron-400 hover:shadow-md transition-all"
                  >
                    <MediaSlot
                      src={ev.cover_image}
                      alt={ev.title}
                      label={content('Event photograph slot')}
                      aspectClass="h-32 w-full"
                    />
                    <div className="p-5">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-saffron-600">
                        {content(ev.category)}
                      </span>
                      <h3 className="mt-1 font-bold text-navy-900">{content(ev.title)}</h3>
                      <p className="mt-1.5 text-xs text-slate-500">
                        {content(ev.schedule_label || ev.event_date || 'Schedule To Be Announced')}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. MEMBERSHIP REGISTRATION CTA */}
      <section className="py-18 bg-white border-t border-slate-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative rounded-3xl hero-pattern text-white p-10 sm:p-14 text-center overflow-hidden shadow-2xl">
            <div className="absolute top-0 inset-x-0 h-1 tricolour-rule" />
            <div className="relative">
              <span className="inline-block px-3.5 py-1 rounded-full bg-saffron-500/20 border border-saffron-400/35 text-saffron-300 text-xs font-semibold uppercase tracking-widest mb-5">
                {content('Membership Open')}
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
                {content('Stand United With Bhartiya Kamgar Union')}
              </h2>
              <p className="mt-4 text-slate-300 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
                {content('Submit your membership application securely online. Your personal details are kept strictly confidential and reviewed only by authorized union administrators.')}
              </p>
              <div className="mt-8 flex flex-col sm:flex-row justify-center gap-4">
                <Link
                  to="/membership"
                  className="inline-flex items-center justify-center gap-2 bg-saffron-500 hover:bg-saffron-600 text-white font-semibold px-8 py-3.5 rounded-xl shadow-lg transition-all"
                >
                  {content('Apply for Membership')}
                  <ArrowRight className="w-5 h-5" />
                </Link>
                <Link
                  to="/contact"
                  className="inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/15 border border-white/25 text-white font-semibold px-8 py-3.5 rounded-xl transition-all"
                >
                  {content('Contact the Union')}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
