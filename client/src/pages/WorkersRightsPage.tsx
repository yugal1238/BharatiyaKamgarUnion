import { Link } from 'react-router-dom';
import {
  BadgeIndianRupee,
  HardHat,
  Scale,
  Clock,
  Shield,
  HeartHandshake,
  MessageSquareWarning,
  Ban,
  AlertCircle,
  ArrowRight,
  Check,
} from 'lucide-react';
import { PageHero } from '../components/PageHero';
import { useLanguage } from '../context/LanguageContext';
import { translatePublicContent } from '../i18n/publicContent';

const RIGHTS_TOPICS = [
  {
    id: 'minimum-wages',
    icon: BadgeIndianRupee,
    title: 'Minimum Wages',
    summary:
      'Workers are generally entitled to receive wages that meet or exceed applicable statutory minimum rates notified by the relevant Central or State Government for their category of work.',
    points: [
      'Wages should be paid on time and in a lawful manner without unauthorized deductions.',
      'Wage slips or basic payment records help workers verify earnings, allowances, and deductions.',
      'Minimum wage rates may vary by state, sector, and skill level (unskilled, semi-skilled, skilled).',
    ],
  },
  {
    id: 'workplace-safety',
    icon: HardHat,
    title: 'Workplace Safety',
    summary:
      'Every worker deserves a safe, hygienic, and reasonably protected work environment designed to reduce avoidable occupational hazards and health risks.',
    points: [
      'Appropriate protective gear, safety signage, and equipment maintenance should be in place where risks exist.',
      'Workers benefit from basic safety instructions, emergency exits, and first-aid readiness.',
      'Safety concerns should be raised promptly through proper workplace or union channels.',
    ],
  },
  {
    id: 'fair-treatment',
    icon: Scale,
    title: 'Fair Treatment',
    summary:
      'Dignity at work means being treated respectfully, professionally, and fairly in everyday duties, communication, and employment-related decisions.',
    points: [
      'Clear appointment terms, roles, and workplace rules help prevent misunderstandings.',
      'Workers should not be subjected to intimidation, verbal abuse, or arbitrary punitive measures.',
      'Transparent, documented communication encourages accountability and mutual respect.',
    ],
  },
  {
    id: 'working-hours',
    icon: Clock,
    title: 'Working Hours & Overtime',
    summary:
      'Applicable labour norms generally set limits on daily and weekly working hours, provide for rest intervals and weekly days off, and address extra compensation for overtime work.',
    points: [
      'Standard hours, shift timings, and rest breaks depend on the applicable establishment laws.',
      'Work beyond prescribed normal hours is generally addressed under applicable overtime rules.',
      'Keeping personal records of shifts and hours worked supports clear wage verification.',
    ],
  },
  {
    id: 'social-security',
    icon: Shield,
    title: 'Social Security Awareness',
    summary:
      'Depending on eligibility and establishment coverage under Indian law, workers may be covered by social security frameworks such as provident fund, health insurance, gratuity, or maternity benefits.',
    points: [
      'Eligibility depends on factors such as employment status, sector, wage thresholds, and tenure.',
      'Workers should verify whether applicable registration numbers and contribution records are properly maintained.',
      'Awareness of statutory schemes helps workers and families plan for long-term stability.',
    ],
  },
  {
    id: 'employee-welfare',
    icon: HeartHandshake,
    title: 'Employee Welfare',
    summary:
      'Basic welfare facilities contribute directly to health, morale, and dignified day-to-day working life across factories, offices, and field sites.',
    points: [
      'Clean drinking water, sanitation facilities, proper ventilation, and lighting are essential basics.',
      'Rest areas and first-aid provisions help support worker well-being during shifts.',
      'Constructive welfare initiatives strengthen both workforce stability and workplace harmony.',
    ],
  },
  {
    id: 'grievance-representation',
    icon: MessageSquareWarning,
    title: 'Grievance Representation',
    summary:
      'Workers facing legitimate concerns regarding wages, safety, working conditions, or disputes should have respectful, lawful channels to voice those issues and seek fair review.',
    points: [
      'Documenting key dates, communications, and relevant records helps clarify any workplace concern.',
      'Collective representation can help workers articulate issues clearly and constructively.',
      'Confidential grievance submission is available on this portal for review by authorized office bearers.',
    ],
  },
  {
    id: 'anti-discrimination',
    icon: Ban,
    title: 'Protection Against Workplace Discrimination',
    summary:
      'Workplaces should treat individuals fairly based on their role and performance rather than unfair bias or prejudice.',
    points: [
      'Equal dignity and respectful conduct apply to every worker regardless of background or gender.',
      'Workplace harassment and discriminatory practices undermine safety, morale, and fairness.',
      'Concerns about discriminatory conduct can be reported confidentially for guidance and support.',
    ],
  },
];

