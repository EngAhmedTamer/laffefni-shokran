import { Link } from 'react-router-dom';
import { ArrowUpLeft, ArrowUpRight, CalendarDays, Clock3, Wallet } from 'lucide-react';
import type { Destination } from '../data/types';
import { REGIONS } from '../data/destinations';
import { useI18n } from '../lib/i18n';
import { egpRange } from '../lib/format';
import { fromPrice } from '../lib/estimate';
import Photo from './Photo';
import WishButton from './WishButton';

export function Arrow({ size = 18 }: { size?: number }) {
  const { dir } = useI18n();
  return dir === 'rtl' ? <ArrowUpLeft size={size} /> : <ArrowUpRight size={size} />;
}

export function BudgetDots({ level }: { level: 1 | 2 | 3 }) {
  return (
    <span className="inline-flex gap-0.5 font-bold" aria-label={`budget level ${level} of 3`}>
      {[1, 2, 3].map((i) => (
        <span key={i} className={i <= level ? 'text-sunset-600' : 'text-ink/20'}>
          $
        </span>
      ))}
    </span>
  );
}

/** Tall editorial card used in grids. */
export default function DestinationCard({ d, size = 'md', index }: { d: Destination; size?: 'md' | 'lg'; index?: number }) {
  const { tr, t, lang } = useI18n();
  const from = fromPrice(d);
  return (
    <article className="group relative">
      <Link to={`/destinations/${d.slug}`} className="block">
        <div className="relative">
          <Photo
            id={d.card}
            className={`rounded-[22px] ${size === 'lg' ? 'aspect-[4/5] sm:aspect-[16/10] lg:aspect-[16/9.6]' : 'aspect-[4/5]'}`}
            imgClassName="group-hover:scale-[1.04]"
            sizes="(min-width:1024px) 30vw, (min-width:640px) 45vw, 90vw"
          />
          <div className="pointer-events-none absolute inset-0 rounded-[22px] bg-gradient-to-t from-sea-900/75 via-sea-900/5 to-transparent" />
          <div className="absolute inset-x-5 bottom-5 text-white">
            <p className="mb-1 text-[13px] font-medium text-sand-300">
              {typeof index === 'number' && <span className="num me-2 opacity-70">{String(index + 1).padStart(2, '0')}</span>}
              {tr(REGIONS[d.region])}
            </p>
            <h3 className={`font-bold leading-tight text-white ${size === 'lg' ? 'text-[clamp(26px,4vw,48px)]' : 'text-[26px]'}`}>{tr(d.name)}</h3>
            <p className="text-[13px] text-white/75 font-en">{lang === 'ar' ? d.name.en : d.name.ar}</p>
          </div>
        </div>
        <p className="mt-4 line-clamp-2 text-[15px] leading-relaxed text-ink-600">{tr(d.tagline)}</p>
        <dl className="mt-3 grid grid-cols-3 gap-2 border-t border-sea/10 pt-3 text-[12.5px]">
          <div>
            <dt className="flex items-center gap-1 text-ink-400"><CalendarDays size={13} />{t('bestTime')}</dt>
            <dd className="mt-0.5 line-clamp-2 font-semibold text-sea">{tr(d.bestTime).split('(')[0]}</dd>
          </div>
          <div>
            <dt className="flex items-center gap-1 text-ink-400"><Clock3 size={13} />{t('duration')}</dt>
            <dd className="mt-0.5 font-semibold text-sea">{tr(d.duration)}</dd>
          </div>
          <div>
            <dt className="flex items-center gap-1 text-ink-400"><Wallet size={13} />{t('approxBudget')}</dt>
            <dd className="num mt-0.5 font-semibold text-sea">{egpRange(from, lang)}</dd>
            <dd className="text-[11px] text-ink-400">{t('perPerson')}</dd>
          </div>
        </dl>
        <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-sea underline-offset-4 group-hover:text-sunset-600 group-hover:underline">
          {t('exploreDest')} <Arrow size={16} />
        </span>
      </Link>
      <WishButton slug={d.slug} className="absolute end-4 top-4 z-[3]" />
    </article>
  );
}

/** Compact horizontal card for lists (wishlist, related, search). */
export function DestinationRow({ d, note }: { d: Destination; note?: string }) {
  const { tr, lang } = useI18n();
  return (
    <Link to={`/destinations/${d.slug}`} className="group flex items-center gap-4 rounded-2xl p-2 transition hover:bg-white">
      <Photo id={d.card} className="h-20 w-24 flex-none rounded-xl" sizes="120px" />
      <div className="min-w-0 flex-1">
        <h4 className="text-[17px] font-bold">{tr(d.name)}</h4>
        <p className="line-clamp-2 text-[13px] text-ink-600">{note ?? tr(d.tagline)}</p>
        <p className="num mt-0.5 text-[12px] font-semibold text-sunset-600">{egpRange(fromPrice(d), lang)}</p>
      </div>
      <span className="text-sea/40 transition group-hover:text-sunset"><Arrow /></span>
    </Link>
  );
}
