import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ChevronDown, Clock3, Gauge, Info, MapPin } from 'lucide-react';
import Photo from '../components/Photo';
import { PageHero, PriceNote } from '../components/Section';
import { ACTIVITIES, ACT_CATEGORIES, DIFFICULTY } from '../data/activities';
import { DESTINATIONS, DEST_BY_SLUG } from '../data/destinations';
import type { Activity } from '../data/types';
import { useI18n } from '../lib/i18n';
import { egpRange } from '../lib/format';

const PRICE_BANDS = [
  { id: 'all', ar: 'أي سعر', en: 'Any price', test: () => true },
  { id: 'u1000', ar: 'أقل من ١٬٠٠٠ ج', en: 'Under EGP 1,000', test: (a: Activity) => a.price[0] < 1000 },
  { id: 'u3000', ar: 'لحد ٣٬٠٠٠ ج', en: 'Up to EGP 3,000', test: (a: Activity) => a.price[0] <= 3000 },
  { id: 'over', ar: 'تجارب أكبر', en: 'Bigger experiences', test: (a: Activity) => a.price[1] > 3000 },
];

function ActivityCard({ a, open, toggle }: { a: Activity; open: boolean; toggle: () => void }) {
  const { tr, lang, t } = useI18n();
  return (
    <article id={a.slug} className="scroll-mt-44 overflow-hidden rounded-[24px] bg-white">
      <div className="grid md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <Photo id={a.photo} className="aspect-[16/11] md:aspect-auto md:min-h-[300px]" sizes="(min-width:768px) 40vw, 90vw" credit />
        <div className="flex flex-col p-6 md:p-8">
          <p className="text-[13px] font-semibold text-sunset-600">{tr(ACT_CATEGORIES[a.category])}</p>
          <h2 className="mt-1 text-[28px]">{tr(a.name)}</h2>
          <p className="mt-3 text-[15.5px] leading-relaxed text-ink-600">{tr(a.desc)}</p>
          <dl className="mt-5 grid grid-cols-2 gap-4 text-[13.5px] sm:grid-cols-4">
            <div className="col-span-2">
              <dt className="flex items-center gap-1 text-ink-400"><MapPin size={13} />{lang === 'ar' ? 'فين' : 'Where'}</dt>
              <dd className="mt-0.5 font-semibold text-sea">{tr(a.locationLabel)}</dd>
            </div>
            <div>
              <dt className="flex items-center gap-1 text-ink-400"><Clock3 size={13} />{lang === 'ar' ? 'المدة' : 'Duration'}</dt>
              <dd className="mt-0.5 font-semibold text-sea">{tr(a.duration)}</dd>
            </div>
            {a.difficulty && (
              <div>
                <dt className="flex items-center gap-1 text-ink-400"><Gauge size={13} />{lang === 'ar' ? 'الصعوبة' : 'Difficulty'}</dt>
                <dd className="mt-0.5 font-semibold text-sea">{tr(DIFFICULTY[a.difficulty])}</dd>
              </div>
            )}
          </dl>
          <div className="mt-auto flex flex-wrap items-end justify-between gap-4 pt-6">
            <div>
              <p className="num text-2xl font-bold text-sea">{egpRange(a.price, lang)}</p>
              <p className="text-[12.5px] text-ink-400">{tr(a.priceUnit)}</p>
            </div>
            <button type="button" onClick={toggle} aria-expanded={open} className="btn-ghost">
              {open ? (lang === 'ar' ? 'أقل' : 'Less') : (lang === 'ar' ? 'التفاصيل' : 'Details')}
              <ChevronDown size={16} className={`transition ${open ? 'rotate-180' : ''}`} />
            </button>
          </div>
        </div>
      </div>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden">
            <div className="grid gap-8 border-t border-sea/10 p-6 md:grid-cols-3 md:p-8">
              <div>
                <h3 className="mb-3 text-[16px]">{lang === 'ar' ? 'بيشمل عادةً' : 'Usually included'}</h3>
                <ul className="space-y-2">
                  {a.included.map((x, i) => (
                    <li key={i} className="flex gap-2 text-[14.5px] text-ink-600"><Check size={16} className="mt-1 flex-none text-sunset" />{tr(x)}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="mb-3 text-[16px]">{lang === 'ar' ? 'ملاحظات مهمة' : 'Important notes'}</h3>
                <ul className="space-y-2">
                  {a.notes.map((x, i) => (
                    <li key={i} className="flex gap-2 text-[14.5px] text-ink-600"><Info size={16} className="mt-1 flex-none text-sea/60" />{tr(x)}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="mb-3 text-[16px]">{lang === 'ar' ? 'متاح في' : 'Available in'}</h3>
                <div className="flex flex-wrap gap-2">
                  {a.locations.map((s) => (
                    <Link key={s} to={`/destinations/${s}`} className="chip">{tr(DEST_BY_SLUG[s].name)}</Link>
                  ))}
                </div>
                <p className="mt-4 text-[12.5px] text-ink-400">{t('disclaimer')}</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </article>
  );
}

export default function Activities() {
  const { tr, lang, t } = useI18n();
  const [cat, setCat] = useState<'all' | Activity['category']>('all');
  const [dest, setDest] = useState('all');
  const [diff, setDiff] = useState('all');
  const [band, setBand] = useState('all');
  const [open, setOpen] = useState<string | null>(() => (typeof window !== 'undefined' ? window.location.hash.split('#').pop() ?? null : null));

  const list = useMemo(() => {
    const b = PRICE_BANDS.find((x) => x.id === band)!;
    return ACTIVITIES.filter((a) => (cat === 'all' || a.category === cat) && (dest === 'all' || a.locations.includes(dest)) && (diff === 'all' || a.difficulty === diff) && b.test(a));
  }, [cat, dest, diff, band]);

  return (
    <>
      <PageHero
        kicker={t('navActivities')}
        title={lang === 'ar' ? 'غطس، سفاري، جبل، ونيل.' : 'Dive, drive, climb, drift.'}
        dek={lang === 'ar' ? '١٢ نشاط بأسعار تقديرية، مدة، صعوبة، وإيه اللي بيشمله — عشان متتفاجئش.' : 'Twelve activities with estimated prices, duration, difficulty and what\'s included — no surprises.'}
      />
      <div className="sticky top-[76px] z-30 border-b border-sea/10 bg-paper/95 backdrop-blur">
        <div className="wrap flex flex-wrap items-center gap-2 py-3.5">
          {(['all', ...Object.keys(ACT_CATEGORIES)] as const).map((c) => (
            <button key={c} type="button" onClick={() => setCat(c as typeof cat)} aria-pressed={cat === c} className={`chip ${cat === c ? 'chip-on' : ''}`}>
              {c === 'all' ? (lang === 'ar' ? 'كل الأنشطة' : 'All activities') : tr(ACT_CATEGORIES[c as Activity['category']])}
            </button>
          ))}
          <span className="mx-1 hidden h-6 w-px bg-sea/15 md:block" />
          <select value={dest} onChange={(e) => setDest(e.target.value)} className="field !w-auto !rounded-full !py-2" aria-label="destination">
            <option value="all">{lang === 'ar' ? 'كل الأماكن' : 'All places'}</option>
            {DESTINATIONS.map((d) => <option key={d.slug} value={d.slug}>{tr(d.name)}</option>)}
          </select>
          <select value={diff} onChange={(e) => setDiff(e.target.value)} className="field !w-auto !rounded-full !py-2" aria-label="difficulty">
            <option value="all">{lang === 'ar' ? 'أي صعوبة' : 'Any difficulty'}</option>
            {Object.entries(DIFFICULTY).map(([k, v]) => <option key={k} value={k}>{tr(v)}</option>)}
          </select>
          <select value={band} onChange={(e) => setBand(e.target.value)} className="field !w-auto !rounded-full !py-2" aria-label="price">
            {PRICE_BANDS.map((b) => <option key={b.id} value={b.id}>{lang === 'ar' ? b.ar : b.en}</option>)}
          </select>
        </div>
      </div>
      <section className="wrap space-y-6 py-12">
        {list.length === 0 ? (
          <div className="rounded-3xl bg-white p-12 text-center">
            <p className="text-ink-600">{t('noResults')}</p>
            <button type="button" className="btn-dark mt-5" onClick={() => { setCat('all'); setDest('all'); setDiff('all'); setBand('all'); }}>{t('clearFilters')}</button>
          </div>
        ) : (
          list.map((a) => <ActivityCard key={a.slug} a={a} open={open === a.slug} toggle={() => setOpen(open === a.slug ? null : a.slug)} />)
        )}
        <PriceNote className="!mt-12" />
      </section>
    </>
  );
}
