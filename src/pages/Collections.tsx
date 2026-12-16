import { Link, Navigate, useParams } from 'react-router-dom';
import Photo from '../components/Photo';
import { PageHero, PriceNote } from '../components/Section';
import WishButton from '../components/WishButton';
import { Arrow } from '../components/DestinationCard';
import { COLLECTIONS, COLL_BY_SLUG } from '../data/collections';
import { DEST_BY_SLUG } from '../data/destinations';
import { useI18n } from '../lib/i18n';
import { egpRange, num } from '../lib/format';
import { fromPrice } from '../lib/estimate';

export function CollectionsIndex() {
  const { tr, lang, t } = useI18n();
  return (
    <>
      <PageHero kicker={t('navCollections')} title={lang === 'ar' ? 'رحلات مختارة على حسب المزاج' : 'Trips curated by mood'} dek={lang === 'ar' ? 'قوائم تحريرية بنكتبها من تجربة — مش ترتيب إعلانات.' : 'Editorial lists written from experience — not paid placements.'} />
      <section className="wrap grid gap-x-6 gap-y-14 py-14 md:grid-cols-2 lg:grid-cols-3">
        {COLLECTIONS.map((c, i) => (
          <Link key={c.slug} to={`/collections/${c.slug}`} className={`group ${i % 3 === 1 ? 'lg:translate-y-12' : ''}`}>
            <Photo id={c.cover} className="aspect-[4/5] rounded-[22px]" imgClassName="group-hover:scale-[1.04]" sizes="(min-width:1024px) 30vw, 45vw" />
            <p className="num mt-4 text-[13px] font-semibold text-sunset-600">{num(c.items.length, lang)} {lang === 'ar' ? 'محطات' : 'stops'}</p>
            <h2 className="mt-1 text-[26px] group-hover:text-sunset-600">{tr(c.title)}</h2>
            <p className="mt-2 text-ink-600">{tr(c.dek)}</p>
          </Link>
        ))}
      </section>
    </>
  );
}

export function CollectionDetail() {
  const { slug = '' } = useParams();
  const c = COLL_BY_SLUG[slug];
  const { tr, lang, t } = useI18n();
  if (!c) return <Navigate to="/collections" replace />;
  const others = COLLECTIONS.filter((x) => x.slug !== c.slug).slice(0, 3);
  return (
    <>
      <header className="relative isolate flex min-h-[72svh] items-end overflow-hidden bg-sea-900 pb-14 pt-32">
        <Photo id={c.cover} priority className="absolute inset-0 -z-10 h-full w-full !bg-sea-900" sizes="100vw" credit="corner" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-sea-900/90 via-sea-900/30 to-sea-900/30" />
        <div className="wrap">
          <Link to="/collections" className="mb-4 inline-block text-[14px] font-medium text-sand hover:text-white">{t('navCollections')}</Link>
          <h1 className="display max-w-4xl text-white">{tr(c.title)}</h1>
          <p className="mt-5 max-w-xl text-[18px] text-white/85">{tr(c.dek)}</p>
        </div>
      </header>
      <section className="wrap py-16">
        <ol className="space-y-16 md:space-y-24">
          {c.items.map((it, i) => {
            const d = DEST_BY_SLUG[it.dest];
            const photo = d.gallery[(i * 2) % d.gallery.length] === c.cover ? d.card : d.gallery[(i * 2) % d.gallery.length];
            return (
              <li key={i} className="grid items-center gap-8 md:grid-cols-12">
                <div className={`relative md:col-span-7 ${i % 2 ? 'md:order-2 md:col-start-6' : ''}`}>
                  <Link to={`/destinations/${d.slug}`}>
                    <Photo id={photo} className="aspect-[16/10] rounded-[22px]" sizes="(min-width:768px) 55vw, 90vw" credit />
                  </Link>
                  <WishButton slug={d.slug} className="absolute end-4 top-4" />
                </div>
                <div className={`md:col-span-5 ${i % 2 ? 'md:order-1 md:col-start-1 md:row-start-1' : ''}`}>
                  <p className="num text-[56px] font-bold leading-none text-sand-600">{num(i + 1, lang)}</p>
                  <h2 className="mt-3 text-[clamp(1.7rem,3vw,2.4rem)]">{tr(d.name)}</h2>
                  <p className="mt-3 text-[18px] leading-relaxed text-ink-600">{tr(it.note)}</p>
                  <p className="num mt-4 text-[14px] text-ink-400">{t('approxBudget')}: <span className="font-semibold text-sea">{egpRange(fromPrice(d), lang)}</span> {t('perPerson')}</p>
                  <Link to={`/destinations/${d.slug}`} className="mt-5 inline-flex items-center gap-1.5 font-semibold text-sea hover:text-sunset-600">{t('exploreDest')} <Arrow size={16} /></Link>
                </div>
              </li>
            );
          })}
        </ol>
        <PriceNote className="mt-16" compact />
        <h2 className="mb-8 mt-20 text-2xl">{lang === 'ar' ? 'مجموعات تانية' : 'More collections'}</h2>
        <div className="grid gap-6 md:grid-cols-3">
          {others.map((o) => (
            <Link key={o.slug} to={`/collections/${o.slug}`} className="group">
              <Photo id={o.cover} className="aspect-[16/10] rounded-2xl" imgClassName="group-hover:scale-105" sizes="30vw" />
              <h3 className="mt-3 text-xl group-hover:text-sunset-600">{tr(o.title)}</h3>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
