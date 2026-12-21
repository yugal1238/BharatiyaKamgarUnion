import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Camera, ShieldCheck, ArrowRight } from 'lucide-react';
import { PageHero } from '../components/PageHero';
import { LeaderPhoto } from '../components/PhotoPlaceholder';
import { apiRequest } from '../services/api';
import { FALLBACK_LEADERSHIP, getLocalizedLeader, ORGANIZATION } from '../config/organization';
import type { Leader } from '../types';
import { useLanguage } from '../context/LanguageContext';

export function LeadershipPage() {
  const { language } = useLanguage();
  const mr = language === 'mr';
  const [leaders, setLeaders] = useState<Leader[]>(FALLBACK_LEADERSHIP);

  useEffect(() => {
    apiRequest<{ data: Leader[] }>('/leadership')
      .then((res) => {
        if (res.data?.length) setLeaders(res.data);
      })
      .catch(() => {});
  }, []);

  const founder = leaders.find((l) => l.role.toLowerCase() === 'founder') || leaders[0];
  const officeBearers = leaders.filter((l) => l.id !== founder?.id);
  const localizedFounder = founder ? getLocalizedLeader(founder, language) : null;

  return (
    <div>
      <PageHero
        eyebrow={mr ? 'पदाधिकारी' : 'Office Bearers'}
        title={mr ? 'आमचे नेतृत्व' : 'Our Leadership'}
        subtitle={mr ? `प्रत्येक कामगारासाठी ऐक्य, जबाबदारी आणि समर्पणाने मार्गदर्शन करणाऱ्या ${ORGANIZATION.name} नेतृत्वाला भेटा.` : `Meet the official leadership team guiding ${ORGANIZATION.name} with unity, responsibility, and dedication to every worker.`}
        breadcrumb={mr ? 'आमचे नेतृत्व' : 'Our Leadership'}
      />

      {/* Founder Highlight */}
      <section className="py-16 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {founder && (
            <div className="max-w-4xl mx-auto mb-16">
              <div className="rounded-3xl border border-slate-200 bg-slate-50 shadow-md overflow-hidden grid md:grid-cols-12 items-center">
                <div className="md:col-span-5">
                  <LeaderPhoto
                    src={founder.photo_url}
                    alt={`${localizedFounder?.name} — ${localizedFounder?.role}`}
                    initials={founder.initials}
                    size="lg"
                  />
                </div>
                <div className="md:col-span-7 p-8 sm:p-10">
                  <span className="inline-block px-3.5 py-1 rounded-full bg-saffron-100 text-saffron-700 border border-saffron-200 text-xs font-bold uppercase tracking-widest mb-4">
                    {localizedFounder?.role}
                  </span>
                  <h2 className="text-3xl font-extrabold text-navy-900 tracking-tight">
                    {localizedFounder?.name}
                  </h2>
                  <p className="mt-2 text-sm font-medium text-slate-500">
                    {ORGANIZATION.name}
                  </p>
                  <div className="mt-6 h-1 w-16 rounded-full bg-saffron-500" />
                  <p className="mt-5 text-sm text-slate-600 leading-relaxed">
                    Official profile information and photograph will be updated directly by the union administration. No unverified biography or credentials are published on this portal.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Executive Committee Grid */}
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-saffron-600 text-xs font-bold uppercase tracking-[0.2em]">
              {mr ? 'कार्यकारिणी समिती' : 'Executive Committee'}
            </span>
            <h2 className="mt-2 text-3xl font-extrabold text-navy-900">{mr ? 'पदाधिकारी' : 'Office Bearers'}</h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {officeBearers.map((leader) => {
              const localizedLeader = getLocalizedLeader(leader, language);
              return (
              <div
                key={leader.id}
                className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-xl hover:border-saffron-400 transition-all overflow-hidden flex flex-col"
              >
                <LeaderPhoto
                  src={leader.photo_url}
                  alt={`${localizedLeader.name} — ${localizedLeader.role}`}
                  initials={leader.initials}
                  size="lg"
                />
                <div className="p-6 text-center flex-1 flex flex-col items-center justify-center">
                  <span className="inline-block px-3 py-1 rounded-full bg-navy-900/8 text-navy-900 text-[11px] font-bold uppercase tracking-widest mb-2.5">
                    {localizedLeader.role}
                  </span>
                  <h3 className="text-lg font-bold text-navy-900 leading-snug">
                    {localizedLeader.name}
                  </h3>
                  <p className="mt-1.5 text-xs text-slate-500">{ORGANIZATION.name}</p>
                </div>
              </div>
              );
            })}
          </div>

          {/* Admin photo upload note */}
          <div className="mt-14 max-w-3xl mx-auto rounded-2xl bg-saffron-50 border border-saffron-200 p-6 flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-saffron-500 text-white flex items-center justify-center shrink-0">
              <Camera className="w-5 h-5" />
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-navy-900 text-sm">{mr ? 'अधिकृत नेतृत्वाचे छायाचित्रे जोडणे' : 'Adding Official Leader Photographs'}</h3>
              <p className="text-xs sm:text-sm text-slate-700 mt-1 leading-relaxed">
                {mr ? 'अधिकृत प्रशासक प्रशासक डॅशबोर्डमधील' : 'Authorized administrators can upload and replace official photographs for every leadership profile anytime from the Admin Dashboard under'} <strong>{mr ? 'नेतृत्व आणि छायाचित्रे' : 'Leadership & Photos'}</strong>{mr ? ' येथे कोणत्याही वेळेला नेतृत्वाची छायाचित्रे अपलोड किंवा बदली करू शकतात.' : '.'}
              </p>
            </div>
            <Link
              to="/admin/login"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-navy-900 hover:bg-navy-800 text-white text-xs font-semibold shrink-0 transition-colors"
            >
              <ShieldCheck className="w-4 h-4" />
              {mr ? 'प्रशासक पोर्टल' : 'Admin Portal'}
            </Link>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-14 bg-slate-100 border-t border-slate-200 text-center">
        <div className="max-w-3xl mx-auto px-4">
          <h2 className="text-2xl font-extrabold text-navy-900">
            {mr ? 'संघ समितीसाठी प्रश्न आहे?' : 'Have a question for the union committee?'}
          </h2>
          <p className="mt-2 text-slate-600 text-sm">
            {mr ? 'अधिकृत संपर्क पृष्ठाद्वारे संपर्क करा किंवा ऑनलाइन सदस्यता अर्ज भरा.' : 'Reach out through our official contact page or submit a membership request online.'}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-4">
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 bg-navy-900 hover:bg-navy-800 text-white font-semibold px-6 py-3 rounded-xl text-sm transition-colors"
            >
              {mr ? 'संपर्क करा' : 'Contact Us'} <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/membership"
              className="inline-flex items-center gap-2 bg-saffron-500 hover:bg-saffron-600 text-white font-semibold px-6 py-3 rounded-xl text-sm transition-colors"
            >
              {mr ? 'सदस्य बना' : 'Become a Member'}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
