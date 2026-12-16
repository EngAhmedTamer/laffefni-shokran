import { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Bus, Car, ChevronLeft, ChevronRight, Lightbulb, Plane, Sailboat, TrainFront, Truck, Utensils } from 'lucide-react';
import Photo from '../components/Photo';
import Gallery from '../components/Gallery';
import WishButton from '../components/WishButton';
import DestinationCard, { Arrow } from '../components/DestinationCard';
import { PriceNote } from '../components/Section';
import { DEST_BY_SLUG, REGIONS, TYPES } from '../data/destinations';
import { ACT_BY_SLUG } from '../data/activities';
import type { Tier, TransportOption } from '../data/types';
import { useI18n } from '../lib/i18n';
import { useApp } from '../lib/app';
import { egpRange, monthName, num } from '../lib/format';
import { estimate } from '../lib/estimate';

const MODE_ICON: Record<TransportOption['mode'], typeof Bus> = { bus: Bus, flight: Plane, car: Car, train: TrainFront, microbus: Truck, boat: Sailboat };

function Block({ id, title, kicker, children }: { id: string; title: string; kicker?: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-40 border-t border-sea/10 py-14 md:py-20">
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-3">
          {kicker && <p className="kicker mb-3">{kicker}</p>}
          <h2 className="text-[clamp(1.6rem,2.6vw,2.2rem)]">{title}</h2>
        </div>
        <div className="lg:col-span-9">{children}</div>
      </div>
    </section>
  );
}

