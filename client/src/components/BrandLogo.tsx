import { ORGANIZATION } from '../config/organization';
import { useLanguage } from '../context/LanguageContext';
import { translatePublicContent } from '../i18n/publicContent';

interface BrandLogoProps {
  variant?: 'light' | 'dark';
  compact?: boolean;
}

export function BrandLogo({ variant = 'light', compact = false }: BrandLogoProps) {
  const { language } = useLanguage();
  const content = (text: string) => translatePublicContent(text, language);
  const titleColor = variant === 'light' ? 'text-white' : 'text-navy-900';

  return (
    <div className="inline-flex min-w-0 items-center gap-3 select-none">
      <div className="relative w-11 h-11 shrink-0 rounded-xl bg-gradient-to-br from-navy-800 to-navy-950 border border-saffron-400/50 shadow-md flex items-center justify-center overflow-hidden">
        <img
          src="/bku-logo.png"
          alt={compact ? content(ORGANIZATION.name) : ''}
          className="w-full h-full object-contain p-0.5"
        />
      </div>

      {!compact && (
        <div className="min-w-0 leading-tight">
          <span className={`block truncate font-bold text-sm sm:text-lg tracking-tight ${titleColor}`}>
            {content(ORGANIZATION.name)}
          </span>
        </div>
      )}
    </div>
  );
}
