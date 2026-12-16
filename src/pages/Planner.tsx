import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Bookmark, Copy, Minus, Plus, RotateCcw, Trash2 } from 'lucide-react';
import Photo from '../components/Photo';
import { PageHero, PriceNote } from '../components/Section';
import { DESTINATIONS, DEST_BY_SLUG } from '../data/destinations';
import type { Tier, TransportOption } from '../data/types';
import { DEPARTURE_CITIES, STYLES, estimate, type Style } from '../lib/estimate';
import { addDaysISO, daysBetween, egp, egpRange, fmtDate, num, todayISO } from '../lib/format';
import { useI18n } from '../lib/i18n';
import { useApp } from '../lib/app';
import { useStored } from '../lib/storage';

interface SavedPlan {
  id: string;
  savedAt: string;
  dest: string;
  city: string;
  from: string;
  to: string;
  adults: number;
  children: number;
  budget: number;
  tier: Tier;
  style: Style;
  mode: TransportOption['mode'];
  total: [number, number];
}

const MODE_LABEL: Record<TransportOption['mode'], { ar: string; en: string }> = {
  bus: { ar: 'أتوبيس', en: 'Bus' },
  flight: { ar: 'طيران', en: 'Flight' },
  car: { ar: 'عربية', en: 'Car' },
  train: { ar: 'قطر', en: 'Train' },
  microbus: { ar: 'ميكروباص', en: 'Microbus' },
  boat: { ar: 'مركب', en: 'Boat' },
};

function Stepper({ label, value, set, min, max }: { label: string; value: number; set: (n: number) => void; min: number; max: number }) {
  const { lang } = useI18n();
  return (
    <div>
      <span className="label">{label}</span>
      <div className="flex items-center justify-between rounded-xl border border-sea/15 bg-white p-1.5">
        <button type="button" onClick={() => set(Math.max(min, value - 1))} disabled={value <= min} className="grid h-10 w-10 place-items-center rounded-lg text-sea hover:bg-sea/5 disabled:opacity-30" aria-label={`${label} −`}>
          <Minus size={16} />
        </button>
        <span className="num text-lg font-bold text-sea" aria-live="polite">{num(value, lang)}</span>
        <button type="button" onClick={() => set(Math.min(max, value + 1))} disabled={value >= max} className="grid h-10 w-10 place-items-center rounded-lg text-sea hover:bg-sea/5 disabled:opacity-30" aria-label={`${label} +`}>
          <Plus size={16} />
        </button>
      </div>
    </div>
  );
}

