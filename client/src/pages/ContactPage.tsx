import { useEffect, useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  MapPin,
  Phone,
  Mail,
  Instagram,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Send,
  ShieldAlert,
  Copy,
  Check,
} from 'lucide-react';
import { PageHero } from '../components/PageHero';
import { GRIEVANCE_CATEGORIES, ORGANIZATION } from '../config/organization';
import { ApiError, apiRequest } from '../services/api';
import { useLanguage } from '../context/LanguageContext';

const mobilePattern = /^(\+91[\s-]?)?[6-9]\d{9}$/;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ContactPage() {
  const { language } = useLanguage();
  const isMarathi = language === 'mr';
  const [searchParams] = useSearchParams();
  const [tab, setTab] = useState<'enquiry' | 'grievance'>(
    searchParams.get('tab') === 'grievance' ? 'grievance' : 'enquiry'
  );

  useEffect(() => {
    if (searchParams.get('tab') === 'grievance') setTab('grievance');
  }, [searchParams]);

  // Contact enquiry state
  const [contact, setContact] = useState({ name: '', mobile: '', email: '', subject: '', message: '' });
  const [contactErr, setContactErr] = useState<string | null>(null);
  const [contactOk, setContactOk] = useState<string | null>(null);
  const [contactLoading, setContactLoading] = useState(false);

  // Confidential grievance state
  const [grievance, setGrievance] = useState({
    full_name: '',
    mobile: '',
    email: '',
    company: '',
    category: GRIEVANCE_CATEGORIES[0] as string,
    description: '',
  });
  const [grievErr, setGrievErr] = useState<string | null>(null);
  const [grievOk, setGrievOk] = useState<{ code: string; msg: string } | null>(null);
  const [grievLoading, setGrievLoading] = useState(false);
  const [grievCopied, setGrievCopied] = useState(false);

  const copyGrievanceReference = async () => {
    if (!grievOk) return;
    try {
      await navigator.clipboard.writeText(grievOk.code);
      setGrievCopied(true);
      window.setTimeout(() => setGrievCopied(false), 2000);
    } catch {
      setGrievCopied(false);
    }
  };

  const submitContact = async (e: FormEvent) => {
    e.preventDefault();
    setContactErr(null);
    setContactOk(null);
    if (contact.name.trim().length < 2) return setContactErr('Please enter your name.');
    if (!mobilePattern.test(contact.mobile.replace(/\s+/g, ''))) {
      return setContactErr('Enter a valid 10-digit Indian mobile number.');
    }
    if (!emailPattern.test(contact.email.trim())) return setContactErr('Enter a valid email address.');
    if (contact.subject.trim().length < 3) return setContactErr('Please enter a subject.');
    if (contact.message.trim().length < 10) return setContactErr('Message must be at least 10 characters.');

    setContactLoading(true);
    try {
      const res = await apiRequest<{ message: string }>('/contacts', {
        method: 'POST',
        body: JSON.stringify(contact),
      });
      setContactOk(res.message);
      setContact({ name: '', mobile: '', email: '', subject: '', message: '' });
    } catch (err) {
      setContactErr(err instanceof ApiError ? err.message : 'Unable to send enquiry. Please try again.');
    } finally {
      setContactLoading(false);
    }
  };

  const submitGrievance = async (e: FormEvent) => {
    e.preventDefault();
    setGrievErr(null);
    setGrievOk(null);
    if (grievance.full_name.trim().length < 2) return setGrievErr('Please enter your full name.');
    if (!mobilePattern.test(grievance.mobile.replace(/\s+/g, ''))) {
      return setGrievErr('Enter a valid 10-digit Indian mobile number.');
    }
    if (grievance.email.trim() && !emailPattern.test(grievance.email.trim())) {
      return setGrievErr('Enter a valid email address or leave email blank.');
    }
    if (grievance.description.trim().length < 10) {
      return setGrievErr('Please describe your grievance in at least 10 characters.');
    }

    setGrievLoading(true);
    try {
      const res = await apiRequest<{ reference_code: string; message: string }>('/grievances', {
        method: 'POST',
        body: JSON.stringify(grievance),
      });
      setGrievOk({ code: res.reference_code, msg: res.message });
      setGrievance({
        full_name: '',
        mobile: '',
        email: '',
        company: '',
        category: GRIEVANCE_CATEGORIES[0],
        description: '',
      });
    } catch (err) {
      setGrievErr(err instanceof ApiError ? err.message : 'Unable to submit grievance. Please try again.');
    } finally {
      setGrievLoading(false);
    }
  };

  const fieldCls =
    'w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm bg-white outline-none focus:ring-2 focus:ring-saffron-200 focus:border-saffron-500';

  return (
    <div>
      <PageHero
        eyebrow="Get in Touch"
        title="Contact Us"
        subtitle={`Reach out to ${ORGANIZATION.name} for general enquiries or confidentially submit a workplace grievance.`}
        breadcrumb="Contact Us"
      />

      <section className="py-14 sm:py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-10 items-start">
          {/* Official Contact Details */}
          <aside className="lg:col-span-5 space-y-5">
            <div className="bg-navy-900 text-white rounded-2xl p-8 shadow-lg space-y-6">
              <div>
                <h2 className="text-xl font-bold">
                  {isMarathi ? 'अधिकृत संपर्क तपशील' : 'Official Contact Details'}
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  {isMarathi
                    ? 'भारतीय कामगार युनियनची कार्यालये आणि संपर्क माहिती.'
                    : 'Bhartiya Kamgar Union office locations and contact information.'}
                </p>
              </div>

              <div className="space-y-3 text-sm">
                {ORGANIZATION.contact.offices.map((office, index) => {
                  const officeLabels = isMarathi
                    ? ['नोंदणीकृत कार्यालय', 'मुख्य कार्यालय', 'चेंबूर शाखा कार्यालय', 'छत्रपती संभाजीनगर शाखा कार्यालय']
                    : ['Registered Office', 'Head Office', 'Chembur Branch Office', 'Chhatrapati Sambhajinagar Branch Office'];
                  return (
                    <div key={office.label} className="flex items-start gap-3 rounded-xl bg-white/5 p-3">
                      <MapPin className="w-4 h-4 text-saffron-400 shrink-0 mt-0.5" />
                      <div className="min-w-0">
                        <span className="block text-xs font-semibold uppercase tracking-wider text-saffron-400">
                          {officeLabels[index]}
                        </span>
                        <span className="block text-slate-300 mt-1 leading-relaxed">{office.address}</span>
                      </div>
                    </div>
                  );
                })}
                <div className="flex items-start gap-3.5">
                  <Phone className="w-4 h-4 text-saffron-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="block text-xs font-semibold uppercase tracking-wider text-saffron-400">
                      {isMarathi ? 'संपर्क क्रमांक' : 'Contact Numbers'}
                    </span>
                    <div className="flex flex-wrap gap-x-3">
                      {ORGANIZATION.contact.phoneNumbers.map((phone) => (
                        <a key={phone} href={`tel:+91${phone}`} className="text-slate-300 hover:text-white">
                          +91 {phone}
                        </a>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-3.5">
                  <Mail className="w-4 h-4 text-saffron-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="block text-xs font-semibold uppercase tracking-wider text-saffron-400">
                      {isMarathi ? 'ई-मेल' : 'Email'}
                    </span>
                    <a href={`mailto:${ORGANIZATION.contact.email}`} className="text-slate-300 hover:text-white break-all">
                      {ORGANIZATION.contact.email}
                    </a>
                  </div>
                </div>
                <div className="flex items-start gap-3.5">
                  <Instagram className="w-4 h-4 text-saffron-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="block text-xs font-semibold uppercase tracking-wider text-saffron-400">
                      Instagram
                    </span>
                    <a
                      href={ORGANIZATION.contact.instagram}
                      target="_blank"
                      rel="noreferrer"
                      className="text-slate-300 hover:text-white break-all"
                    >
                      @bhartiyakamgarunion
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </aside>

          {/* Tabbed Form Card */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-md overflow-hidden">
            <div className="grid grid-cols-2 border-b border-slate-200 bg-slate-50">
              <button
                type="button"
                onClick={() => setTab('enquiry')}
                className={`py-4 text-sm font-bold border-b-[3px] transition-colors flex items-center justify-center gap-2 ${
                  tab === 'enquiry'
                    ? 'bg-white text-navy-900 border-saffron-500'
                    : 'text-slate-500 border-transparent hover:text-navy-900'
                }`}
              >
                <Send className="w-4 h-4" />
                General Enquiry
              </button>
              <button
                type="button"
                onClick={() => setTab('grievance')}
                className={`py-4 text-sm font-bold border-b-[3px] transition-colors flex items-center justify-center gap-2 ${
                  tab === 'grievance'
                    ? 'bg-white text-navy-900 border-saffron-500'
                    : 'text-slate-500 border-transparent hover:text-navy-900'
                }`}
              >
                <ShieldAlert className="w-4 h-4" />
                Submit Grievance
              </button>
            </div>

            {tab === 'enquiry' ? (
              <form onSubmit={submitContact} noValidate className="p-6 sm:p-8 space-y-5">
                {contactOk && (
                  <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{contactOk}</span>
                  </div>
                )}
                {contactErr && (
                  <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                    <span>{contactErr}</span>
                  </div>
                )}

                <div className="grid sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-sm font-semibold text-navy-900 mb-1.5">Name *</label>
                    <input
                      type="text"
                      value={contact.name}
                      onChange={(e) => setContact({ ...contact, name: e.target.value })}
                      placeholder="Your full name"
                      className={fieldCls}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-navy-900 mb-1.5">Mobile Number *</label>
                    <input
                      type="tel"
                      value={contact.mobile}
                      onChange={(e) => setContact({ ...contact, mobile: e.target.value })}
                      placeholder="e.g. 9876543210"
                      className={fieldCls}
                    />
                  </div>
                </div>
                <div className="grid sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-sm font-semibold text-navy-900 mb-1.5">Email *</label>
                    <input
                      type="email"
                      value={contact.email}
                      onChange={(e) => setContact({ ...contact, email: e.target.value })}
                      placeholder="you@example.com"
                      className={fieldCls}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-navy-900 mb-1.5">Subject *</label>
                    <input
                      type="text"
                      value={contact.subject}
                      onChange={(e) => setContact({ ...contact, subject: e.target.value })}
                      placeholder="Reason for contacting"
                      className={fieldCls}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-navy-900 mb-1.5">Message *</label>
                  <textarea
                    rows={4}
                    value={contact.message}
                    onChange={(e) => setContact({ ...contact, message: e.target.value })}
                    placeholder="Write your message here..."
                    className={fieldCls}
                  />
                </div>
                <button
                  type="submit"
                  disabled={contactLoading}
                  className="w-full inline-flex items-center justify-center gap-2 bg-saffron-500 hover:bg-saffron-600 disabled:opacity-60 text-white font-bold py-3.5 rounded-xl transition-colors"
                >
                  {contactLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  {contactLoading ? 'Sending...' : 'Send Enquiry'}
                </button>
              </form>
            ) : (
              <form onSubmit={submitGrievance} noValidate className="p-6 sm:p-8 space-y-5">
                <p className="text-xs text-slate-500 bg-slate-50 border border-slate-200 rounded-xl p-3">
                  Grievances are recorded confidentially and visible only to authorized union administrators.
                </p>

                {grievOk && (
                  <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm space-y-1">
                    <div className="flex items-center gap-2 font-bold">
                      <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                      Grievance Recorded Confidentially
                    </div>
                    <p>{grievOk.msg}</p>
                    <p className="font-mono font-bold text-navy-900">Reference: {grievOk.code}</p>
                    <button
                      type="button"
                      onClick={copyGrievanceReference}
                      className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-white px-3 py-2 text-xs font-bold text-navy-900"
                    >
                      {grievCopied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      {grievCopied ? 'Copied' : 'Copy Reference'}
                    </button>
                    <p className="text-xs text-emerald-700">
                      Save or copy this code now. It is not sent automatically by email or SMS.
                    </p>
                  </div>
                )}
                {grievErr && (
                  <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                    <span>{grievErr}</span>
                  </div>
                )}

                <div className="grid sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-sm font-semibold text-navy-900 mb-1.5">Full Name *</label>
                    <input
                      type="text"
                      value={grievance.full_name}
                      onChange={(e) => setGrievance({ ...grievance, full_name: e.target.value })}
                      placeholder="Your full name"
                      className={fieldCls}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-navy-900 mb-1.5">Mobile Number *</label>
                    <input
                      type="tel"
                      value={grievance.mobile}
                      onChange={(e) => setGrievance({ ...grievance, mobile: e.target.value })}
                      placeholder="e.g. 9876543210"
                      className={fieldCls}
                    />
                  </div>
                </div>
                <div className="grid sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-sm font-semibold text-navy-900 mb-1.5">
                      Email <span className="text-slate-400 font-normal">(Optional)</span>
                    </label>
                    <input
                      type="email"
                      value={grievance.email}
                      onChange={(e) => setGrievance({ ...grievance, email: e.target.value })}
                      placeholder="you@example.com"
                      className={fieldCls}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-navy-900 mb-1.5">
                      Company / Site <span className="text-slate-400 font-normal">(Optional)</span>
                    </label>
                    <input
                      type="text"
                      value={grievance.company}
                      onChange={(e) => setGrievance({ ...grievance, company: e.target.value })}
                      placeholder="Workplace name"
                      className={fieldCls}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-navy-900 mb-1.5">Issue Category *</label>
                  <select
                    value={grievance.category}
                    onChange={(e) => setGrievance({ ...grievance, category: e.target.value })}
                    className={fieldCls}
                  >
                    {GRIEVANCE_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-navy-900 mb-1.5">
                    Describe Your Grievance *
                  </label>
                  <textarea
                    rows={4}
                    value={grievance.description}
                    onChange={(e) => setGrievance({ ...grievance, description: e.target.value })}
                    placeholder="Share relevant details (kept confidential)..."
                    className={fieldCls}
                  />
                </div>
                <button
                  type="submit"
                  disabled={grievLoading}
                  className="w-full inline-flex items-center justify-center gap-2 bg-navy-900 hover:bg-navy-800 disabled:opacity-60 text-white font-bold py-3.5 rounded-xl transition-colors"
                >
                  {grievLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldAlert className="w-4 h-4" />}
                  {grievLoading ? 'Submitting...' : 'Submit Grievance Confidentially'}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
