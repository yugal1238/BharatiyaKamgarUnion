import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail, ArrowRight, ShieldCheck, Instagram } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { ORGANIZATION } from '../config/organization';
import { useLanguage } from '../context/LanguageContext';
import { translatePublicContent } from '../i18n/publicContent';

export function Footer() {
  const { t, language } = useLanguage();
  const content = (text: string) => translatePublicContent(text, language);
  const year = new Date().getFullYear();

  return (
    <footer className="bg-navy-950 text-slate-300 border-t border-navy-800">
      <div className="h-[3px] w-full tricolour-rule opacity-85" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand Column */}
          <div className="space-y-4">
            <BrandLogo variant="light" />
            <p className="text-sm text-slate-400 leading-relaxed max-w-xs">
              {content('Dedicated to advancing the unity, rights, dignity, welfare, and fair representation of every worker through transparent collective advocacy.')}
            </p>
            <Link
              to="/membership"
              className="inline-flex items-center gap-2 text-saffron-400 hover:text-saffron-300 text-sm font-semibold transition-colors"
            >
              {t('joinUnion')}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Organization Links */}
          <div>
            <h3 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">
              {t('organization')}
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li><Link to="/" className="hover:text-saffron-400 transition-colors">{t('home')}</Link></li>
              <li><Link to="/about" className="hover:text-saffron-400 transition-colors">{t('about')}</Link></li>
              <li><Link to="/leadership" className="hover:text-saffron-400 transition-colors">{t('leadership')}</Link></li>
              <li><Link to="/objectives" className="hover:text-saffron-400 transition-colors">{t('objectives')}</Link></li>
              <li><Link to="/activities" className="hover:text-saffron-400 transition-colors">{t('activities')}</Link></li>
            </ul>
          </div>

          {/* Member Resources */}
          <div>
            <h3 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">
              {t('resources')}
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li><Link to="/workers-rights" className="hover:text-saffron-400 transition-colors">{t('rights')}</Link></li>
              <li><Link to="/membership" className="hover:text-saffron-400 transition-colors">{t('membership')}</Link></li>
              <li><Link to="/news" className="hover:text-saffron-400 transition-colors">{t('news')}</Link></li>
              <li><Link to="/contact" className="hover:text-saffron-400 transition-colors">{t('contactAndEnquiries')}</Link></li>
              <li>
                <Link to="/admin/login" className="inline-flex items-center gap-1.5 hover:text-saffron-400 transition-colors">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  {t('adminDashboard')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Official Contact Details */}
          <div>
            <h3 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">
              {t('officialContact')}
            </h3>
            <ul className="space-y-3 text-sm text-slate-400">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-saffron-400 shrink-0 mt-0.5" />
                <span>
                  {language === 'mr' ? 'नोंदणीकृत कार्यालय: ' : 'Registered Office: '}
                  {ORGANIZATION.contact.offices[0].address}
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-saffron-400 shrink-0 mt-0.5" />
                <span className="flex flex-col gap-1">
                  {ORGANIZATION.contact.phoneNumbers.map((phone) => (
                    <a key={phone} href={`tel:+91${phone}`} className="hover:text-white">
                      +91 {phone}
                    </a>
                  ))}
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="w-4 h-4 text-saffron-400 shrink-0 mt-0.5" />
                <a href={`mailto:${ORGANIZATION.contact.email}`} className="break-all hover:text-white">
                  {ORGANIZATION.contact.email}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Instagram className="w-4 h-4 text-saffron-400 shrink-0 mt-0.5" />
                <a href={ORGANIZATION.contact.instagram} target="_blank" rel="noreferrer" className="hover:text-white">
                  @bhartiyakamgarunion
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>&copy; {year} {content(ORGANIZATION.name)}. {content('All rights reserved.')}</p>
          <p className="text-center sm:text-right">
            {t('legalNotice')}
          </p>
        </div>
      </div>
    </footer>
  );
}
