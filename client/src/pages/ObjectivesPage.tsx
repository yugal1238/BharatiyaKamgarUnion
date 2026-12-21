import { Link } from 'react-router-dom';
import {
  BadgeIndianRupee,
  HardHat,
  Scale,
  Users,
  HeartHandshake,
  BookOpen,
  ShieldCheck,
  Handshake,
  ArrowRight,
} from 'lucide-react';
import { PageHero } from '../components/PageHero';
import { useLanguage } from '../context/LanguageContext';

const OBJECTIVES = [
  {
    number: '01',
    icon: Users,
    title: 'Organize & Unite Workers',
    description:
      'Build solidarity among workers across sectors so their shared interests are represented through a strong, democratic, and responsible collective platform.',
  },
  {
    number: '02',
    icon: BadgeIndianRupee,
    title: 'Promote Fair Wages & Timely Payment',
    description:
      'Advocate for fair wage structures, compliance with applicable minimum wage standards, lawful overtime compensation, and timely disbursement of salaries.',
  },
  {
    number: '03',
    icon: HardHat,
    title: 'Advance Workplace Safety & Health',
    description:
      'Encourage safe working conditions, proper protective equipment, emergency preparedness, and respectful attention to occupational health.',
  },
  {
    number: '04',
    icon: Scale,
    title: 'Uphold Dignity & Equal Treatment',
    description:
      'Stand against unfair treatment, workplace harassment, and discrimination, promoting dignity of labour and equal respect for every worker.',
  },
  {
    number: '05',
    icon: BookOpen,
    title: 'Strengthen Workers’ Rights Awareness',
    description:
      'Conduct informational initiatives to help workers understand general labour rights, working hours, leave entitlements, and statutory social security provisions.',
  },
  {
    number: '06',
    icon: ShieldCheck,
    title: 'Support Constructive Grievance Representation',
    description:
      'Assist members in presenting legitimate workplace concerns through lawful, transparent, and well-documented grievance channels.',
  },
  {
    number: '07',
    icon: HeartHandshake,
    title: 'Foster Labour Welfare Initiatives',
    description:
      'Encourage welfare-oriented activities, mutual support, and community programs aimed at improving the well-being of workers and their families.',
  },
  {
    number: '08',
    icon: Handshake,
    title: 'Encourage Ethical & Harmonious Dialogue',
    description:
      'Promote peaceful, constructive communication aimed at sustainable workplaces where workers’ dignity and organizational responsibilities go together.',
  },
];

export function ObjectivesPage() {
  const { language } = useLanguage();
  const mr = language === 'mr';
  const mrTitles = [
    'कामगारांचे संघटन आणि ऐक्य',
    'न्याय्य वेतन आणि वेळेवर देयका',
    'कामस्थळाची सुरक्षितता आणि आरोग्य',
    'सन्मान आणि समान वागणूक',
    'कामगारांच्या अधिकारांची जाणीव',
    'तक्रारींचे न्याय्य प्रतिनिधित्व',
    'कामगार कल्याण उपक्रम',
    'नीतिमान आणि सुसंवादी संवाद',
  ];
  const mrDescriptions = [
    'सर्व क्षेत्रातील कामगारांमध्ये एकजुटीची भावना निर्माण करून त्यांचे सामूहिक हित मजबूत आणि लोकशाही पद्धतीने मांडणे.',
    'न्याय्य वेतन, लागू असलेला किमान वेतन दर, कामाचा हक्क आणि पगाराची वेळीच अदा करण्यासाठी पाठपुरावा करणे.',
    'सुरक्षित कामाची परिस्थिती, योग्य संरक्षण साहित्य, आपत्कालीन तयारी आणि व्यावसायिक आरोग्य वाढवणे.',
    'अन्यायकारक वागणूक, छळ आणि भेदभावाविरुद्ध उभे राहून प्रत्येक कामगाराला सन्मान आणि समानता मिळवून देणे.',
    'कामाचे तास, रजा, सामाजिक सुरक्षितता आणि वैधानिक तरतुदी याबद्दल कामगारांना माहिती देणे.',
    'वेतन, सुरक्षितता किंवा कामाच्या परिस्थितींबाबत असलेल्या तक्रारींसाठी कायदेशीर आणि पारदर्शक प्रतिनिधित्व करणे.',
    'कामगार आणि त्यांच्या कुटुंबांच्या कल्याणासाठी परस्पर सहकार्य आणि समाजहिताच्या उपक्रमांना चालना देणे.',
    'कामगारांचा सन्मान आणि संस्थांची जबाबदारी एकत्र राहतील असा शांततापूर्ण आणि रचनात्मक संवाद पुढे घेणे.',
  ];
  return (
    <div>
      <PageHero
        eyebrow={mr ? 'आमचे उद्दिष्ट आणि दिशा' : 'Our Purpose & Direction'}
        title={mr ? 'आमची उद्दिष्टे' : 'Our Objectives'}
        subtitle={mr ? 'ऐक्य, न्याय्यपणा, सुरक्षितता आणि कामगार कल्याणासाठी भारतीय कामगार युनियनची मार्गदर्शक उद्दिष्टे.' : "The guiding goals that shape Bhartiya Kamgar Union's commitment to unity, fairness, safety, and worker welfare."}
        breadcrumb={mr ? 'आमची उद्दिष्टे' : 'Our Objectives'}
      />

      <section className="py-16 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-6">
            {OBJECTIVES.map((obj, index) => {
              const Icon = obj.icon;
              return (
                <div
                  key={obj.number}
                  className="group relative p-8 rounded-2xl bg-slate-50 border border-slate-200 hover:bg-white hover:border-saffron-400 hover:shadow-lg transition-all"
                >
                  <div className="flex items-start justify-between gap-4 mb-5">
                    <div className="w-12 h-12 rounded-xl bg-navy-900 text-saffron-400 flex items-center justify-center shrink-0">
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="font-display text-3xl font-extrabold text-slate-200 group-hover:text-saffron-200 transition-colors">
                      {obj.number}
                    </span>
                  </div>
                  <h2 className="text-xl font-bold text-navy-900 mb-2.5">{mr ? mrTitles[index] : obj.title}</h2>
                  <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                    {mr ? mrDescriptions[index] : obj.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-16 bg-navy-900 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl sm:text-3xl font-extrabold">
            {mr ? 'कामगारांच्या सन्मानासाठी सामूहिक प्रयत्नात सहभागी व्हा' : 'Be Part of a Collective Effort for Worker Dignity'}
          </h2>
          <p className="mt-3 text-slate-300 max-w-2xl mx-auto">
            {mr ? 'कामाच्या ठिकाणावरील सुरक्षितता जाणून घ्या किंवा ऑनलाइन सदस्यता अर्ज भरा.' : 'Learn about general workplace protections or submit your membership application online.'}
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link
              to="/workers-rights"
              className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/15 border border-white/25 text-white font-semibold px-6 py-3 rounded-xl transition-colors"
            >
              {mr ? 'आपले अधिकार जाणून घ्या' : 'Know Your Rights'}
            </Link>
            <Link
              to="/membership"
              className="inline-flex items-center gap-2 bg-saffron-500 hover:bg-saffron-600 text-white font-semibold px-6 py-3 rounded-xl transition-colors"
            >
              {mr ? 'सदस्य बना' : 'Become a Member'}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