export default function DestinationDetail() {
  const { slug = '' } = useParams();
  const d = DEST_BY_SLUG[slug];
  const { tr, lang, t, dir } = useI18n();
  const { pushRecent } = useApp();
  const [tier, setTier] = useState<Tier>('mid');

  useEffect(() => {
    if (d) {
      pushRecent(d.slug);
      document.title = `${tr(d.name)} — ${t('brand')}`;
    }
    return () => {
      document.title = lang === 'ar' ? 'لففني شكراً — اكتشف مصر' : 'Laffefni Shokran — Discover Egypt';
    };
  }, [d, pushRecent, tr, t, lang]);

  const cheapest = useMemo(() => (d ? [...d.transport].sort((a, b) => a.price[0] / (a.unit === 'car' ? 2 : 1) - b.price[0] / (b.unit === 'car' ? 2 : 1))[0] : null), [d]);
  const est = useMemo(
    () => (d && cheapest ? estimate({ dest: d, city: d.transportBase === 'alexandria' ? 'alexandria' : 'cairo', nights: d.nights, adults: 2, children: 0, tier, style: 'relax', mode: cheapest.mode }) : null),
    [d, tier, cheapest],
  );

  if (!d) return <Navigate to="/destinations" replace />;

  const sections = [
    { id: 'overview', l: lang === 'ar' ? 'نظرة عامة' : 'Overview' },
    d.beaches && { id: 'beaches', l: lang === 'ar' ? 'الشواطئ' : 'Beaches' },
    { id: 'sights', l: lang === 'ar' ? 'المعالم' : 'Sights' },
    { id: 'activities', l: lang === 'ar' ? 'الأنشطة' : 'Activities' },
    { id: 'stay', l: lang === 'ar' ? 'الإقامة' : 'Stay' },
    { id: 'food', l: lang === 'ar' ? 'الأكل' : 'Food' },
    { id: 'transport', l: lang === 'ar' ? 'المواصلات' : 'Getting there' },
    { id: 'budget', l: lang === 'ar' ? 'الميزانية' : 'Budget' },
    { id: 'itinerary', l: lang === 'ar' ? 'البرنامج' : 'Itinerary' },
    { id: 'gallery', l: lang === 'ar' ? 'الصور' : 'Photos' },
  ].filter(Boolean) as { id: string; l: string }[];

  const tierLabel: Record<Tier, string> = { budget: t('budget'), mid: t('mid'), premium: t('premium') };
  const Chevron = dir === 'rtl' ? ChevronLeft : ChevronRight;

  return (
    <article>
      {/* Hero */}
      <header className="relative isolate flex min-h-[88svh] items-end overflow-hidden bg-sea-900 pb-10 pt-32 md:pb-14">
        <motion.div className="absolute inset-0 -z-10" initial={{ scale: 1.06 }} animate={{ scale: 1 }} transition={{ duration: 1.8, ease: 'easeOut' }}>
          <Photo id={d.hero} priority className="h-full w-full !bg-sea-900" sizes="100vw" credit="corner" />
        </motion.div>
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-sea-900/90 via-sea-900/25 to-sea-900/40" />
        <div className="wrap">
          <nav className="mb-6 flex items-center gap-1.5 text-[13px] text-white/70" aria-label="breadcrumb">
            <Link to="/" className="hover:text-white">{t('navHome')}</Link>
            <Chevron size={14} />
            <Link to="/destinations" className="hover:text-white">{t('navDiscover')}</Link>
            <Chevron size={14} />
            <span className="text-white">{tr(d.name)}</span>
          </nav>
          <p className="mb-3 text-[14px] font-medium text-sand">{tr(REGIONS[d.region])} · {d.types.map((x) => tr(TYPES[x])).join(' · ')}</p>
          <h1 className="text-[clamp(3rem,9vw,7.5rem)] font-bold leading-[0.95] text-white">{tr(d.name)}</h1>
          <p className="mt-2 font-en text-[clamp(1rem,2vw,1.4rem)] font-semibold text-white/70">{lang === 'ar' ? d.name.en : d.name.ar}</p>
          <p className="mt-5 max-w-2xl text-[19px] leading-relaxed text-white/90">{tr(d.tagline)}</p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link to={`/plan?dest=${d.slug}`} className="btn-primary">{t('planTrip')}</Link>
            <WishButton slug={d.slug} variant="inline" className="!border-white/40 !text-white hover:!bg-white hover:!text-sea" />
          </div>
        </div>
      </header>

      {/* Quick facts */}
      <div className="bg-sea text-paper">
        <dl className="wrap grid grid-cols-2 gap-6 py-7 md:grid-cols-4">
          {[
            { k: t('bestTime'), v: tr(d.bestTime) },
            { k: t('duration'), v: tr(d.duration) },
            { k: lang === 'ar' ? 'ميزانية تقريبية للفرد (اقتصادي)' : 'Approx. per person (budget)', v: est ? egpRange(estimate({ dest: d, city: d.transportBase === 'alexandria' ? 'alexandria' : 'cairo', nights: d.nights, adults: 2, children: 0, tier: 'budget', style: 'relax', mode: cheapest!.mode }).perPerson, lang) : '' },
            { k: lang === 'ar' ? 'من القاهرة' : 'From Cairo', v: d.transport.map((x) => `${tr(x.label).split('(')[0].split('/')[0].trim()} ${tr(x.duration)}`)[0] },
          ].map((f) => (
            <div key={f.k}>
              <dt className="text-[12.5px] text-paper/60">{f.k}</dt>
              <dd className="num mt-1 text-[15px] font-semibold leading-snug text-white">{f.v}</dd>
            </div>
          ))}
        </dl>
      </div>

      {/* In-page nav */}
      <nav className="sticky top-[76px] z-30 border-b border-sea/10 bg-paper/95 backdrop-blur" aria-label="sections">
        <div className="wrap no-scrollbar flex gap-1 overflow-x-auto py-2.5">
          {sections.map((s) => (
            <a key={s.id} href={`#${s.id}`} onClick={(e) => { e.preventDefault(); document.getElementById(s.id)?.scrollIntoView({ behavior: 'smooth' }); }} className="flex-none rounded-full px-3.5 py-2 text-[14px] font-medium text-ink-600 transition hover:bg-sea/5 hover:text-sea">
              {s.l}
            </a>
          ))}
        </div>
      </nav>

      <div className="wrap">
        {/* Overview */}
        <section id="overview" className="scroll-mt-40 grid gap-12 py-14 md:py-20 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="text-[clamp(1.3rem,2.1vw,1.7rem)] font-medium leading-[1.6] text-sea">{tr(d.intro)}</p>
            <div className="mt-8 rounded-2xl border-s-4 border-sunset bg-white p-5 text-[15px] text-ink-600">
              <p className="font-semibold text-sea">{lang === 'ar' ? 'عن المواسم والأسعار' : 'Seasons & prices'}</p>
              <p className="mt-1">{tr(d.seasonNote)}</p>
            </div>
          </div>
          <aside className="lg:col-span-5">
            <p className="mb-3 text-[13px] font-semibold text-ink-400">{lang === 'ar' ? 'أفضل شهور الزيارة' : 'Best months to visit'}</p>
            <div className="grid grid-cols-12 gap-1" role="list">
              {Array.from({ length: 12 }, (_, i) => {
                const on = d.bestMonths.includes(i + 1);
                return (
                  <div key={i} role="listitem" title={monthName(i + 1, lang)} className="flex flex-col items-center gap-1.5">
                    <div className={`h-16 w-full rounded-md ${on ? 'bg-sunset' : 'bg-sea/10'}`} />
                    <span className={`text-[10.5px] ${on ? 'font-bold text-sea' : 'text-ink-400'}`}>{monthName(i + 1, lang, true).slice(0, 3)}</span>
                  </div>
                );
              })}
            </div>
            <div className="mt-8 space-y-3">
              {d.tips.map((tip, i) => (
                <p key={i} className="flex gap-3 text-[15px] text-ink-600">
                  <Lightbulb size={18} className="mt-0.5 flex-none text-sunset" />
                  {tr(tip)}
                </p>
              ))}
            </div>
          </aside>
        </section>

        {d.beaches && (
          <Block id="beaches" title={lang === 'ar' ? 'أحلى الشواطئ' : 'The best beaches'} kicker={lang === 'ar' ? 'البحر' : 'By the sea'}>
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {d.beaches.map((b) => (
                <div key={b.name.en}>
                  <Photo id={b.photo ?? d.gallery[1]} className="aspect-[4/3] rounded-2xl" sizes="(min-width:1280px) 22vw, 45vw" />
                  <h3 className="mt-4 text-xl">{tr(b.name)}</h3>
                  <p className="mt-1.5 text-[15px] leading-relaxed text-ink-600">{tr(b.desc)}</p>
                  {!b.photo && <p className="mt-1 text-[11.5px] text-ink-400">{lang === 'ar' ? 'الصورة من نفس الوجهة وليست لهذا الشاطئ تحديداً.' : 'Photo shows the destination, not this specific beach.'}</p>}
                </div>
              ))}
            </div>
            {d.beachAccess && (
              <p className="mt-8 rounded-2xl bg-sand-300 p-5 text-[15px] text-ink-600">
                <span className="font-semibold text-sea">{lang === 'ar' ? 'دخول الشواطئ: ' : 'Beach access: '}</span>
                {tr(d.beachAccess)}: <span className="num font-bold text-sea">{egpRange(d.beachAccess.price, lang)}</span>
              </p>
            )}
          </Block>
        )}

        <Block id="sights" title={lang === 'ar' ? 'معالم ما تفوتهاش' : "Sights you shouldn't miss"} kicker={lang === 'ar' ? 'المعالم' : 'Sights'}>
          <div className="space-y-10">
            {d.attractions.map((a, i) => (
              <div key={a.name.en} className={`grid items-center gap-6 md:grid-cols-2 ${i % 2 ? 'md:[&>*:first-child]:order-2' : ''}`}>
                {a.photo ? (
                  <Photo id={a.photo} className="aspect-[16/10] rounded-2xl" sizes="(min-width:768px) 36vw, 90vw" credit />
                ) : (
                  <div className="grain flex aspect-[16/10] items-end rounded-2xl bg-sand-300 p-5">
                    <span className="num text-6xl font-bold text-sea/15">{num(i + 1, lang)}</span>
                  </div>
                )}
                <div>
                  <p className="num text-[13px] font-bold text-sunset-600">{num(i + 1, lang).padStart(2, lang === 'ar' ? '٠' : '0')}</p>
                  <h3 className="mt-1 text-2xl">{tr(a.name)}</h3>
                  <p className="mt-2 text-[16px] leading-relaxed text-ink-600">{tr(a.desc)}</p>
                  {a.fee && <p className="num mt-3 inline-block rounded-full bg-sea/5 px-3 py-1 text-[13px] font-semibold text-sea">{lang === 'ar' ? 'تذكرة: ' : 'Ticket: '}{tr(a.fee)}</p>}
                </div>
              </div>
            ))}
          </div>
        </Block>

        <Block id="activities" title={lang === 'ar' ? 'تعمل إيه هناك' : 'Things to do'} kicker={lang === 'ar' ? 'الأنشطة' : 'Activities'}>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {d.activities.map((s) => {
              const a = ACT_BY_SLUG[s];
              return (
                <Link key={s} to={`/activities#${s}`} className="group flex items-center gap-4 rounded-2xl bg-white p-3 transition hover:shadow-md">
                  <Photo id={a.photo} className="h-20 w-20 flex-none rounded-xl" sizes="90px" />
                  <div className="min-w-0">
                    <h3 className="text-[17px] group-hover:text-sunset-600">{tr(a.name)}</h3>
                    <p className="num text-[13.5px] font-semibold text-sea">{egpRange(a.price, lang)}</p>
                    <p className="line-clamp-1 text-[12px] text-ink-400">{tr(a.priceUnit)}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        </Block>

        <Block id="stay" title={lang === 'ar' ? 'تقعد فين' : 'Where to stay'} kicker={lang === 'ar' ? 'الإقامة' : 'Accommodation'}>
          <div className="grid gap-4 md:grid-cols-3">
            {d.stay.map((s) => (
              <div key={s.tier} className={`rounded-2xl p-6 ${s.tier === 'mid' ? 'bg-sea text-paper' : 'bg-white'}`}>
                <p className={`text-[13px] font-semibold ${s.tier === 'mid' ? 'text-sand' : 'text-sunset-600'}`}>{tierLabel[s.tier]}</p>
                <p className={`num mt-3 text-[26px] font-bold leading-tight ${s.tier === 'mid' ? 'text-white' : 'text-sea'}`}>{egpRange(s.price, lang)}</p>
                <p className={`text-[12.5px] ${s.tier === 'mid' ? 'text-paper/60' : 'text-ink-400'}`}>{t('perNightRoom')}</p>
                <p className={`mt-4 text-[15px] leading-relaxed ${s.tier === 'mid' ? 'text-paper/85' : 'text-ink-600'}`}>{tr(s.desc)}</p>
              </div>
            ))}
          </div>
          <p className="mt-4 text-[13px] text-ink-400">{lang === 'ar' ? 'مفيش عروض فنادق أو إتاحة حقيقية هنا — دي نطاقات مرجعية للتخطيط بس.' : 'No hotel offers or live availability here — planning ranges only.'}</p>
        </Block>

        <Block id="food" title={lang === 'ar' ? 'تاكل فين' : 'Where to eat'} kicker={lang === 'ar' ? 'مطاعم وكافيهات' : 'Restaurants & cafés'}>
          <ul className="divide-y divide-sea/10 border-y border-sea/10">
            {d.food.map((f) => (
              <li key={f.name.en} className="flex gap-4 py-5">
                <Utensils size={18} className="mt-1 flex-none text-sunset" />
                <div>
                  <h3 className="text-lg">{tr(f.name)}</h3>
                  <p className="mt-1 text-[15px] text-ink-600">{tr(f.desc)}</p>
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-4 num text-[14px] text-ink-600">
            {lang === 'ar' ? 'الأكل في اليوم للفرد: ' : 'Food per person per day: '}
            {(['budget', 'mid', 'premium'] as Tier[]).map((k) => `${tierLabel[k]} ${egpRange(d.foodPerDay[k], lang)}`).join(' · ')}
          </p>
        </Block>

        <Block id="transport" title={lang === 'ar' ? 'توصل إزاي' : 'Getting there'} kicker={lang === 'ar' ? 'المواصلات' : 'Transportation'}>
          <div className="overflow-hidden rounded-2xl border border-sea/10 bg-white">
            {d.transport.map((o, i) => {
              const I = MODE_ICON[o.mode];
              return (
                <div key={i} className="grid grid-cols-[44px_1fr] items-center gap-x-4 gap-y-1 border-b border-sea/10 p-5 last:border-0 md:grid-cols-[44px_1fr_160px_200px]">
                  <span className="grid h-11 w-11 place-items-center rounded-full bg-sea/5 text-sea"><I size={20} /></span>
                  <span className="font-semibold text-sea">{tr(o.label)}</span>
                  <span className="col-start-2 text-[14px] text-ink-600 md:col-start-auto">{tr(o.duration)}</span>
                  <span className="num col-start-2 text-[15px] font-bold text-sea md:col-start-auto md:text-end">
                    {egpRange(o.price, lang)}
                    <span className="block text-[12px] font-normal text-ink-400">{o.unit === 'car' ? t('perCar') : t('perPerson')} · {t('oneWay')}</span>
                  </span>
                </div>
              );
            })}
          </div>
          <p className="mt-3 text-[13px] text-ink-400">
            {lang === 'ar' ? `الأسعار من ${d.transportBase === 'alexandria' ? 'الإسكندرية' : 'القاهرة'}. التنقلات الداخلية تقريباً ` : `Prices from ${d.transportBase === 'alexandria' ? 'Alexandria' : 'Cairo'}. Local rides about `}
            <span className="num font-semibold">{egpRange(d.localTransportPerDay, lang)}</span> {t('perDayPerson')}.
          </p>
        </Block>

        <Block id="budget" title={lang === 'ar' ? 'هتتكلف كام؟' : 'What will it cost?'} kicker={lang === 'ar' ? 'الميزانية التقديرية' : 'Estimated budget'}>
          <div className="mb-6 flex flex-wrap gap-2" role="tablist">
            {(['budget', 'mid', 'premium'] as Tier[]).map((k) => (
              <button key={k} type="button" role="tab" aria-selected={tier === k} onClick={() => setTier(k)} className={`chip ${tier === k ? 'chip-on' : ''}`}>
                {tierLabel[k]}
              </button>
            ))}
          </div>
          {est && (
            <div className="grid gap-6 lg:grid-cols-5">
              <div className="rounded-2xl bg-white p-6 lg:col-span-3">
                <p className="text-[13px] text-ink-400">
                  {lang === 'ar'
                    ? `فردين، ${num(d.nights, lang)} ليالي، من ${d.transportBase === 'alexandria' ? 'الإسكندرية' : 'القاهرة'} بـ${tr(cheapest!.label).split('(')[0]}`
                    : `2 adults, ${d.nights} nights, from ${d.transportBase === 'alexandria' ? 'Alexandria' : 'Cairo'} by ${tr(cheapest!.label).split('(')[0].toLowerCase()}`}
                </p>
                <ul className="mt-4 space-y-3">
                  {est.lines.map((l) => (
                    <li key={l.key} className="grid grid-cols-[1fr_auto] gap-3 border-b border-dashed border-sea/10 pb-3 last:border-0">
                      <span>
                        <span className="font-semibold text-sea">{tr(l.label)}</span>
                        <span className="block text-[12.5px] text-ink-400">{tr(l.note)}</span>
                      </span>
                      <span className="num text-[15px] font-semibold text-sea">{egpRange(l.range, lang)}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="flex flex-col justify-between rounded-2xl bg-sea p-6 text-paper lg:col-span-2">
                <div>
                  <p className="text-[13px] text-paper/60">{lang === 'ar' ? 'إجمالي تقديري للرحلة' : 'Estimated trip total'}</p>
                  <p className="num mt-2 text-[30px] font-bold leading-tight text-white">{egpRange(est.total, lang)}</p>
                  <p className="mt-5 text-[13px] text-paper/60">{lang === 'ar' ? 'للفرد' : 'Per person'}</p>
                  <p className="num mt-1 text-2xl font-bold text-sand">{egpRange(est.perPerson, lang)}</p>
                </div>
                <Link to={`/plan?dest=${d.slug}&tier=${tier}`} className="btn-primary mt-8">{lang === 'ar' ? 'خصّصها على رحلتك' : 'Customise for your trip'}</Link>
              </div>
            </div>
          )}
          <PriceNote className="mt-6" />
        </Block>

        <Block id="itinerary" title={lang === 'ar' ? 'برنامج مقترح' : 'Suggested itinerary'} kicker={lang === 'ar' ? 'يوم بيوم' : 'Day by day'}>
          <ol className="relative space-y-8 border-s-2 border-sand ps-8">
            {d.itinerary.map((day, i) => (
              <li key={i} className="relative">
                <span className="num absolute -start-[45px] top-0 grid h-8 w-8 place-items-center rounded-full bg-sunset text-[13px] font-bold text-white">{num(i + 1, lang)}</span>
                <h3 className="text-xl">{tr(day.title)}</h3>
                <ul className="mt-3 space-y-1.5">
                  {day.items.map((it, k) => (
                    <li key={k} className="text-[15.5px] text-ink-600">— {tr(it)}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </Block>

        <Block id="gallery" title={lang === 'ar' ? 'معرض الصور' : 'Photo gallery'} kicker={lang === 'ar' ? 'صور حقيقية' : 'Real photographs'}>
          <Gallery ids={d.gallery} />
          <p className="mt-3 text-[12.5px] text-ink-400">
            {lang === 'ar' ? 'كل الصور من ويكيميديا كومنز ومتطابقة مع أماكنها. ' : 'All photos from Wikimedia Commons, matched to their locations. '}
            <Link to="/credits" className="underline underline-offset-2 hover:text-sea">{t('credits')}</Link>
          </p>
        </Block>

        <section className="border-t border-sea/10 py-14 md:py-20">
          <div className="mb-10 flex items-end justify-between gap-4">
            <h2 className="h-section">{t('similar')}</h2>
            <Link to="/destinations" className="inline-flex items-center gap-1.5 font-semibold text-sea hover:text-sunset-600">{t('viewAll')} <Arrow size={16} /></Link>
          </div>
          <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {d.similar.map((s) => DEST_BY_SLUG[s]).filter(Boolean).map((x) => (
              <DestinationCard key={x.slug} d={x} />
            ))}
          </div>
        </section>
      </div>
    </article>
  );
}
