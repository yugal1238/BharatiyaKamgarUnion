import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useLocation } from 'react-router-dom';

interface PageHeroProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  breadcrumb: string;
}

export function PageHero({ eyebrow, title, subtitle, breadcrumb }: PageHeroProps) {
  const { language, t } = useLanguage();
  const { pathname } = useLocation();
  const pageTranslations: Record<string, { title: string; subtitle: string; breadcrumb: string }> = {
    '/about': { title: 'आमच्याबद्दल', subtitle: 'प्रत्येक कामगारासाठी ऐक्य, अधिकार, सन्मान, कल्याण आणि सामूहिक प्रतिनिधित्व वाढवण्यासाठी वचनबद्ध.', breadcrumb: 'आमच्याबद्दल' },
    '/leadership': { title: 'आमचे नेतृत्व', subtitle: 'कामगारांच्या हितासाठी जबाबदारीने मार्गदर्शन करणारे पदाधिकारी.', breadcrumb: 'आमचे नेतृत्व' },
    '/objectives': { title: 'आमची उद्दिष्टे', subtitle: 'ऐक्य, न्याय्यपणा, सुरक्षितता आणि कामगार कल्याणासाठी आमचे मार्गदर्शक उद्देश.', breadcrumb: 'आमची उद्दिष्टे' },
    '/workers-rights': { title: 'कामगारांचे अधिकार', subtitle: 'कामाच्या ठिकाणी सुरक्षा, वेतन, कामाचे तास आणि न्याय्य वागणूक याबद्दल माहिती मिळवा.', breadcrumb: 'कामगारांचे अधिकार' },
    '/membership': { title: 'सदस्यता नोंदणी', subtitle: 'भारतीय कामगार युनियनमध्ये सामील व्हा. आपली वैयक्तिक माहिती पूर्णपणे गोपनीय ठेवली जाते.', breadcrumb: 'सदस्यता' },
    '/activities': { title: 'कार्यक्रम आणि उपक्रम', subtitle: 'आमच्या संघटनेचे अलीकडील उपक्रम आणि आगामी कार्यक्रम पहा.', breadcrumb: 'कार्यक्रम आणि उपक्रम' },
    '/news': { title: 'बातम्या आणि अपडेट्स', subtitle: 'कामगार संघटना आणि कामगार कल्याणाविषयी नवीन माहिती वर्तवणी.', breadcrumb: 'बातम्या आणि अपडेट्स' },
    '/contact': { title: 'संपर्क करा', subtitle: 'सामान्य चौकशी किंवा गोपनीय तक्रारीसाठी आमच्याशी संपर्क साधा.', breadcrumb: 'संपर्क करा' },
  };
  const mrPage = language === 'mr' ? pageTranslations[pathname] : undefined;
  const displayedTitle = mrPage?.title ?? title;
  const displayedSubtitle = mrPage?.subtitle ?? subtitle;
  const displayedBreadcrumb = mrPage?.breadcrumb ?? breadcrumb;
  return (
    <section className="relative hero-pattern text-white overflow-hidden">
      <div className="absolute inset-0 subtle-grid opacity-60" />
      <div className="absolute bottom-0 inset-x-0 h-[3px] bg-gradient-to-r from-saffron-500 via-saffron-400 to-transparent opacity-80" />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-18 lg:py-20">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-slate-300 mb-5">
          <Link to="/" className="hover:text-saffron-400 transition-colors">
            {t('home')}
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
          <span className="text-saffron-400 font-medium">{displayedBreadcrumb}</span>
        </nav>

        <span className="inline-block text-saffron-400 text-xs font-bold uppercase tracking-[0.2em] mb-3">
          {language === 'mr' && mrPage ? (pathname === '/membership' ? 'युनियनमध्ये सामील व्हा' : 'भारतीय कामगार युनियन') : eyebrow}
        </span>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white max-w-3xl leading-tight">
          {displayedTitle}
        </h1>
        <p className="mt-4 text-slate-300 text-base sm:text-lg max-w-2xl leading-relaxed">
          {displayedSubtitle}
        </p>
      </div>
    </section>
  );
}
