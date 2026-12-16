import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { CalendarDays, MapPin, Search, Users, Wallet } from 'lucide-react';
import Photo from '../components/Photo';
import DestinationCard, { Arrow, DestinationRow } from '../components/DestinationCard';
import { PriceNote, SectionHead } from '../components/Section';
import { DESTINATIONS, DEST_BY_SLUG, FEATURED_ORDER, REGIONS } from '../data/destinations';
import { COLLECTIONS } from '../data/collections';
import { ACTIVITIES } from '../data/activities';
import { ARTICLES } from '../data/articles';
import { PHOTOS } from '../data/photos';
import { useI18n } from '../lib/i18n';
import { useApp } from '../lib/app';
import { egpRange, fmtDate, monthName, num, todayISO } from '../lib/format';
import { getPhoto } from '../lib/photo';
import type { Region } from '../data/types';

const EgyptMap = lazy(() => import('../components/EgyptMap'));

const HERO = ['hurg-giftun', 'dahab-abugalum', 'nc-raselhekma'];

function Hero() {
  const { t, tr, lang } = useI18n();
  const nav = useNavigate();
  const [i, setI] = useState(0);
  const [where, setWhere] = useState('');
  const [date, setDate] = useState('');
  const [people, setPeople] = useState(2);
  const [budget, setBudget] = useState('any');

  useEffect(() => {
    const id = window.setInterval(() => setI((x) => (x + 1) % HERO.length), 7000);
    return () => window.clearInterval(id);
  }, []);

  const explore = (e: React.FormEvent) => {
    e.preventDefault();
    if (where) {
      nav(`/destinations/${where}`);
      return;
    }
    const p = new URLSearchParams();
    if (budget !== 'any') p.set('budget', budget);
    if (date) p.set('month', String(Number(date.split('-')[1])));
    p.set('people', String(people));
    nav(`/destinations?${p.toString()}`);
  };

  const cur = getPhoto(HERO[i]);

  return (
    <section className="relative isolate flex min-h-[100svh] flex-col justify-end overflow-hidden bg-sea-900 pb-8 pt-28 md:pb-12">
      <AnimatePresence initial={false}>
        <motion.div key={HERO[i]} className="absolute inset-0 -z-10" initial={{ opacity: 0, scale: 1.06 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 1.6, ease: 'easeOut' }}>
          <Photo id={HERO[i]} priority={i === 0} className="h-full w-full !bg-sea-900" sizes="100vw" />
        </motion.div>
      </AnimatePresence>
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-sea-900/90 via-sea-900/35 to-sea-900/30" />

      <div className="wrap">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }} className="max-w-3xl">
          <p className="mb-5 inline-flex items-center gap-2 text-[14px] font-medium text-sand">
            <span className="h-px w-8 bg-sand" /> {t('tagline')}
          </p>
          <h1 className="display text-white">{lang === 'ar' ? 'مش لازم تسافر بعيد عشان تعيش مغامرة!' : "You don't have to go far to live an adventure."}</h1>
          <p className="mt-5 max-w-xl text-[18px] leading-relaxed text-white/85 md:text-[19px]">
            {lang === 'ar' ? 'من شواطئ الساحل لحكايات سيوة وسحر البحر الأحمر... اكتشف مصر بطريقتك.' : 'From the North Coast to the tales of Siwa and the magic of the Red Sea… discover Egypt your way.'}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/destinations" className="btn-primary">{lang === 'ar' ? 'اكتشف الأماكن' : 'Discover places'}</Link>
            <Link to="/plan" className="btn-light">{t('planTrip')}</Link>
          </div>
        </motion.div>

        <motion.form
          onSubmit={explore}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.25 }}
          className="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-[22px] bg-sea/10 shadow-2xl md:mt-14 md:grid-cols-[1.4fr_1fr_0.8fr_1fr_auto]"
          aria-label={t('search')}
        >
          <label className="col-span-2 flex flex-col bg-paper px-5 py-3.5 md:col-span-1">
            <span className="flex items-center gap-1.5 text-[12px] font-semibold text-ink-400"><MapPin size={13} />{lang === 'ar' ? 'عايز تروح فين؟' : 'Where do you want to go?'}</span>
            <select value={where} onChange={(e) => setWhere(e.target.value)} className="mt-1 bg-transparent text-[16px] font-semibold text-sea outline-none">
              <option value="">{lang === 'ar' ? 'أي مكان في مصر' : 'Anywhere in Egypt'}</option>
              {DESTINATIONS.map((d) => (
                <option key={d.slug} value={d.slug}>{tr(d.name)}</option>
              ))}
            </select>
          </label>
          <label className="flex flex-col bg-paper px-5 py-3.5">
            <span className="flex items-center gap-1.5 text-[12px] font-semibold text-ink-400"><CalendarDays size={13} />{lang === 'ar' ? 'تاريخ السفر' : 'Travel date'}</span>
            <input type="date" min={todayISO()} value={date} onChange={(e) => setDate(e.target.value)} className="mt-1 w-full bg-transparent text-[16px] font-semibold text-sea outline-none" />
          </label>
          <label className="flex flex-col bg-paper px-5 py-3.5">
            <span className="flex items-center gap-1.5 text-[12px] font-semibold text-ink-400"><Users size={13} />{lang === 'ar' ? 'عدد المسافرين' : 'Travellers'}</span>
            <select value={people} onChange={(e) => setPeople(Number(e.target.value))} className="mt-1 bg-transparent text-[16px] font-semibold text-sea outline-none">
              {[1, 2, 3, 4, 5, 6, 8, 10].map((n) => (
                <option key={n} value={n}>{num(n, lang)}</option>
              ))}
            </select>
          </label>
          <label className="col-span-2 flex flex-col bg-paper px-5 py-3.5 md:col-span-1">
            <span className="flex items-center gap-1.5 text-[12px] font-semibold text-ink-400"><Wallet size={13} />{lang === 'ar' ? 'الميزانية' : 'Budget range'}</span>
            <select value={budget} onChange={(e) => setBudget(e.target.value)} className="mt-1 bg-transparent text-[16px] font-semibold text-sea outline-none">
              <option value="any">{lang === 'ar' ? 'أي ميزانية' : 'Any budget'}</option>
              <option value="1">{lang === 'ar' ? 'اقتصادية' : 'Budget'}</option>
              <option value="2">{lang === 'ar' ? 'متوسطة' : 'Mid-range'}</option>
              <option value="3">{lang === 'ar' ? 'مفتوحة' : 'Premium'}</option>
            </select>
          </label>
          <button className="col-span-2 flex items-center justify-center gap-2 bg-sunset px-8 py-4 text-[16px] font-bold text-white transition hover:bg-sunset-600 md:col-span-1">
            <Search size={18} /> {t('explore')}
          </button>
        </motion.form>

        <div className="mt-5 flex items-center justify-between gap-4 text-[12px] text-white/60">
          <div className="flex gap-1.5">
            {HERO.map((h, k) => (
              <button key={h} type="button" onClick={() => setI(k)} aria-label={tr(PHOTOS[h].place)} className={`h-1 rounded-full transition-all ${k === i ? 'w-8 bg-sand' : 'w-4 bg-white/40 hover:bg-white/70'}`} />
            ))}
          </div>
          {cur && (
            <a href={cur.page} target="_blank" rel="noreferrer" className="truncate hover:text-white">
              {tr(cur.place)} — {cur.by}, {cur.license}
            </a>
          )}
        </div>
      </div>
    </section>
  );
}

