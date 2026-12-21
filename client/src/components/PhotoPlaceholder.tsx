import { Camera, ImageIcon, User } from 'lucide-react';

interface LeaderPhotoProps {
  src?: string | null;
  alt: string;
  initials: string;
  size?: 'sm' | 'md' | 'lg';
}

export function LeaderPhoto({ src, alt, initials, size = 'lg' }: LeaderPhotoProps) {
  if (src) {
    return (
      <div
        className={`relative overflow-hidden bg-navy-900 ${
          size === 'lg'
            ? 'aspect-[4/4] w-full rounded-t-2xl'
            : size === 'md'
            ? 'w-24 h-24 rounded-2xl shrink-0'
            : 'w-16 h-16 rounded-xl shrink-0'
        }`}
      >
        <img
          src={src}
          alt={alt}
          className="w-full h-full object-cover object-top"
          loading="lazy"
        />
      </div>
    );
  }

  if (size === 'lg') {
    return (
      <div className="relative aspect-[4/4] w-full rounded-t-2xl bg-gradient-to-br from-navy-900 via-navy-800 to-navy-950 flex flex-col items-center justify-center p-6 overflow-hidden border-b-2 border-saffron-500/70">
        <div className="absolute inset-0 subtle-grid opacity-50" />
        <div className="absolute -top-12 -right-12 w-36 h-36 rounded-full bg-saffron-500/15 blur-2xl" />
        <div className="relative w-28 h-28 rounded-full border-2 border-saffron-400/70 bg-navy-900/90 flex items-center justify-center shadow-xl">
          <span className="text-3xl font-extrabold text-saffron-400 tracking-wide font-display">
            {initials}
          </span>
        </div>
        <div className="relative mt-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/8 border border-white/15 text-[11px] font-medium text-slate-300">
          <Camera className="w-3.5 h-3.5 text-saffron-400" />
          Official Photo Placeholder
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative bg-gradient-to-br from-navy-900 to-navy-800 border-2 border-saffron-400/70 text-saffron-400 flex items-center justify-center font-extrabold shrink-0 shadow-md ${
        size === 'md' ? 'w-24 h-24 rounded-2xl text-2xl' : 'w-16 h-16 rounded-xl text-lg'
      }`}
    >
      {initials || <User className="w-7 h-7" />}
    </div>
  );
}

interface MediaSlotProps {
  src?: string | null;
  alt: string;
  label?: string;
  aspectClass?: string;
}

export function MediaSlot({
  src,
  alt,
  label = 'Photograph will be added here',
  aspectClass = 'aspect-[16/10]',
}: MediaSlotProps) {
  if (src) {
    return (
      <div className={`relative overflow-hidden bg-slate-200 ${aspectClass}`}>
        <img src={src} alt={alt} className="w-full h-full object-cover" loading="lazy" />
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br from-navy-900 via-navy-800 to-slate-800 flex flex-col items-center justify-center text-center p-6 ${aspectClass}`}
    >
      <div className="absolute inset-0 subtle-grid opacity-45" />
      <div className="relative w-12 h-12 rounded-xl bg-white/10 border border-saffron-400/30 flex items-center justify-center mb-3">
        <ImageIcon className="w-6 h-6 text-saffron-400" />
      </div>
      <p className="relative text-xs font-medium text-slate-300">{label}</p>
    </div>
  );
}