export default function Planner() {
  const { tr, lang, t } = useI18n();
  const { notify } = useApp();
  const [sp] = useSearchParams();
  const today = todayISO();

  const [dest, setDest] = useState(() => (DEST_BY_SLUG[sp.get('dest') ?? ''] ? sp.get('dest')! : 'dahab'));
  const [city, setCity] = useState('cairo');
  const [from, setFrom] = useState(() => addDaysISO(today, 21));
  const [to, setTo] = useState(() => addDaysISO(today, 21 + (DEST_BY_SLUG[sp.get('dest') ?? '']?.nights ?? 4)));
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [budget, setBudget] = useState(8000);
  const [tier, setTier] = useState<Tier>(() => (['budget', 'mid', 'premium'].includes(sp.get('tier') ?? '') ? (sp.get('tier') as Tier) : 'mid'));
  const [style, setStyle] = useState<Style>('relax');
  const d = DEST_BY_SLUG[dest];
  const [mode, setMode] = useState<TransportOption['mode']>(d.transport[0].mode);
  const [plans, setPlans] = useStored<SavedPlan[]>('plans', []);

  // keep transport valid when destination changes
  useEffect(() => {
    if (!d.transport.some((x) => x.mode === mode)) setMode(d.transport[0].mode);
  }, [d, mode]);

  // keep dates valid
  useEffect(() => {
    if (to <= from) setTo(addDaysISO(from, 1));
  }, [from, to]);

  const nights = Math.max(1, daysBetween(from, to));
  const est = useMemo(() => estimate({ dest: d, city, nights, adults, children, tier, style, mode }), [d, city, nights, adults, children, tier, style, mode]);
  const mid = (est.perPerson[0] + est.perPerson[1]) / 2;
  const status = budget >= est.perPerson[1] ? 'ok' : budget >= est.perPerson[0] ? 'tight' : 'over';
  const maxLine = Math.max(...est.lines.map((l) => l.range[1]), 1);

  const save = () => {
    const p: SavedPlan = { id: String(Date.now()), savedAt: new Date().toISOString(), dest, city, from, to, adults, children, budget, tier, style, mode, total: est.total };
    setPlans((ps) => [p, ...ps].slice(0, 12));
    notify(lang === 'ar' ? 'الخطة اتحفظت على جهازك.' : 'Plan saved on this device.');
  };
  const load = (p: SavedPlan) => {
    setDest(p.dest); setCity(p.city); setFrom(p.from); setTo(p.to); setAdults(p.adults); setChildren(p.children); setBudget(p.budget); setTier(p.tier); setStyle(p.style); setMode(p.mode);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    notify(lang === 'ar' ? 'الخطة اتفتحت.' : 'Plan loaded.', 'info');
  };
  const remove = (id: string) => {
    setPlans((ps) => ps.filter((p) => p.id !== id));
    notify(lang === 'ar' ? 'الخطة اتمسحت.' : 'Plan deleted.', 'info');
  };
  const reset = () => {
    setCity('cairo'); setAdults(2); setChildren(0); setBudget(8000); setTier('mid'); setStyle('relax');
    setFrom(addDaysISO(today, 21)); setTo(addDaysISO(today, 21 + d.nights));
  };
  const copy = async () => {
    const lines = [
      `${t('brand')} — ${tr(d.name)}`,
      `${fmtDate(from, lang)} → ${fmtDate(to, lang)} (${nights} ${lang === 'ar' ? 'ليلة' : 'nights'})`,
      ...est.lines.map((l) => `${tr(l.label)}: ${egpRange(l.range, lang)}`),
      `${lang === 'ar' ? 'الإجمالي' : 'Total'}: ${egpRange(est.total, lang)}`,
      t('disclaimer'),
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      notify(lang === 'ar' ? 'الملخص اتنسخ.' : 'Summary copied.');
    } catch {
      notify(lang === 'ar' ? 'النسخ مش متاح هنا.' : 'Copying is not available here.', 'warn');
    }
  };

  return (
    <>
      <PageHero
        kicker={t('planTrip')}
        title={lang === 'ar' ? 'خطط رحلتك واعرف هتتكلف كام' : 'Plan your trip and see what it costs'}
        dek={lang === 'ar' ? 'اختار المكان والتواريخ وعدد الأفراد — والحسبة بتتعمل قدامك من بيانات أسعار مرجعية. مفيش حجز هنا.' : 'Pick the place, dates and travellers — the estimate builds live from reference price data. Nothing is booked here.'}
      />
      <section className="wrap grid gap-10 py-12 lg:grid-cols-12">
        <form className="space-y-7 lg:col-span-5" onSubmit={(e) => { e.preventDefault(); save(); }}>
          <div>
            <label className="label" htmlFor="p-dest">{lang === 'ar' ? 'الوجهة' : 'Destination'}</label>
            <select id="p-dest" className="field" value={dest} onChange={(e) => setDest(e.target.value)}>
              {DESTINATIONS.map((x) => <option key={x.slug} value={x.slug}>{tr(x.name)}</option>)}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="p-city">{lang === 'ar' ? 'مسافر من' : 'Departing from'}</label>
            <select id="p-city" className="field" value={city} onChange={(e) => setCity(e.target.value)}>
              {DEPARTURE_CITIES.map((c) => <option key={c.id} value={c.id}>{tr(c.name)}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label" htmlFor="p-from">{lang === 'ar' ? 'تاريخ الوصول' : 'Arrival'}</label>
              <input id="p-from" type="date" className="field" min={today} value={from} onChange={(e) => e.target.value && setFrom(e.target.value)} />
            </div>
            <div>
              <label className="label" htmlFor="p-to">{lang === 'ar' ? 'تاريخ الرجوع' : 'Return'}</label>
              <input id="p-to" type="date" className="field" min={addDaysISO(from, 1)} value={to} onChange={(e) => e.target.value && setTo(e.target.value)} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Stepper label={lang === 'ar' ? 'كبار' : 'Adults'} value={adults} set={setAdults} min={1} max={12} />
            <Stepper label={lang === 'ar' ? 'أطفال' : 'Children'} value={children} set={setChildren} min={0} max={8} />
          </div>
          <div>
            <label className="label" htmlFor="p-budget">{lang === 'ar' ? 'ميزانيتك للفرد' : 'Your budget per person'}: <span className="num text-sea">{egp(budget, lang)}</span></label>
            <input id="p-budget" type="range" min={2000} max={60000} step={500} value={budget} onChange={(e) => setBudget(Number(e.target.value))} className="w-full accent-sunset" />
          </div>
          <fieldset>
            <legend className="label">{lang === 'ar' ? 'مستوى الإقامة' : 'Accommodation level'}</legend>
            <div className="grid grid-cols-3 gap-2">
              {(['budget', 'mid', 'premium'] as Tier[]).map((k) => (
                <button key={k} type="button" onClick={() => setTier(k)} aria-pressed={tier === k} className={`chip justify-center ${tier === k ? 'chip-on' : ''}`}>{t(k)}</button>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend className="label">{lang === 'ar' ? 'طابع الرحلة' : 'Travel style'}</legend>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(STYLES) as Style[]).map((k) => (
                <button key={k} type="button" onClick={() => setStyle(k)} aria-pressed={style === k} className={`chip ${style === k ? 'chip-on' : ''}`}>{tr(STYLES[k].label)}</button>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend className="label">{lang === 'ar' ? 'وسيلة السفر' : 'Getting there by'}</legend>
            <div className="flex flex-wrap gap-2">
              {d.transport.map((o) => (
                <button key={o.mode} type="button" onClick={() => setMode(o.mode)} aria-pressed={mode === o.mode} className={`chip ${mode === o.mode ? 'chip-on' : ''}`}>{tr(MODE_LABEL[o.mode])}</button>
              ))}
            </div>
          </fieldset>
          <div className="flex flex-wrap gap-3 pt-2">
            <button type="submit" className="btn-primary"><Bookmark size={17} />{lang === 'ar' ? 'احفظ الخطة' : 'Save plan'}</button>
            <button type="button" onClick={copy} className="btn-ghost"><Copy size={17} />{lang === 'ar' ? 'انسخ الملخص' : 'Copy summary'}</button>
            <button type="button" onClick={reset} className="btn-ghost"><RotateCcw size={17} />{lang === 'ar' ? 'ابدأ من جديد' : 'Reset'}</button>
          </div>
        </form>

        <div className="lg:col-span-7">
          <div className="sticky top-28 space-y-5">
            <div className="overflow-hidden rounded-[26px] bg-white shadow-sm">
              <div className="relative">
                <Photo id={d.hero} className="h-40 md:h-48" sizes="(min-width:1024px) 50vw, 90vw" />
                <div className="absolute inset-0 bg-gradient-to-t from-sea-900/80 to-transparent" />
                <div className="absolute inset-x-6 bottom-4 text-white">
                  <p className="text-[13px] text-sand">{fmtDate(from, lang)} — {fmtDate(to, lang)}</p>
                  <h2 className="text-3xl text-white">{tr(d.name)}</h2>
                </div>
              </div>
              <div className="p-6">
                <p className="text-[13.5px] text-ink-400">
                  {lang === 'ar'
                    ? `${num(nights, lang)} ليلة · ${num(adults, lang)} كبار${children ? ` + ${num(children, lang)} أطفال` : ''} · ${num(est.rooms, lang)} غرفة · ${tr(STYLES[style].label)}`
                    : `${nights} night(s) · ${adults} adult(s)${children ? ` + ${children} child(ren)` : ''} · ${est.rooms} room(s) · ${STYLES[style].label.en}`}
                </p>
                <ul className="mt-5 space-y-4">
                  {est.lines.map((l) => (
                    <li key={l.key}>
                      <div className="flex items-baseline justify-between gap-3">
                        <span className="font-semibold text-sea">{tr(l.label)}</span>
                        <span className="num text-[15px] font-semibold text-sea">{egpRange(l.range, lang)}</span>
                      </div>
                      <div className="relative mt-1.5 h-2 rounded-full bg-sea/5">
                        <motion.div className="absolute h-2 rounded-full bg-sea/25" initial={false} animate={{ width: `${(l.range[1] / maxLine) * 100}%` }} transition={{ duration: 0.4 }} />
                        <motion.div className="absolute h-2 rounded-full bg-sea" initial={false} animate={{ width: `${(l.range[0] / maxLine) * 100}%` }} transition={{ duration: 0.4 }} />
                      </div>
                      <p className="mt-1 text-[12px] text-ink-400">{tr(l.note)}</p>
                    </li>
                  ))}
                </ul>
                <div className="mt-6 grid gap-4 rounded-2xl bg-sea p-5 text-paper sm:grid-cols-2">
                  <div>
                    <p className="text-[12.5px] text-paper/60">{lang === 'ar' ? 'الإجمالي التقديري' : 'Estimated total'}</p>
                    <p className="num text-[26px] font-bold leading-tight text-white">{egpRange(est.total, lang)}</p>
                  </div>
                  <div>
                    <p className="text-[12.5px] text-paper/60">{lang === 'ar' ? 'للفرد' : 'Per person'}</p>
                    <p className="num text-[26px] font-bold leading-tight text-sand">{egpRange(est.perPerson, lang)}</p>
                  </div>
                </div>
                <AnimatePresence mode="wait">
                  <motion.p
                    key={status}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className={`mt-4 rounded-xl px-4 py-3 text-[14.5px] font-medium ${status === 'ok' ? 'bg-emerald-50 text-emerald-800' : status === 'tight' ? 'bg-amber-50 text-amber-800' : 'bg-sunset-100 text-sunset-600'}`}
                  >
                    {status === 'ok' && (lang === 'ar' ? `ميزانيتك (${egp(budget, lang)}) مغطية حتى أعلى تقدير.` : `Your budget (${egp(budget, lang)}) covers even the high estimate.`)}
                    {status === 'tight' && (lang === 'ar' ? `ميزانيتك في النص — ممكن تكفي لو اخترت بذكاء. المتوسط حوالي ${egp(mid, lang)} للفرد.` : `Your budget sits within the range — workable with smart choices. The midpoint is about ${egp(mid, lang)} per person.`)}
                    {status === 'over' && (lang === 'ar' ? `محتاج تقريباً ${egp(est.perPerson[0] - budget, lang)} زيادة للفرد، أو جرّب مستوى إقامة أقل أو ليالي أقل.` : `You'd need about ${egp(est.perPerson[0] - budget, lang)} more per person — or try a lower tier or fewer nights.`)}
                  </motion.p>
                </AnimatePresence>
                {est.transportLocal && <p className="mt-3 text-[13px] text-ink-400">{lang === 'ar' ? 'انت في نفس المدينة، فحسبنا التنقلات الداخلية بس.' : "You're already there, so only local transport is counted."}</p>}
              </div>
            </div>
            <PriceNote />
            <p className="text-[13px] text-ink-400">
              {lang === 'ar' ? 'عايز تحجز؟ لففني شكراً منصة اكتشاف وتخطيط — مفيش حجز حقيقي هنا. ' : 'Want to book? Laffefni Shokran is a discovery and planning platform — no real bookings happen here. '}
              <Link to="/about#contact" className="font-semibold text-sea underline underline-offset-2">{lang === 'ar' ? 'ابعت استفسار (تجريبي)' : 'Send an inquiry (demo)'}</Link>
            </p>
          </div>
        </div>
      </section>

      <section className="wrap pb-10">
        <h2 className="mb-6 text-2xl">{lang === 'ar' ? 'خططك المحفوظة' : 'Your saved plans'}</h2>
        {plans.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-sea/20 p-8 text-center text-ink-600">{lang === 'ar' ? 'لسه مفيش خطط محفوظة. اضغط "احفظ الخطة" وهتلاقيها هنا على نفس الجهاز.' : 'No saved plans yet. Press "Save plan" and it will appear here on this device.'}</p>
        ) : (
          <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {plans.map((p) => {
              const pd = DEST_BY_SLUG[p.dest];
              if (!pd) return null;
              return (
                <li key={p.id} className="flex gap-4 rounded-2xl bg-white p-3">
                  <Photo id={pd.card} className="h-24 w-24 flex-none rounded-xl" sizes="100px" />
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-sea">{tr(pd.name)}</p>
                    <p className="flex flex-wrap gap-x-2 text-[12.5px] text-ink-400">
                      <span>{fmtDate(p.from, lang)}</span>
                      <span>{lang === 'ar' ? `${num(Math.max(1, daysBetween(p.from, p.to)), lang)} ليالي` : `${Math.max(1, daysBetween(p.from, p.to))} nights`}</span>
                      <span>{lang === 'ar' ? `${num(p.adults + p.children, lang)} أفراد` : `${p.adults + p.children} people`}</span>
                    </p>
                    <p className="num mt-1 text-[14px] font-semibold text-sea">{egpRange(p.total, lang)}</p>
                    <div className="mt-2 flex gap-2">
                      <button type="button" onClick={() => load(p)} className="text-[13px] font-semibold text-sunset-600 hover:underline">{lang === 'ar' ? 'افتح' : 'Open'}</button>
                      <span className="text-ink-400">·</span>
                      <button type="button" onClick={() => remove(p.id)} className="inline-flex items-center gap-1 text-[13px] text-ink-400 hover:text-sunset-600"><Trash2 size={13} />{lang === 'ar' ? 'امسح' : 'Delete'}</button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </>
  );
}
