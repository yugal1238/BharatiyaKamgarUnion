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

export function MembershipPage() {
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
            <div className="lg:col-span-8">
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
