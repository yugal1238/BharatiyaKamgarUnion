import { useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  AlertCircle,
  Lock,
  Loader2,
  UserPlus,
  ShieldCheck,
  FileCheck2,
  Copy,
  Check,
} from 'lucide-react';
import { PageHero } from '../components/PageHero';
import { MEMBERSHIP_CATEGORIES, ORGANIZATION } from '../config/organization';
import { useLanguage } from '../context/LanguageContext';
import { ApiError, apiRequest } from '../services/api';

interface FormState {
  full_name: string;
  mobile: string;
  email: string;
  date_of_birth: string;
  gender: string;
  address: string;
  occupation: string;
  designation: string;
  salary: string;
  company: string;
  work_location: string;
  category: string;
  message: string;
}

const initialForm: FormState = {
  full_name: '',
  mobile: '',
  email: '',
  date_of_birth: '',
  gender: '',
  address: '',
  occupation: '',
  designation: '',
  salary: '',
  company: '',
  work_location: '',
  category: MEMBERSHIP_CATEGORIES[0],
  message: '',
};

const mobilePattern = /^(\+91[\s-]?)?[6-9]\d{9}$/;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const MEMBERSHIP_BENEFITS = [
  {
    en: {
      title: "Protection of Workers' Rights",
      description: 'Support in protecting workers’ constitutional and legal rights, and standing against injustice, exploitation, and discrimination.',
    },
    mr: {
      title: 'कामगारांच्या हक्कांचे संरक्षण',
      description: 'कामगारांच्या घटनात्मक व कायदेशीर हक्कांचे संरक्षण तसेच अन्याय, शोषण आणि भेदभावाविरुद्ध संघटनेचे पाठबळ.',
    },
  },
  {
    en: {
      title: 'Legal Guidance and Assistance',
      description: 'Guidance on labour laws, employment disputes, workplace harassment, and unfair termination, with support where needed.',
    },
    mr: {
      title: 'कायदेशीर मार्गदर्शन व सहाय्य',
      description: 'कामगार कायदे, नोकरीसंबंधित वाद, कामाच्या ठिकाणी होणारा छळ आणि अन्यायकारक सेवासमाप्ती याबाबत मार्गदर्शन व सहाय्य.',
    },
  },
  {
    en: {
      title: 'Fair Wages and Financial Rights',
      description: 'Representation for wage increases, unpaid wages, minimum wages, overtime pay, bonuses, and other financial rights.',
    },
    mr: {
      title: 'योग्य वेतन व आर्थिक हक्कांचे संरक्षण',
      description: 'वेतनवाढ, थकीत वेतन, किमान वेतन, अतिरिक्त कामाचा मोबदला, बोनस आणि इतर आर्थिक हक्कांसाठी प्रतिनिधित्व.',
    },
  },
  {
    en: {
      title: 'Job Security',
      description: 'Union support against unlawful layoffs, unfair suspension, and termination.',
    },
    mr: {
      title: 'नोकरीची सुरक्षितता',
      description: 'बेकायदेशीर कामगार कपात, अन्यायकारक निलंबन आणि सेवासमाप्तीविरुद्ध संघटनेचे पाठबळ.',
    },
  },
  {
    en: {
      title: 'Collective Bargaining',
      description: 'Collective negotiations and representation with management on wages, working conditions, service benefits, and worker welfare.',
    },
    mr: {
      title: 'सामूहिक वाटाघाटी',
      description: 'वेतनवाढ, कामाच्या अटी, सेवा-सुविधा आणि कामगार कल्याणाच्या विविध विषयांवर व्यवस्थापनासोबत सामूहिक वाटाघाटी व प्रतिनिधित्व.',
    },
  },
  {
    en: {
      title: 'Worker Welfare and Statutory Benefits',
      description: 'Guidance and assistance in accessing Provident Fund (PF), ESIC, gratuity, pension, maternity benefits, paid leave, and other applicable statutory benefits.',
    },
    mr: {
      title: 'कामगार कल्याण व वैधानिक लाभ',
      description: 'भविष्य निर्वाह निधी (PF), कर्मचारी राज्य विमा योजना (ESIC), ग्रॅच्युइटी, निवृत्तिवेतन, प्रसूती लाभ, पगारी रजा आणि इतर लागू वैधानिक लाभ मिळविण्यासाठी मार्गदर्शन व सहाय्य.',
    },
  },
  {
    en: {
      title: 'Resolution of Workers’ Grievances',
      description: 'Efforts and representation to resolve workplace problems, management-related complaints, unfair treatment, and industrial disputes.',
    },
    mr: {
      title: 'कामगारांच्या तक्रारींचे निवारण',
      description: 'कामाच्या ठिकाणी उद्भवणाऱ्या समस्या, व्यवस्थापनाशी संबंधित तक्रारी, अन्यायकारक वागणूक आणि औद्योगिक वाद सोडविण्यासाठी प्रयत्न व प्रतिनिधित्व.',
    },
  },
  {
    en: {
      title: 'Safe and Respectful Workplaces',
      description: 'Ongoing efforts to promote worker safety, health, equal opportunities, and a dignified working environment.',
    },
    mr: {
      title: 'सुरक्षित व सन्मानजनक कार्यस्थळ',
      description: 'कामगारांच्या सुरक्षिततेसाठी, आरोग्यासाठी, समान संधींसाठी आणि सन्मानजनक कामाच्या वातावरणासाठी सातत्यपूर्ण प्रयत्न.',
    },
  },
  {
    en: {
      title: 'Worker Awareness and Empowerment',
      description: 'Information and guidance on labour laws, constitutional rights, government welfare schemes, and employment-related issues.',
    },
    mr: {
      title: 'कामगारांमध्ये जनजागृती व सक्षमीकरण',
      description: 'कामगार कायदे, घटनात्मक अधिकार, शासकीय कल्याणकारी योजना आणि रोजगारासंबंधित विविध विषयांची माहिती व मार्गदर्शन.',
    },
  },
  {
    en: {
      title: 'Collective Strength and Solidarity',
      description: 'A union that stands with workers in difficult times, advocates for their fair rights, and works for the collective good.',
    },
    mr: {
      title: 'संघटित शक्ती व एकजुटीचे पाठबळ',
      description: 'संकटाच्या काळात कामगारांच्या पाठीशी उभी राहणारी, त्यांच्या न्याय्य हक्कांसाठी संघर्ष करणारी आणि सामूहिक हितासाठी कार्य करणारी संघटना.',
    },
  },
] as const;

