import { useI18n } from '../lib/i18n';

export function Mark({ className = 'h-9 w-9', tone = 'dark' }: { className?: string; tone?: 'dark' | 'light' }) {
  const line = tone === 'dark' ? '#123B50' : '#F8F6F0';
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden>
      {/* a route that loops once around — "laff" means to go round */}
      <path d="M6 36 C 12 36, 14 14, 26 14 C 36 14, 38 28, 30 31 C 22 34, 18 22, 28 20 C 36 18.5, 40 26, 42 34" fill="none" stroke={line} strokeWidth="3.4" strokeLinecap="round" />
      <circle cx="42.5" cy="35.5" r="3.6" fill="#E88A55" />
    </svg>
  );
}

export default function Logo({ tone = 'dark' }: { tone?: 'dark' | 'light' }) {
  const { lang } = useI18n();
  const c = tone === 'dark' ? 'text-sea' : 'text-paper';
  return (
    <span className={`inline-flex items-center gap-2.5 ${c}`}>
      <Mark tone={tone} className="h-8 w-8 sm:h-9 sm:w-9" />
      <span className="flex flex-col leading-none">
        <span className={`font-ar text-[19px] sm:text-[21px] font-bold ${lang === 'en' ? 'order-2 mt-1 text-[12px] font-semibold opacity-70' : ''}`}>لففني شكراً</span>
        <span className={`font-en text-[10.5px] font-extrabold tracking-[0.18em] ${lang === 'ar' ? 'mt-1 opacity-70' : 'order-1 text-[17px] tracking-[0.06em] opacity-100'}`}>LAFFEFNI SHOKRAN</span>
      </span>
    </span>
  );
}