function Manifesto() {
  const { lang } = useI18n();
  const facts = [
    { n: DESTINATIONS.length, l: lang === 'ar' ? 'وجهة بصفحة تفصيلية' : 'destinations, each with a full guide' },
    { n: Object.keys(PHOTOS).length, l: lang === 'ar' ? 'صورة حقيقية متطابقة مع مكانها' : 'real photos matched to their place' },
    { n: 3, l: lang === 'ar' ? 'مستويات أسعار لكل مكان بالجنيه' : 'price levels per place, in EGP' },
  ];
  return (
    <section className="wrap grid gap-10 py-20 md:grid-cols-12 md:py-28">
      <p className="text-[clamp(1.5rem,2.6vw,2.2rem)] font-semibold leading-[1.35] text-sea md:col-span-7">
        {lang === 'ar'
          ? 'إحنا مش وكالة سفر. إحنا صحابك اللي لفّوا مصر قبلك — وبيقولولك الحقيقة: المكان شكله إيه فعلاً، يتكلف كام تقريباً، وتروحه إمتى.'
          : "We're not a travel agency. We're the friends who went first — and tell you straight: what a place really looks like, roughly what it costs, and when to go."}
      </p>
      <dl className="grid grid-cols-3 gap-6 self-end md:col-span-5">
        {facts.map((f) => (
          <div key={f.l} className="border-t-2 border-sunset pt-4">
            <dt className="num text-[clamp(2rem,4vw,3.2rem)] font-bold leading-none text-sea">{num(f.n, lang)}</dt>
            <dd className="mt-2 text-[13.5px] leading-snug text-ink-600">{f.l}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function Featured() {
  const { tr, lang } = useI18n();
  const [region, setRegion] = useState<Region | 'all'>('all');
  const list = FEATURED_ORDER.map((s) => DEST_BY_SLUG[s]).filter((d) => region === 'all' || d.region === region);
  const regions: (Region | 'all')[] = ['all', 'sinai', 'redsea', 'med', 'nile', 'desert'];
  return (
    <section className="wrap pb-10" id="featured">
      <SectionHead
        kicker={lang === 'ar' ? 'وجهات مختارة' : 'Featured destinations'}
        title={lang === 'ar' ? 'مصر مش بس بحر — بس البحر حلو برضه.' : 'Egypt is more than the sea — though the sea is lovely.'}
        dek={lang === 'ar' ? '١٤ مكان من الساحل للنوبة، ولكل واحد صفحته: أماكن، أسعار، مواصلات وبرنامج.' : 'Fourteen places from the coast to Nubia, each with its own page: sights, prices, transport and an itinerary.'}
        link="/destinations"
      />
      <div className="no-scrollbar -mx-5 mb-8 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:px-0">
        {regions.map((r) => (
          <button key={r} type="button" onClick={() => setRegion(r)} className={`chip flex-none ${region === r ? 'chip-on' : ''}`} aria-pressed={region === r}>
            {r === 'all' ? (lang === 'ar' ? 'الكل' : 'All') : tr(REGIONS[r])}
          </button>
        ))}
      </div>
      <motion.div layout className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {list.map((d, i) => (
            <motion.div key={d.slug} layout initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }} className={i === 0 && region === 'all' ? 'sm:col-span-2' : ''}>
              <DestinationCard d={d} index={FEATURED_ORDER.indexOf(d.slug)} size={i === 0 && region === 'all' ? 'lg' : 'md'} />
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
    </section>
  );
}

function ThisSeason() {
  const { tr, lang } = useI18n();
  const m = new Date().getMonth() + 1;
  const picks = DESTINATIONS.filter((d) => d.bestMonths.includes(m)).slice(0, 4);
  const lead = picks[0];
  if (!lead) return null;
  return (
    <section className="mt-20 bg-sea text-paper">
      <div className="wrap grid items-center gap-10 py-16 md:grid-cols-2 md:py-24">
        <div>
          <p className="kicker mb-4 !text-sand before:!bg-sand">{lang === 'ar' ? `الموسم دلوقتي: ${monthName(m, lang)}` : `In season now: ${monthName(m, lang)}`}</p>
          <h2 className="h-section text-white">{lang === 'ar' ? 'الأماكن اللي جوها في أحلى حالاته الشهر ده' : 'Where the weather is at its best this month'}</h2>
          <p className="mt-4 max-w-md text-paper/75">{lang === 'ar' ? 'محسوبة من أفضل شهور الزيارة لكل وجهة — مش إعلان.' : "Worked out from each place's best months — not an advert."}</p>
          <ul className="mt-8 divide-y divide-paper/15 border-y border-paper/15">
            {picks.map((d) => (
              <li key={d.slug}>
                <Link to={`/destinations/${d.slug}`} className="group flex items-center justify-between gap-4 py-4">
                  <span>
                    <span className="block text-xl font-bold text-white">{tr(d.name)}</span>
                    <span className="text-[14px] text-paper/65">{tr(d.bestTime)}</span>
                  </span>
                  <span className="text-sand transition group-hover:translate-x-0 group-hover:text-sunset"><Arrow /></span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <Link to={`/destinations/${lead.slug}`} className="group relative block">
          <Photo id={lead.hero} className="aspect-[4/5] rounded-[28px] md:aspect-[5/6]" imgClassName="group-hover:scale-[1.03]" sizes="(min-width:768px) 45vw, 90vw" credit="corner" />
        </Link>
      </div>
    </section>
  );
}

function Collections() {
  const { tr, lang } = useI18n();
  return (
    <section className="py-20 md:py-28">
      <div className="wrap">
        <SectionHead kicker={lang === 'ar' ? 'مجموعات تحريرية' : 'Editorial collections'} title={lang === 'ar' ? 'اختارنالك على مزاجك' : 'Picked for your mood'} link="/collections" />
      </div>
      <div className="no-scrollbar snap-row wrap !gap-5 overflow-x-auto">
        {COLLECTIONS.map((c, i) => (
          <Link key={c.slug} to={`/collections/${c.slug}`} className={`group relative w-[78%] sm:w-[340px] ${i % 3 === 1 ? 'sm:mt-10' : ''}`}>
            <Photo id={c.cover} className="aspect-[3/4] rounded-[22px]" imgClassName="group-hover:scale-105" sizes="340px" />
            <div className="absolute inset-0 rounded-[22px] bg-gradient-to-t from-sea-900/85 via-transparent to-transparent" />
            <div className="absolute inset-x-5 bottom-5">
              <p className="num text-[12px] font-semibold text-sand">{num(c.items.length, lang)} {lang === 'ar' ? 'محطات' : 'stops'}</p>
              <h3 className="mt-1 text-2xl font-bold text-white">{tr(c.title)}</h3>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

function PricingBand() {
  const { lang, tr } = useI18n();
  const dahab = DEST_BY_SLUG['dahab'];
  const sharm = DEST_BY_SLUG['sharm-el-sheikh'];
  const tiers = [
    { k: 'budget' as const, l: { ar: 'اقتصادي', en: 'Budget' } },
    { k: 'mid' as const, l: { ar: 'متوسط', en: 'Mid-range' } },
    { k: 'premium' as const, l: { ar: 'فاخر', en: 'Premium' } },
  ];
  return (
    <section className="bg-sand-300 py-20 md:py-28">
      <div className="wrap grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="kicker mb-4">{lang === 'ar' ? 'أسعار واقعية' : 'Realistic pricing'}</p>
          <h2 className="h-section">{lang === 'ar' ? 'هتتكلف كام؟ بنقولك من الأول.' : 'What will it cost? We tell you upfront.'}</h2>
          <p className="mt-5 text-[17px] leading-relaxed text-ink-600">
            {lang === 'ar'
              ? 'كل وجهة ليها ٣ مستويات أسعار بالجنيه: للغرفة في الليلة، للفرد في اليوم، وللرحلة كلها. ومخطط الرحلات بيجمعهم على عدد أفرادك وتواريخك.'
              : 'Every destination has three EGP price levels — per room per night, per person per day, and per trip — and the planner adds them up for your group and dates.'}
          </p>
          <Link to="/plan" className="btn-dark mt-8">{lang === 'ar' ? 'احسب ميزانيتك' : 'Estimate your budget'}</Link>
          <PriceNote className="mt-8" />
        </div>
        <div className="space-y-5 lg:col-span-7">
          {[dahab, sharm].map((d) => (
            <div key={d.slug} className="rounded-[22px] bg-paper p-6 md:p-7">
              <div className="mb-5 flex items-baseline justify-between gap-4">
                <h3 className="text-2xl">{tr(d.name)}</h3>
                <span className="text-[13px] text-ink-400">{lang === 'ar' ? 'الإقامة للغرفة / الليلة' : 'Stay · per room / night'}</span>
              </div>
              <div className="space-y-3">
                {tiers.map(({ k, l }) => {
                  const s = d.stay.find((x) => x.tier === k)!;
                  const max = 30000;
                  return (
                    <div key={k} className="grid grid-cols-[84px_1fr] items-center gap-3 md:grid-cols-[100px_1fr_170px]">
                      <span className="text-[14px] font-semibold text-ink-600">{tr(l)}</span>
                      <div className="relative h-3 rounded-full bg-sea/10">
                        <div className="absolute h-3 rounded-full bg-sea" style={{ insetInlineStart: `${(s.price[0] / max) * 100}%`, width: `${((s.price[1] - s.price[0]) / max) * 100}%` }} />
                      </div>
                      <span className="num col-span-2 text-[14px] font-semibold text-sea md:col-span-1 md:text-end">{egpRange(s.price, lang)}</span>
                    </div>
                  );
                })}
              </div>
              <p className="mt-4 text-[13px] text-ink-400">
                {lang === 'ar' ? 'الأنشطة لوحدها: ' : 'Activities on their own: '}
                <span className="num font-semibold text-ink-600">{egpRange(d.activitiesTypical, lang)}</span> {lang === 'ar' ? 'للفرد في الرحلة' : 'per person per trip'}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function MapSection() {
  const { lang } = useI18n();
  return (
    <section className="wrap py-20 md:py-28" id="map">
      <SectionHead kicker={lang === 'ar' ? 'الخريطة' : 'The map'} title={lang === 'ar' ? 'مصر نقطة نقطة' : 'Egypt, pin by pin'} dek={lang === 'ar' ? 'دوس على أي نقطة عشان تشوف المكان وتدخل صفحته.' : 'Tap any pin to preview a place and open its page.'} link="/map" linkLabel={lang === 'ar' ? 'الخريطة كاملة' : 'Full map'} />
      <Suspense fallback={<div className="h-[560px] animate-pulse rounded-[26px] bg-sea-100" />}>
        <EgyptMap />
      </Suspense>
    </section>
  );
}

function ActivitiesTeaser() {
  const { tr, lang } = useI18n();
  const list = ACTIVITIES.slice(0, 7);
  return (
    <section className="wrap py-10">
      <SectionHead kicker={lang === 'ar' ? 'الرحلات والأنشطة' : 'Trips & activities'} title={lang === 'ar' ? 'اعمل حاجة لأول مرة' : 'Do something for the first time'} link="/activities" />
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {list.map((a, i) => (
          <Link key={a.slug} to={`/activities#${a.slug}`} className={`group relative overflow-hidden rounded-[20px] ${i === 0 ? 'md:col-span-2' : ''}`}>
            <Photo id={a.photo} className="aspect-[4/5] md:aspect-auto md:h-[300px]" imgClassName="group-hover:scale-105" sizes="(min-width:768px) 25vw, 45vw" />
            <div className="absolute inset-0 bg-gradient-to-t from-sea-900/80 to-transparent" />
            <div className="absolute inset-x-4 bottom-4 text-white">
              <h3 className="text-xl font-bold text-white">{tr(a.name)}</h3>
              <p className="num text-[13px] text-sand">{egpRange(a.price, lang)}</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

function Journal() {
  const { tr, lang, t } = useI18n();
  const [lead, ...rest] = ARTICLES;
  return (
    <section className="wrap py-20 md:py-28">
      <SectionHead kicker={lang === 'ar' ? 'المجلة' : 'The journal'} title={lang === 'ar' ? 'اقرا قبل ما تحجز' : 'Read before you book'} link="/guides" />
      <div className="grid gap-10 lg:grid-cols-12">
        <Link to={`/guides/${lead.slug}`} className="group lg:col-span-7">
          <Photo id={lead.cover} className="aspect-[16/10] rounded-[22px]" imgClassName="group-hover:scale-[1.03]" sizes="(min-width:1024px) 55vw, 90vw" />
          <p className="mt-5 text-[13px] font-semibold text-sunset-600">{tr(lead.category)} · {num(lead.readMin, lang)} {t('minRead')}</p>
          <h3 className="mt-2 text-[clamp(1.6rem,2.6vw,2.2rem)] group-hover:text-sunset-600">{tr(lead.title)}</h3>
          <p className="mt-3 max-w-xl text-ink-600">{tr(lead.dek)}</p>
        </Link>
        <div className="divide-y divide-sea/10 lg:col-span-5">
          {rest.slice(0, 4).map((a) => (
            <Link key={a.slug} to={`/guides/${a.slug}`} className="group grid grid-cols-[1fr_112px] items-center gap-5 py-5 first:pt-0">
              <div>
                <p className="text-[12.5px] font-semibold text-sunset-600">{tr(a.category)} · {fmtDate(a.date, lang)}</p>
                <h4 className="mt-1.5 text-[19px] leading-snug group-hover:text-sunset-600">{tr(a.title)}</h4>
              </div>
              <Photo id={a.cover} className="aspect-square rounded-2xl" sizes="112px" />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

function Recent() {
  const { recent } = useApp();
  const { t } = useI18n();
  const list = useMemo(() => recent.map((s) => DEST_BY_SLUG[s]).filter(Boolean).slice(0, 4), [recent]);
  if (!list.length) return null;
  return (
    <section className="wrap pb-6 pt-4">
      <h2 className="mb-4 text-xl">{t('recentlyViewed')}</h2>
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {list.map((d) => (
          <DestinationRow key={d.slug} d={d} />
        ))}
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <>
      <Hero />
      <Manifesto />
      <Recent />
      <Featured />
      <ThisSeason />
      <Collections />
      <PricingBand />
      <MapSection />
      <ActivitiesTeaser />
      <Journal />
    </>
  );
}