export function MembershipPage() {
  const { language } = useLanguage();
  const isMarathi = language === 'mr';
  const [form, setForm] = useState<FormState>(initialForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [successRef, setSuccessRef] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const copyReference = async () => {
    if (!successRef) return;
    try {
      await navigator.clipboard.writeText(successRef);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const updateField = (key: keyof FormState, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const validateClient = (): Record<string, string> => {
    const e: Record<string, string> = {};
    if (form.full_name.trim().length < 2) e.full_name = 'Please enter your full name.';
    if (!mobilePattern.test(form.mobile.replace(/\s+/g, ''))) {
      e.mobile = 'Enter a valid 10-digit Indian mobile number (e.g. 9876543210).';
    }
    if (!emailPattern.test(form.email.trim())) e.email = 'Enter a valid email address.';
    if (!form.date_of_birth) {
      e.date_of_birth = 'Please select your date of birth.';
    } else {
      const dob = new Date(form.date_of_birth);
      const today = new Date();
      let age = today.getFullYear() - dob.getFullYear();
      const m = today.getMonth() - dob.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) age--;
      if (age < 14 || age > 100) e.date_of_birth = 'Age must be between 14 and 100 years.';
    }
    if (form.address.trim().length < 5) e.address = 'Please enter your residential address.';
    if (form.occupation.trim().length < 2) e.occupation = 'Please enter your occupation or role.';
    if (form.designation.trim().length < 2) e.designation = 'Please enter your job designation.';
    const salary = Number(form.salary);
    if (!form.salary.trim()) {
      e.salary = 'Please enter your monthly salary.';
    } else if (!Number.isFinite(salary) || salary < 0) {
      e.salary = 'Enter a valid salary amount.';
    }
    if (form.company.trim().length < 2) e.company = 'Please enter your company or organization name.';
    if (form.work_location.trim().length < 2) e.work_location = 'Please enter your work location.';
    if (!form.category) e.category = 'Please choose a membership category.';
    return e;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setServerError(null);
    const clientErrors = validateClient();
    if (Object.keys(clientErrors).length > 0) {
      setErrors(clientErrors);
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiRequest<{ reference_code: string; message: string }>('/memberships', {
        method: 'POST',
        body: JSON.stringify(form),
      });
      setSuccessRef(res.reference_code);
      setForm(initialForm);
      setErrors({});
      window.scrollTo({ top: 180, behavior: 'smooth' });
    } catch (err) {
      if (err instanceof ApiError) {
        setServerError(err.message);
        if (err.details) setErrors(err.details);
      } else {
        setServerError('Unable to submit application right now. Please try again later.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass = (field: string) =>
    `w-full px-4 py-2.5 rounded-xl border text-sm bg-white transition-colors outline-none focus:ring-2 ${
      errors[field]
        ? 'border-rose-400 focus:ring-rose-200 focus:border-rose-500'
        : 'border-slate-300 focus:ring-saffron-200 focus:border-saffron-500'
    }`;

  return (
    <div>
      <PageHero
        eyebrow="Join the Union"
        title="Membership Registration"
        subtitle={`Submit your application to join ${ORGANIZATION.name}. All personal information is kept strictly confidential.`}
        breadcrumb="Membership"
      />

      <section className="py-14 sm:py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <section className="mb-12 overflow-hidden rounded-3xl bg-white shadow-sm border border-slate-200">
            <div className="bg-navy-900 px-6 py-8 sm:px-10 sm:py-10 text-white">
              <p className="text-sm font-bold uppercase tracking-wider text-saffron-400">
                {isMarathi ? 'सभासदत्वाचे फायदे' : 'Membership Benefits'}
              </p>
              <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold">
                {isMarathi ? 'तुमचा हक्क, तुमचा आवाज, तुमची ताकद!' : 'Your rights, your voice, your strength!'}
              </h2>
              <p className="mt-3 max-w-3xl text-sm sm:text-base leading-relaxed text-slate-300">
                {isMarathi
                  ? 'दररोज एका रुपयापेक्षाही कमी खर्चात भारतीय कामगार युनियनचे सभासद व्हा आणि आपल्या न्याय्य हक्कांसाठी, सन्मानासाठी व सुरक्षित भविष्यासाठी संघटित शक्तीचा भाग बना.'
                  : 'Join Bhartiya Kamgar Union for less than one rupee per day and become part of a united force for your fair rights, dignity, and a secure future.'}
              </p>
              <div className="mt-6 inline-flex flex-col rounded-2xl bg-white/10 px-5 py-3 ring-1 ring-white/15">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-300">
                  {isMarathi ? 'वार्षिक सभासदत्व शुल्क' : 'Annual Membership Fee'}
                </span>
                <span className="mt-0.5 text-2xl font-extrabold text-white">
                  {isMarathi ? 'फक्त ₹२६०/-' : 'Only ₹260'}
                </span>
              </div>
            </div>

            <div className="p-6 sm:p-10">
              <div className="grid gap-4 md:grid-cols-2">
                {MEMBERSHIP_BENEFITS.map((benefit, index) => {
                  const localizedBenefit = isMarathi ? benefit.mr : benefit.en;
                  return (
                    <article key={localizedBenefit.title} className="flex gap-4 rounded-2xl border border-slate-200 p-5">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-saffron-100 text-sm font-extrabold text-saffron-700">
                        {index + 1}
                      </span>
                      <div>
                        <h3 className="font-bold text-navy-900">{localizedBenefit.title}</h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{localizedBenefit.description}</p>
                      </div>
                    </article>
                  );
                })}
              </div>

              <div className="mt-8 rounded-2xl bg-slate-50 p-6 sm:p-8">
                <h3 className="text-xl font-extrabold text-navy-900">
                  {isMarathi ? 'भारतीय कामगार युनियनचे सभासद का व्हावे?' : 'Why become a member of Bhartiya Kamgar Union?'}
                </h3>
                <p className="mt-3 font-semibold text-slate-700">
                  {isMarathi
                    ? 'कोणत्याही कामगाराला अन्यायाविरुद्ध एकट्याने संघर्ष करावा लागू नये, ही आमची भूमिका आहे.'
                    : 'Our position is clear: no worker should have to fight injustice alone.'}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">
                  {isMarathi
                    ? 'परमपूज्य डॉ. बाबासाहेब आंबेडकर यांच्या संविधानातील स्वातंत्र्य, समता, बंधुता आणि न्याय या मूल्यांच्या आधारे, संस्थापक स्वर्गीय श्री. उल्हास म्हात्रे यांच्या विचारांचा व कार्याचा वारसा पुढे नेत भारतीय कामगार युनियन प्रत्येक कामगाराच्या न्याय्य हक्कांसाठी आणि सन्मानासाठी कटिबद्ध आहे.'
                    : 'Guided by the constitutional values of liberty, equality, fraternity, and justice, and carrying forward the legacy and work of our founder, Late Shri Ulhas Mhatre, Bhartiya Kamgar Union is committed to every worker’s fair rights and dignity.'}
                </p>
                <blockquote className="mt-5 border-l-4 border-saffron-500 pl-4 font-bold text-navy-900">
                  {isMarathi
                    ? '“परमपूज्य डॉ. बाबासाहेब आंबेडकरांच्या संविधानानुसार कामगारांनी कामगारांसाठी चालविलेली फक्त एकमेव संघटना.”'
                    : '“The one and only union run by workers, for workers, in accordance with the Constitution of the revered Dr. Babasaheb Ambedkar.”'}
                </blockquote>
                <p className="mt-5 font-semibold leading-relaxed text-navy-900">
                  {isMarathi
                    ? 'कामगारांची एकजूट — हीच आमची ताकद! कामगारांचा हक्क — हाच आमचा संघर्ष! कामगारांचा सन्मान — हेच आमचे ध्येय!'
                    : 'Workers’ unity — our strength! Workers’ rights — our struggle! Workers’ dignity — our goal!'}
                </p>
                <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-extrabold text-navy-900">
                      {isMarathi ? 'आजच सभासद व्हा!' : 'Join today!'}
                    </p>
                    <p className="mt-1 text-sm text-slate-600">
                      {isMarathi
                        ? 'अल्प शुल्क, भक्कम पाठबळ आणि न्याय्य हक्कांसाठी संघटित बळ!'
                        : 'A small fee, strong support, and collective strength for fair rights!'}
                    </p>
                  </div>
                  <a
                    href="#membership-application"
                    className="inline-flex shrink-0 items-center justify-center rounded-xl bg-saffron-500 px-6 py-3 font-bold text-white transition-colors hover:bg-saffron-600"
                  >
                    {isMarathi ? 'सभासदत्वासाठी अर्ज करा' : 'Apply for Membership'}
                  </a>
                </div>
              </div>
            </div>
          </section>

          <div className="grid lg:grid-cols-12 gap-10 items-start">
            {/* Sidebar Info */}
            <aside className="lg:col-span-4 space-y-6">
              <div className="bg-navy-900 text-white rounded-2xl p-7 shadow-lg">
                <div className="w-11 h-11 rounded-xl bg-saffron-500/20 text-saffron-400 flex items-center justify-center mb-4">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <h2 className="text-xl font-bold mb-2">Privacy &amp; Confidentiality</h2>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Private member information is never displayed publicly on this website. Your application is stored securely in our backend database and accessible only to authorized union administrators for review.
                </p>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-7 shadow-sm space-y-4">
                <h3 className="font-bold text-navy-900 flex items-center gap-2">
                  <FileCheck2 className="w-5 h-5 text-saffron-500" />
                  Application Process
                </h3>
                <ol className="space-y-3 text-sm text-slate-600">
                  <li className="flex gap-3">
                    <span className="w-6 h-6 rounded-full bg-saffron-100 text-saffron-700 text-xs font-bold flex items-center justify-center shrink-0">
                      1
                    </span>
                    <span>Complete all required fields accurately and submit the online form.</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="w-6 h-6 rounded-full bg-saffron-100 text-saffron-700 text-xs font-bold flex items-center justify-center shrink-0">
                      2
                    </span>
                    <span>Save the generated application reference code for your records.</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="w-6 h-6 rounded-full bg-saffron-100 text-saffron-700 text-xs font-bold flex items-center justify-center shrink-0">
                      3
                    </span>
                    <span>Authorized committee members review your application through the admin portal.</span>
                  </li>
                </ol>
              </div>
            </aside>

            {/* Registration Form */}
            <div id="membership-application" className="lg:col-span-8">
              {successRef ? (
                <div className="bg-white rounded-2xl border border-emerald-200 shadow-md p-8 sm:p-10 text-center">
                  <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-5">
                    <CheckCircle2 className="w-9 h-9" />
                  </div>
                  <h2 className="text-2xl font-extrabold text-navy-900">
                    Application Submitted Successfully
                  </h2>
                  <p className="mt-3 text-slate-600 max-w-lg mx-auto">
                    Thank you for applying to join {ORGANIZATION.name}. Your membership application has been securely recorded and is pending review by the administration.
                  </p>
                  <div className="mt-6 inline-block px-6 py-3 rounded-xl bg-slate-100 border border-slate-300">
                    <span className="block text-[11px] uppercase tracking-widest text-slate-500 font-semibold">
                      Application Reference Code
                    </span>
                    <span className="block text-xl font-extrabold text-navy-900 tracking-wider mt-0.5 break-all">
                      {successRef}
                    </span>
                  </div>
                  <p className="mt-4 text-xs text-slate-500">
                    Save or copy this code now. It is not sent automatically by email or SMS.
                  </p>
                  <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={copyReference}
                      className="inline-flex items-center gap-2 border border-slate-300 bg-white hover:bg-slate-50 text-navy-900 font-semibold px-5 py-3 rounded-xl transition-colors"
                    >
                      {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                      {copied ? 'Copied' : 'Copy Reference'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setSuccessRef(null)}
                      className="inline-flex items-center gap-2 bg-navy-900 hover:bg-navy-800 text-white font-semibold px-6 py-3 rounded-xl transition-colors"
                    >
                      Submit Another Application
                    </button>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  noValidate
                  className="bg-white rounded-2xl border border-slate-200 shadow-md p-6 sm:p-10 space-y-6"
                >
                  <div className="border-b border-slate-200 pb-5">
                    <h2 className="text-2xl font-extrabold text-navy-900 flex items-center gap-2.5">
                      <UserPlus className="w-6 h-6 text-saffron-500" />
                      Membership Application Form
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                      Fields marked with <span className="text-rose-500 font-semibold">*</span> are required.
                    </p>
                  </div>

                  {serverError && (
                    <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 flex items-start gap-3 text-sm">
                      <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-rose-600" />
                      <span>{serverError}</span>
                    </div>
                  )}

                  {/* Personal Details */}
                  <div className="grid sm:grid-cols-2 gap-5">
                    <div className="sm:col-span-2">
                      <label htmlFor="full_name" className="block text-sm font-semibold text-navy-900 mb-1.5">
                        Full Name <span className="text-rose-500">*</span>
                      </label>
                      <input
                        id="full_name"
                        type="text"
                        value={form.full_name}
                        onChange={(e) => updateField('full_name', e.target.value)}
                        placeholder="Enter your full legal name"
                        className={inputClass('full_name')}
                      />
                      {errors.full_name && <p className="mt-1 text-xs text-rose-600">{errors.full_name}</p>}
                    </div>

                    <div>
                      <label htmlFor="mobile" className="block text-sm font-semibold text-navy-900 mb-1.5">
                        Mobile Number <span className="text-rose-500">*</span>
                      </label>
                      <input
                        id="mobile"
                        type="tel"
                        value={form.mobile}
                        onChange={(e) => updateField('mobile', e.target.value)}
                        placeholder="e.g. 9876543210"
                        className={inputClass('mobile')}
                      />
                      {errors.mobile && <p className="mt-1 text-xs text-rose-600">{errors.mobile}</p>}
                    </div>

                    <div>
                      <label htmlFor="email" className="block text-sm font-semibold text-navy-900 mb-1.5">
                        Email Address <span className="text-rose-500">*</span>
                      </label>
                      <input
                        id="email"
                        type="email"
                        value={form.email}
                        onChange={(e) => updateField('email', e.target.value)}
                        placeholder="you@example.com"
                        className={inputClass('email')}
                      />
                      {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email}</p>}
                    </div>

                    <div>
                      <label htmlFor="date_of_birth" className="block text-sm font-semibold text-navy-900 mb-1.5">
                        Date of Birth <span className="text-rose-500">*</span>
                      </label>
                      <input
                        id="date_of_birth"
                        type="date"
                        value={form.date_of_birth}
                        onChange={(e) => updateField('date_of_birth', e.target.value)}
                        className={inputClass('date_of_birth')}
                      />
                      {errors.date_of_birth && (
                        <p className="mt-1 text-xs text-rose-600">{errors.date_of_birth}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="gender" className="block text-sm font-semibold text-navy-900 mb-1.5">
                        Gender <span className="text-slate-400 font-normal">(Optional)</span>
                      </label>
                      <select
                        id="gender"
                        value={form.gender}
                        onChange={(e) => updateField('gender', e.target.value)}
                        className={inputClass('gender')}
                      >
                        <option value="">Prefer not to say / Select</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>

                    <div className="sm:col-span-2">
                      <label htmlFor="address" className="block text-sm font-semibold text-navy-900 mb-1.5">
                        Residential Address <span className="text-rose-500">*</span>
                      </label>
                      <textarea
                        id="address"
                        rows={2}
                        value={form.address}
                        onChange={(e) => updateField('address', e.target.value)}
                        placeholder="House/Flat, Street, Locality, City, State, PIN code"
                        className={inputClass('address')}
                      />
                      {errors.address && <p className="mt-1 text-xs text-rose-600">{errors.address}</p>}
                    </div>
                  </div>

                  {/* Work Details */}
                  <div className="pt-4 border-t border-slate-200 grid sm:grid-cols-2 gap-5">
                    <div>
                      <label htmlFor="occupation" className="block text-sm font-semibold text-navy-900 mb-1.5">
                        Occupation <span className="text-rose-500">*</span>
                      </label>
                      <input
                        id="occupation"
                        type="text"
                        value={form.occupation}
                        onChange={(e) => updateField('occupation', e.target.value)}
                        placeholder="e.g. Technician, Operator, Driver"
                        className={inputClass('occupation')}
                      />
                      {errors.occupation && <p className="mt-1 text-xs text-rose-600">{errors.occupation}</p>}
                    </div>

                    <div>
                      <label htmlFor="designation" className="block text-sm font-semibold text-navy-900 mb-1.5">
                        Designation <span className="text-rose-500">*</span>
                      </label>
                      <input
                        id="designation"
                        type="text"
                        value={form.designation}
                        onChange={(e) => updateField('designation', e.target.value)}
                        placeholder="e.g. Senior Operator"
                        className={inputClass('designation')}
                      />
                      {errors.designation && <p className="mt-1 text-xs text-rose-600">{errors.designation}</p>}
                    </div>

                    <div>
                      <label htmlFor="salary" className="block text-sm font-semibold text-navy-900 mb-1.5">
                        Monthly Salary (INR) <span className="text-rose-500">*</span>
                      </label>
                      <input
                        id="salary"
                        type="number"
                        min="0"
                        step="0.01"
                        inputMode="decimal"
                        value={form.salary}
                        onChange={(e) => updateField('salary', e.target.value)}
                        placeholder="e.g. 25000"
                        className={inputClass('salary')}
                      />
                      {errors.salary && <p className="mt-1 text-xs text-rose-600">{errors.salary}</p>}
                    </div>

                    <div>
                      <label htmlFor="company" className="block text-sm font-semibold text-navy-900 mb-1.5">
                        Company / Organization <span className="text-rose-500">*</span>
                      </label>
                      <input
                        id="company"
                        type="text"
                        value={form.company}
                        onChange={(e) => updateField('company', e.target.value)}
                        placeholder="Current employer or workplace"
                        className={inputClass('company')}
                      />
                      {errors.company && <p className="mt-1 text-xs text-rose-600">{errors.company}</p>}
                    </div>

                    <div>
                      <label htmlFor="work_location" className="block text-sm font-semibold text-navy-900 mb-1.5">
                        Work Location <span className="text-rose-500">*</span>
                      </label>
                      <input
                        id="work_location"
                        type="text"
                        value={form.work_location}
                        onChange={(e) => updateField('work_location', e.target.value)}
                        placeholder="City / Industrial area / Site"
                        className={inputClass('work_location')}
                      />
                      {errors.work_location && (
                        <p className="mt-1 text-xs text-rose-600">{errors.work_location}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="category" className="block text-sm font-semibold text-navy-900 mb-1.5">
                        Membership Category <span className="text-rose-500">*</span>
                      </label>
                      <select
                        id="category"
                        value={form.category}
                        onChange={(e) => updateField('category', e.target.value)}
                        className={inputClass('category')}
                      >
                        {MEMBERSHIP_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                      {errors.category && <p className="mt-1 text-xs text-rose-600">{errors.category}</p>}
                    </div>

                    <div className="sm:col-span-2">
                      <label htmlFor="message" className="block text-sm font-semibold text-navy-900 mb-1.5">
                        Message <span className="text-slate-400 font-normal">(Optional)</span>
                      </label>
                      <textarea
                        id="message"
                        rows={3}
                        value={form.message}
                        onChange={(e) => updateField('message', e.target.value)}
                        placeholder="Share any additional information or questions..."
                        className={inputClass('message')}
                      />
                    </div>
                  </div>

                  <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <p className="text-xs text-slate-500 flex items-center gap-1.5">
                      <Lock className="w-3.5 h-3.5 text-navy-700" />
                      Submitted securely for authorized committee review only.
                    </p>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex items-center justify-center gap-2 bg-saffron-500 hover:bg-saffron-600 disabled:opacity-60 text-white font-bold px-8 py-3.5 rounded-xl shadow-lg shadow-saffron-600/20 transition-all"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Submitting...
                        </>
                      ) : (
                        <>
                          Submit Application
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
