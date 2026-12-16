import { useEffect, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { motion, useScroll, useSpring } from 'framer-motion';
import Photo from '../components/Photo';
import { PageHero, PriceNote } from '../components/Section';
import { DestinationRow } from '../components/DestinationCard';
import { ARTICLES, ART_BY_SLUG } from '../data/articles';
import { DEST_BY_SLUG } from '../data/destinations';
import { useI18n } from '../lib/i18n';
import { fmtDate, num } from '../lib/format';

export function GuidesIndex() {
  const { tr, lang, t } = useI18n();
  const cats = Array.from(new Set(ARTICLES.map((a) => a.category[lang])));
  const [cat, setCat] = useState('all');
  const list = ARTICLES.filter((a) => cat === 'all' || a.category[lang] === cat);
  const [lead, ...rest] = list;
  return (
    <>
      <PageHero kicker={t('navGuides')} title={lang === 'ar' ? 'مجلة لففني: اقرا، قارن، وروح وانت فاهم.' : 'The Laffefni journal: read, compare, go prepared.'} />
      <section className="wrap py-12">
        <div className="no-scrollbar mb-10 flex gap-2 overflow-x-auto">
          {['all', ...cats].map((c) => (
            <button key={c} type="button" onClick={() => setCat(c)} aria-pressed={cat === c} className={`chip flex-none ${cat === c ? 'chip-on' : ''}`}>{c === 'all' ? (lang === 'ar' ? 'كل المقالات' : 'All articles') : c}</button>
          ))}
        </div>
        {lead && (
          <Link to={`/guides/${lead.slug}`} className="group grid items-center gap-8 md:grid-cols-12">
            <Photo id={lead.cover} className="aspect-[16/10] rounded-[24px] md:col-span-7" imgClassName="group-hover:scale-[1.03]" sizes="(min-width:768px) 55vw, 90vw" />
            <div className="md:col-span-5">
              <p className="text-[13px] font-semibold text-sunset-600">{tr(lead.category)} · {num(lead.readMin, lang)} {t('minRead')}</p>
              <h2 className="mt-2 text-[clamp(1.8rem,3vw,2.6rem)] group-hover:text-sunset-600">{tr(lead.title)}</h2>
              <p className="mt-3 text-[17px] text-ink-600">{tr(lead.dek)}</p>
              <p className="mt-4 text-[13px] text-ink-400">{fmtDate(lead.date, lang)}</p>
            </div>
          </Link>
        )}
        <div className="mt-16 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {rest.map((a) => (
            <Link key={a.slug} to={`/guides/${a.slug}`} className="group">
              <Photo id={a.cover} className="aspect-[3/2] rounded-2xl" imgClassName="group-hover:scale-[1.04]" sizes="(min-width:1024px) 30vw, 45vw" />
              <p className="mt-4 text-[13px] font-semibold text-sunset-600">{tr(a.category)} · {num(a.readMin, lang)} {t('minRead')}</p>
              <h3 className="mt-1.5 text-[22px] group-hover:text-sunset-600">{tr(a.title)}</h3>
              <p className="mt-2 line-clamp-2 text-ink-600">{tr(a.dek)}</p>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}

export function ArticlePage() {
  const { slug = '' } = useParams();
  const a = ART_BY_SLUG[slug];
  const { tr, lang, t } = useI18n();
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  useEffect(() => {
    if (a) document.title = `${tr(a.title)} — ${t('brand')}`;
  }, [a, tr, t]);
  if (!a) return <Navigate to="/guides" replace />;
  const more = ARTICLES.filter((x) => x.slug !== a.slug).slice(0, 3);
  return (
    <article>
      <motion.div className="fixed inset-x-0 top-[76px] z-40 h-0.5 origin-[0%] bg-sunset rtl:origin-[100%]" style={{ scaleX: progress }} />
      <header className="wrap max-w-4xl pb-10 pt-32 md:pt-40">
        <Link to="/guides" className="kicker mb-5">{tr(a.category)}</Link>
        <h1 className="text-[clamp(2.1rem,5vw,3.8rem)] leading-[1.08]">{tr(a.title)}</h1>
        <p className="mt-5 text-[20px] leading-relaxed text-ink-600">{tr(a.dek)}</p>
        <p className="mt-6 text-[14px] text-ink-400">{lang === 'ar' ? 'فريق لففني شكراً' : 'Laffefni Shokran team'} · {fmtDate(a.date, lang)} · {num(a.readMin, lang)} {t('minRead')}</p>
      </header>
      <div className="wrap">
        <Photo id={a.cover} priority className="aspect-[21/9] rounded-[26px]" sizes="100vw" credit="corner" />
      </div>
      <div className="wrap grid max-w-6xl gap-12 py-14 lg:grid-cols-12">
        <div className="prose-ed lg:col-span-8">
          {a.body.map((b, i) => (
            <div key={i}>
              {b.h && <h2>{tr(b.h)}</h2>}
              {b.p && <p>{tr(b.p)}</p>}
              {b.list && <ul>{b.list.map((x, k) => <li key={k}>{tr(x)}</li>)}</ul>}
              {b.table && (
                <div className="mb-8 overflow-x-auto rounded-2xl border border-sea/10 bg-white">
                  <table className="w-full min-w-[520px] text-[14.5px]">
                    <thead className="bg-sea text-paper">
                      <tr>{b.table.head.map((h, k) => <th key={k} className="px-4 py-3 text-start font-semibold">{tr(h)}</th>)}</tr>
                    </thead>
                    <tbody>
                      {b.table.rows.map((r, k) => (
                        <tr key={k} className="border-t border-sea/10">
                          {r.map((c, j) => <td key={j} className={`num px-4 py-3 ${j === 0 ? 'font-semibold text-sea' : 'text-ink-600'}`}>{tr(c)}</td>)}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          ))}
          <PriceNote className="mt-10" compact />
        </div>
        <aside className="lg:col-span-4">
          <div className="sticky top-28">
            <p className="mb-3 text-[13px] font-semibold text-ink-400">{lang === 'ar' ? 'أماكن في المقال' : 'Places in this article'}</p>
            <div className="space-y-1">
              {a.related.map((s) => DEST_BY_SLUG[s]).filter(Boolean).map((d) => <DestinationRow key={d.slug} d={d} />)}
            </div>
            <Link to={`/plan?dest=${a.related[0]}`} className="btn-primary mt-6 w-full">{t('planTrip')}</Link>
          </div>
        </aside>
      </div>
      <section className="wrap border-t border-sea/10 py-14">
        <h2 className="mb-8 text-2xl">{lang === 'ar' ? 'اقرا كمان' : 'Read next'}</h2>
        <div className="grid gap-6 md:grid-cols-3">
          {more.map((m) => (
            <Link key={m.slug} to={`/guides/${m.slug}`} className="group">
              <Photo id={m.cover} className="aspect-[3/2] rounded-2xl" imgClassName="group-hover:scale-105" sizes="30vw" />
              <h3 className="mt-3 text-xl group-hover:text-sunset-600">{tr(m.title)}</h3>
            </Link>
          ))}
        </div>
      </section>
    </article>
  );
}
