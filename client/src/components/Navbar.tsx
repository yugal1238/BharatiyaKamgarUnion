import { useState, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X, ShieldCheck, UserPlus, ChevronDown } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { useLanguage } from '../context/LanguageContext';
import { translatePublicContent } from '../i18n/publicContent';

const PRIMARY_NAV = [
  { to: '/', label: 'home', end: true },
  { to: '/about', label: 'about' },
  { to: '/leadership', label: 'leadership' },
  { to: '/objectives', label: 'objectives' },
  { to: '/workers-rights', label: 'rights' },
  { to: '/activities', label: 'activities' },
  { to: '/news', label: 'news' },
  { to: '/contact', label: 'contact' },
];

export function Navbar() {
  const { language, setLanguage, t } = useLanguage();
  const content = (text: string) => translatePublicContent(text, language);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
    setMoreOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Keep the laptop menu compact; the complete link row needs a wide screen.
  const topLinks = PRIMARY_NAV.slice(0, 4);
  const overflowLinks = PRIMARY_NAV.slice(4);

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled ? 'shadow-xl' : 'shadow-md'
      }`}
    >
      {/* Subtle Indian identity accent line */}
      <div className="h-[3px] w-full tricolour-rule" />

      {/* Institutional top utility bar */}
      <div className="hidden xl:block bg-navy-950 text-slate-300 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-9 flex items-center justify-between text-xs">
          <p className="tracking-wide">
            <span className="text-saffron-400 font-semibold">{t('officialPortal')}</span>
          </p>
          <div className="flex items-center gap-5">
            <Link to="/membership" className="hover:text-saffron-400 transition-colors font-medium">
              {t('membership')}
            </Link>
            <button
              type="button"
              onClick={() => setLanguage(language === 'en' ? 'mr' : 'en')}
              className="rounded-md border border-white/15 px-2.5 py-1 text-slate-200 hover:border-saffron-400 hover:text-saffron-400 transition-colors"
              aria-label={content(language === 'en' ? 'Switch to Marathi' : 'Switch to English')}
            >
              {language === 'en' ? 'मराठी' : 'English'}
            </button>
            <Link
              to="/admin/login"
              className="inline-flex items-center gap-1.5 text-slate-300 hover:text-saffron-400 transition-colors font-medium"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              {t('admin')}
            </Link>
          </div>
        </div>
      </div>

      {/* Main navigation bar */}
      <div className="bg-navy-900/98 backdrop-blur-md border-b border-navy-800">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-18 gap-2 sm:gap-4">
            <Link to="/" className="min-w-0 shrink focus:outline-none focus-visible:ring-2 focus-visible:ring-saffron-400 rounded-lg">
              <BrandLogo variant="light" />
            </Link>

            {/* Compact desktop navigation keeps labels readable in both languages */}
            <nav
              className="hidden xl:flex items-center gap-1"
              aria-label={language === 'mr' ? 'मुख्य नेव्हिगेशन' : 'Main navigation'}
            >
              {topLinks.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `px-2.5 py-2 rounded-lg text-[13px] font-medium whitespace-nowrap transition-colors ${
                      isActive
                        ? 'text-saffron-400 bg-white/8'
                        : 'text-slate-200 hover:text-white hover:bg-white/5'
                    }`
                  }
                >
                  {t(item.label)}
                </NavLink>
              ))}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setMoreOpen((v) => !v)}
                  aria-expanded={moreOpen}
                  aria-controls="desktop-more-menu"
                  className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg text-[13px] font-medium text-slate-200 hover:text-white hover:bg-white/5 transition-colors"
                >
                  {t('more')}
                  <ChevronDown className={`w-4 h-4 transition-transform ${moreOpen ? 'rotate-180' : ''}`} />
                </button>
                {moreOpen && (
                  <div
                    id="desktop-more-menu"
                    className="absolute right-0 mt-2 w-52 bg-white rounded-xl shadow-2xl border border-slate-200 py-2 z-50"
                    onMouseLeave={() => setMoreOpen(false)}
                  >
                    {overflowLinks.map((item) => (
                      <NavLink
                        key={item.to}
                        to={item.to}
                        className={({ isActive }) =>
                          `block px-4 py-2.5 text-sm font-medium transition-colors ${
                            isActive
                              ? 'text-saffron-600 bg-saffron-50'
                              : 'text-slate-700 hover:bg-slate-50 hover:text-navy-900'
                          }`
                        }
                      >
                        {t(item.label)}
                      </NavLink>
                    ))}
                  </div>
                )}
              </div>
            </nav>

            <img
              src="/founder-watermark.png"
              alt={language === 'mr' ? 'संस्थापक कै.उल्हास योगेंद्र म्हात्रे साहेब' : 'Founder Late.Ulhas Yogendra Mhatre'}
              className="h-9 w-9 sm:h-10 sm:w-10 shrink-0 rounded-full object-cover object-top border-2 border-saffron-400/70 shadow-md"
            />

            {/* Mobile Hamburger Button */}
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label={content(mobileOpen ? 'Close navigation menu' : 'Open navigation menu')}
              aria-expanded={mobileOpen}
              aria-controls="mobile-navigation"
              className="xl:hidden inline-flex items-center justify-center p-2.5 rounded-lg text-slate-200 hover:text-white hover:bg-white/10 transition-colors"
            >
              {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div id="mobile-navigation" className="xl:hidden bg-navy-950 border-b border-navy-800 shadow-2xl max-h-[calc(100vh-76px)] overflow-y-auto">
          <nav
            className="max-w-7xl mx-auto px-4 py-4 space-y-1"
            aria-label={language === 'mr' ? 'मोबाईल नेव्हिगेशन' : 'Mobile navigation'}
          >
            {PRIMARY_NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `block px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-saffron-500/15 text-saffron-400 border border-saffron-500/30'
                      : 'text-slate-200 hover:bg-navy-800 hover:text-white'
                  }`
                }
              >
                {t(item.label)}
              </NavLink>
            ))}
            <div className="pt-3 mt-3 border-t border-navy-800 space-y-2">
              <button
                type="button"
                onClick={() => setLanguage(language === 'en' ? 'mr' : 'en')}
                className="w-full rounded-xl border border-white/10 bg-white/5 py-2.5 text-sm font-medium text-slate-200"
              >
                {language === 'en' ? 'मराठी मध्ये बदला' : content('Switch to English')}
              </button>
              <Link
                to="/membership"
                className="flex items-center justify-center gap-2 w-full bg-saffron-500 hover:bg-saffron-600 text-white font-semibold py-3 rounded-xl shadow-md transition-colors"
              >
                <UserPlus className="w-4 h-4" />
                {t('member')}
              </Link>
              <Link
                to="/admin/login"
                className="flex items-center justify-center gap-2 w-full bg-white/5 hover:bg-white/10 text-slate-300 font-medium py-2.5 rounded-xl border border-white/10 text-sm transition-colors"
              >
                <ShieldCheck className="w-4 h-4" />
                {t('admin')}
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
