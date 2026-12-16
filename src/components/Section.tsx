import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Arrow } from './DestinationCard';
import { useI18n } from '../lib/i18n';

export function SectionHead({ kicker, title, dek, link, linkLabel, className = '' }: { kicker?: string; title: ReactNode; dek?: ReactNode; link?: string; linkLabel?: string; className?: string }) {
  const { t } = useI18n();
  return (
    <div className={`mb-10 flex flex-col gap-5 md:flex-row md:items-end md:justify-between ${className}`}>
      <div className="max-w-2xl">
        {kicker && <p className="kicker mb-3">{kicker}</p>}
        <h2 className="h-section">{title}</h2>
        {dek && <p className="mt-4 text-[17px] leading-relaxed text-ink-600">{dek}</p>}
      </div>
      {link && (
        <Link to={link} className="inline-flex flex-none items-center gap-1.5 font-semibold text-sea underline-offset-4 hover:text-sunset-600 hover:underline">
          {linkLabel ?? t('viewAll')} <Arrow size={16} />
        </Link>
      )}
    </div>
  );
}

export function PriceNote({ className = '', compact }: { className?: string; compact?: boolean }) {
  const { t, lang } = useI18n();
  return (
    <div className={`rounded-2xl border border-sand-600/40 bg-sand-300/60 px-5 py-4 text-[14px] leading-relaxed text-ink-600 ${className}`}>
      <p className="font-semibold text-sea">{t('disclaimer')}</p>
      {!compact && <p className="mt-1">{t('notLive')}</p>}
      <p className="mt-1 text-[12.5px] text-ink-400">
        {t('lastUpdated')}: {lang === 'ar' ? '١٤ ديسمبر ٢٠٢٦' : '14 December 2026'}
      </p>
    </div>
  );
}

export function PageHero({ kicker, title, dek, children }: { kicker?: string; title: ReactNode; dek?: ReactNode; children?: ReactNode }) {
  return (
    <header className="border-b border-sea/10 bg-paper pb-10 pt-32 md:pb-14 md:pt-40">
      <div className="wrap">
        {kicker && <p className="kicker mb-4">{kicker}</p>}
        <h1 className="display max-w-4xl">{title}</h1>
        {dek && <p className="mt-5 max-w-2xl text-[18px] leading-relaxed text-ink-600">{dek}</p>}
        {children}
      </div>
    </header>
  );
}
