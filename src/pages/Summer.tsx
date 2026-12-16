import { Link } from 'react-router-dom';
import Photo from '../components/Photo';
import DestinationCard, { Arrow } from '../components/DestinationCard';
import { PriceNote, SectionHead } from '../components/Section';
import { DESTINATIONS, REGIONS } from '../data/destinations';
import { COLL_BY_SLUG } from '../data/collections';
import { useI18n } from '../lib/i18n';
import { egpRange, monthName } from '../lib/format';

const COASTAL = DESTINATIONS.filter((d) => d.types.includes('beach'));

export default function Summer() {
  const { tr, lang, t } = useI18n();
  return (
    <>
      <header className="relative isolate flex min-h-[78svh] items-end overflow-hidden bg-sea-900 pb-14 pt-32">
        <Photo id="nc-agiba" priority className="absolute inset-0 -z-10 h-full w-full !bg-sea-900" sizes="100vw" credit="corner" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-sea-900/90 via-sea-900/30 to-sea-900/30" />
        <div className="wrap">
          <p className="mb-4 text-[14px] font-medium text-sand">{t('navSummer')}</p>
          <h1 className="display max-w-3xl text-white">{lang === 'ar' ? 'المصيف اللي على مزاجك — متوسط ولا أحمر؟' : 'Your kind of summer — Mediterranean or Red Sea?'}</h1>
          <p className="mt-5 max-w-xl text-[18px] text-white/85">
            {lang === 'ar' ? 'قارن الشواطئ بالمسافة والسعر والموسم، واختار من غير ما تفتح ١٠ تابات.' : 'Compare beaches by distance, price and season — without opening ten tabs.'}
          </p>
        </div>
      </header>

      <section className="wrap py-16 md:py-24">
        <SectionHead kicker={lang === 'ar' ? 'مقارنة سريعة' : 'Quick comparison'} title={lang === 'ar' ? 'كل المصايف في جدول واحد' : 'Every beach escape in one table'} />
        <div className="overflow-x-auto rounded-2xl border border-sea/10 bg-white">
          <table className="w-full min-w-[820px] text-start text-[14.5px]">
            <thead className="bg-sea text-paper">
              <tr>
                {[lang === 'ar' ? 'الوجهة' : 'Destination', lang === 'ar' ? 'البحر' : 'Sea', lang === 'ar' ? 'من القاهرة' : 'From Cairo', lang === 'ar' ? 'إقامة اقتصادية' : 'Budget stay', lang === 'ar' ? 'إقامة متوسطة' : 'Mid-range stay', t('bestTime')].map((h) => (
                  <th key={h} className="px-4 py-3 text-start font-semibold">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {COASTAL.map((d) => (
                <tr key={d.slug} className="border-t border-sea/10 transition hover:bg-paper">
                  <td className="px-4 py-3.5"><Link to={`/destinations/${d.slug}`} className="font-bold text-sea hover:text-sunset-600">{tr(d.name)}</Link></td>
                  <td className="px-4 py-3.5 text-ink-600">{tr(REGIONS[d.region])}</td>
                  <td className="px-4 py-3.5 text-ink-600">{tr(d.transport.find((x) => x.mode === 'bus' || x.mode === 'car')?.duration ?? d.transport[0].duration)}</td>
                  <td className="num px-4 py-3.5 font-semibold text-sea">{egpRange(d.stay[0].price, lang)}</td>
                  <td className="num px-4 py-3.5 font-semibold text-sea">{egpRange(d.stay[1].price, lang)}</td>
                  <td className="px-4 py-3.5 text-ink-600">{tr(d.bestTime)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-[13px] text-ink-400">{lang === 'ar' ? 'الإقامة للغرفة في الليلة. المدة بالأتوبيس أو العربية.' : 'Stays per room per night. Duration by bus or car.'}</p>
      </section>

      <section className="bg-white py-16 md:py-24">
        <div className="wrap">
          <SectionHead kicker={lang === 'ar' ? 'تقويم المواسم' : 'Season calendar'} title={lang === 'ar' ? 'تروح فين في أنهي شهر' : 'Where to go, month by month'} />
          <div className="overflow-x-auto">
            <div className="min-w-[760px]">
              <div className="grid grid-cols-[160px_repeat(12,minmax(0,1fr))] gap-1 text-[12px] text-ink-400">
                <span />
                {Array.from({ length: 12 }, (_, i) => <span key={i} className="text-center">{monthName(i + 1, lang, true)}</span>)}
              </div>
              {COASTAL.map((d) => (
                <div key={d.slug} className="mt-1 grid grid-cols-[160px_repeat(12,minmax(0,1fr))] items-center gap-1">
                  <Link to={`/destinations/${d.slug}`} className="truncate pe-2 text-[14px] font-semibold text-sea hover:text-sunset-600">{tr(d.name)}</Link>
                  {Array.from({ length: 12 }, (_, i) => (
                    <span key={i} title={`${tr(d.name)} · ${monthName(i + 1, lang)}`} className={`h-8 rounded ${d.bestMonths.includes(i + 1) ? 'bg-sunset' : 'bg-sea/5'}`} />
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="wrap py-16 md:py-24">
        <SectionHead kicker={lang === 'ar' ? 'الوجهات' : 'Destinations'} title={lang === 'ar' ? 'شواطئ مصر' : "Egypt's beaches"} />
        <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {COASTAL.map((d) => <DestinationCard key={d.slug} d={d} />)}
        </div>
        <div className="mt-16 grid gap-5 md:grid-cols-2">
          {['family-summer', 'weekend'].map((s) => {
            const c = COLL_BY_SLUG[s];
            return (
              <Link key={s} to={`/collections/${s}`} className="group relative overflow-hidden rounded-[24px]">
                <Photo id={c.cover} className="aspect-[16/9]" imgClassName="group-hover:scale-105" sizes="(min-width:768px) 45vw, 90vw" />
                <div className="absolute inset-0 bg-gradient-to-t from-sea-900/80 to-transparent" />
                <div className="absolute inset-x-6 bottom-6 flex items-end justify-between gap-4 text-white">
                  <div>
                    <p className="text-[13px] text-sand">{t('navCollections')}</p>
                    <h3 className="text-2xl text-white">{tr(c.title)}</h3>
                  </div>
                  <Arrow />
                </div>
              </Link>
            );
          })}
        </div>
        <PriceNote className="mt-12" compact />
      </section>
    </>
  );
}