export function WorkersRightsPage() {
  const { language } = useLanguage();
  const mr = language === 'mr';
  const content = (text: string) => translatePublicContent(text, language);
  return (
    <div>
      <PageHero
        eyebrow={mr ? 'कामगार जागृती' : 'Worker Awareness'}
        title={mr ? 'कामगारांचे अधिकार' : "Workers' Rights"}
        subtitle={mr ? 'कामाच्या ठिकाणावरील संरक्षण, कल्याण आणि कामाचा सन्मान याबद्दल सोपी सामान्य माहिती.' : 'Clear, easy-to-understand general awareness covering key workplace protections, welfare, and dignity of labour.'}
        breadcrumb={mr ? 'कामगारांचे अधिकार' : "Workers' Rights"}
      />

      {/* General Information Disclaimer */}
      <section className="bg-saffron-50 border-b border-saffron-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-saffron-700 shrink-0 mt-0.5" />
          <p className="text-xs sm:text-sm text-navy-900 leading-relaxed">
            <strong>{mr ? 'महत्त्वाची सूचना:' : 'Important Notice:'}</strong>{' '}
            {mr ? 'या पृष्ठावरील माहिती फक्त सामान्य शैक्षणिक आणि कामगार जागृतीसाठी आहे. ती वैयक्तिक कायदेशीर सल्ला नाही. विशिष्ट अधिकार लागू केंद्रीय/राज्य कायदे, उद्योग नियम आणि नोकरीच्या अटींवर अवलंबून असतात.' : 'The content on this page is provided solely for general educational and worker awareness purposes. It does not constitute personalized legal advice. Specific rights and entitlements depend on applicable Central/State laws, industry rules, and individual employment terms.'}
          </p>
        </div>
      </section>

      {/* Quick Anchor Bar */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap gap-2">
          {RIGHTS_TOPICS.map((topic) => (
            <a
              key={topic.id}
              href={`#${topic.id}`}
              className="px-3.5 py-1.5 rounded-full bg-slate-100 hover:bg-navy-900 hover:text-white text-xs font-semibold text-slate-700 transition-colors"
            >
              {content(topic.title)}
            </a>
          ))}
        </div>
      </div>

      {/* Topics Grid */}
      <section className="py-16 sm:py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-6">
            {RIGHTS_TOPICS.map((topic) => {
              const Icon = topic.icon;
              return (
                <article
                  key={topic.id}
                  id={topic.id}
                  className="scroll-mt-32 bg-white rounded-2xl border border-slate-200 p-7 sm:p-8 shadow-sm hover:border-saffron-400 hover:shadow-md transition-all"
                >
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 rounded-xl bg-navy-900 text-saffron-400 flex items-center justify-center shrink-0">
                      <Icon className="w-6 h-6" />
                    </div>
                    <h2 className="text-xl font-bold text-navy-900">{content(topic.title)}</h2>
                  </div>
                  <p className="text-slate-600 text-sm sm:text-base leading-relaxed mb-5">
                    {content(topic.summary)}
                  </p>
                  <ul className="space-y-2.5">
                    {topic.points.map((pt) => (
                      <li key={pt} className="flex items-start gap-2.5 text-sm text-slate-700">
                        <Check className="w-4 h-4 text-saffron-600 shrink-0 mt-0.5" />
                        <span>{content(pt)}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Need Support CTA */}
      <section className="py-16 bg-white border-t border-slate-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-navy-900">
            {content('Need to Raise a Workplace Concern?')}
          </h2>
          <p className="mt-3 text-slate-600 max-w-2xl mx-auto">
            {content('You can submit a general enquiry or log a confidential workplace grievance through our Contact page, or apply to become a member of Bhartiya Kamgar Union.')}
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-4">
            <Link
              to="/contact?tab=grievance"
              className="inline-flex items-center gap-2 bg-navy-900 hover:bg-navy-800 text-white font-semibold px-6 py-3 rounded-xl transition-colors"
            >
              {content('Submit a Confidential Grievance')}
            </Link>
            <Link
              to="/membership"
              className="inline-flex items-center gap-2 bg-saffron-500 hover:bg-saffron-600 text-white font-semibold px-6 py-3 rounded-xl transition-colors"
            >
              {content('Become a Member')} <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
