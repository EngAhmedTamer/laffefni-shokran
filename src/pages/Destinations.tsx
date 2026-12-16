import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import DestinationCard from '../components/DestinationCard';
import { PageHero, PriceNote } from '../components/Section';
import { DESTINATIONS, REGIONS, TYPES } from '../data/destinations';
import { useI18n } from '../lib/i18n';
import { fromPrice } from '../lib/estimate';
import { monthName, num } from '../lib/format';

export default function Destinations() {
  const { tr, lang, t } = useI18n();
  const [sp, setSp] = useSearchParams();
  const q = sp.get('q') ?? '';
  const region = sp.get('region') ?? 'all';
  const type = sp.get('type') ?? 'all';
  const budget = sp.get('budget') ?? 'any';
  const month = Number(sp.get('month') ?? 0);
  const sort = sp.get('sort') ?? 'featured';

  const set = (k: string, v: string) => {
    const n = new URLSearchParams(sp);
    if (!v || v === 'all' || v === 'any' || v === '0' || (k === 'sort' && v === 'featured')) n.delete(k);
    else n.set(k, v);
    setSp(n, { replace: true });
  };

  const list = useMemo(() => {
    const nq = q.trim().toLowerCase();
    let l = DESTINATIONS.filter(
      (d) =>
        (!nq || [d.name.ar, d.name.en, d.tagline.ar, d.tagline.en, ...d.attractions.map((a) => a.name[lang])].some((s) => s.toLowerCase().includes(nq))) &&
        (region === 'all' || d.region === region) &&
        (type === 'all' || d.types.includes(type as never)) &&
        (budget === 'any' || d.budgetLevel <= Number(budget)) &&
        (!month || d.bestMonths.includes(month)),
    );
    if (sort === 'price') l = [...l].sort((a, b) => fromPrice(a)[0] - fromPrice(b)[0]);
    if (sort === 'name') l = [...l].sort((a, b) => a.name[lang].localeCompare(b.name[lang], lang));
    return l;
  }, [q, region, type, budget, month, sort, lang]);

  const active = [region !== 'all', type !== 'all', budget !== 'any', !!month, !!q].filter(Boolean).length;

  return (
    <>
      <PageHero
        kicker={t('navDiscover')}
        title={lang === 'ar' ? 'كل مكان في مصر له حكاية. اختار حكايتك.' : 'Every place in Egypt has a story. Choose yours.'}
        dek={lang === 'ar' ? 'فلتر حسب المنطقة، نوع الرحلة، الميزانية أو الشهر اللي هتسافر فيه.' : 'Filter by region, trip type, budget or the month you travel.'}
      />
      <div className="sticky top-[76px] z-30 border-b border-sea/10 bg-paper/95 backdrop-blur">
        <div className="wrap flex flex-col gap-3 py-4">
          <div className="flex flex-wrap items-center gap-2">
            <label className="relative min-w-[220px] flex-1 md:max-w-sm">
              <Search size={17} className="pointer-events-none absolute start-4 top-1/2 -translate-y-1/2 text-ink-400" />
              <input value={q} onChange={(e) => set('q', e.target.value)} placeholder={lang === 'ar' ? 'ابحث باسم مكان أو معلم…' : 'Search a place or landmark…'} className="field !rounded-full !py-2.5 ps-11" aria-label={t('search')} />
            </label>
            <select value={type} onChange={(e) => set('type', e.target.value)} className="field !w-auto !rounded-full !py-2.5" aria-label="type">
              <option value="all">{lang === 'ar' ? 'كل الأنواع' : 'All types'}</option>
              {Object.entries(TYPES).map(([k, v]) => <option key={k} value={k}>{tr(v)}</option>)}
            </select>
            <select value={budget} onChange={(e) => set('budget', e.target.value)} className="field !w-auto !rounded-full !py-2.5" aria-label="budget">
              <option value="any">{lang === 'ar' ? 'أي ميزانية' : 'Any budget'}</option>
              <option value="1">{lang === 'ar' ? 'اقتصادية' : 'Budget-friendly'}</option>
              <option value="2">{lang === 'ar' ? 'لحد متوسطة' : 'Up to mid-range'}</option>
              <option value="3">{lang === 'ar' ? 'كل المستويات' : 'All levels'}</option>
            </select>
            <select value={month} onChange={(e) => set('month', e.target.value)} className="field !w-auto !rounded-full !py-2.5" aria-label="month">
              <option value={0}>{lang === 'ar' ? 'أي شهر' : 'Any month'}</option>
              {Array.from({ length: 12 }, (_, i) => <option key={i} value={i + 1}>{monthName(i + 1, lang)}</option>)}
            </select>
            <select value={sort} onChange={(e) => set('sort', e.target.value)} className="field !w-auto !rounded-full !py-2.5" aria-label="sort">
              <option value="featured">{lang === 'ar' ? 'ترتيب مختار' : 'Editor\'s order'}</option>
              <option value="price">{lang === 'ar' ? 'الأرخص أولاً' : 'Lowest price first'}</option>
              <option value="name">{lang === 'ar' ? 'أبجدي' : 'A–Z'}</option>
            </select>
          </div>
          <div className="no-scrollbar flex items-center gap-2 overflow-x-auto">
            <SlidersHorizontal size={16} className="flex-none text-ink-400" />
            {['all', ...Object.keys(REGIONS)].map((r) => (
              <button key={r} type="button" onClick={() => set('region', r)} aria-pressed={region === r} className={`chip flex-none ${region === r ? 'chip-on' : ''}`}>
                {r === 'all' ? (lang === 'ar' ? 'كل المناطق' : 'All regions') : tr(REGIONS[r])}
              </button>
            ))}
            {active > 0 && (
              <button type="button" onClick={() => setSp({}, { replace: true })} className="chip flex-none !border-sunset !text-sunset-600">
                <X size={14} /> {t('clearFilters')}
              </button>
            )}
          </div>
        </div>
      </div>

      <section className="wrap py-12">
        <p className="mb-8 text-[14px] text-ink-600">
          {lang === 'ar' ? `${num(list.length, lang)} وجهة` : `${list.length} destination${list.length === 1 ? '' : 's'}`}
          {month ? ` · ${lang === 'ar' ? 'مناسبة في' : 'good in'} ${monthName(month, lang)}` : ''}
        </p>
        {list.length === 0 ? (
          <div className="rounded-3xl bg-white p-12 text-center">
            <p className="text-lg text-ink-600">{t('noResults')}</p>
            <button type="button" className="btn-dark mt-5" onClick={() => setSp({}, { replace: true })}>{t('clearFilters')}</button>
          </div>
        ) : (
          <motion.div layout className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence mode="popLayout">
              {list.map((d) => (
                <motion.div key={d.slug} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <DestinationCard d={d} />
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}
        <PriceNote className="mt-16" compact />
      </section>
    </>
  );
}
