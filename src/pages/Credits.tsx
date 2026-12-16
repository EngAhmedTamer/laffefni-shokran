import { useMemo, useState } from 'react';
import { PageHero } from '../components/Section';
import Photo from '../components/Photo';
import { PHOTOS } from '../data/photos';
import { useI18n } from '../lib/i18n';
import { num } from '../lib/format';

export default function Credits() {
  const { lang, tr, t } = useI18n();
  const [q, setQ] = useState('');
  const all = useMemo(() => Object.values(PHOTOS), []);
  const list = all.filter((p) => !q || [p.place.ar, p.place.en, p.by].some((s) => s.toLowerCase().includes(q.toLowerCase())));
  return (
    <>
      <PageHero
        kicker={t('credits')}
        title={lang === 'ar' ? 'كل صورة ليها صاحب ومكان' : 'Every photo has a maker and a place'}
        dek={lang === 'ar'
          ? `${num(all.length, lang)} صورة من ويكيميديا كومنز، اتختارت من تصنيفات بتحدد المكان واتراجعت بالنظر. الصور مستخدمة حسب رخصها (CC BY / CC BY-SA / CC0 / ملكية عامة) مع ذكر المصور.`
          : `${all.length} photographs from Wikimedia Commons, chosen from location-specific categories and checked by eye. Used under their licences (CC BY / CC BY-SA / CC0 / public domain) with attribution.`}
      >
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={lang === 'ar' ? 'دوّر بالمكان أو المصور…' : 'Filter by place or photographer…'} className="field mt-8 max-w-md !rounded-full" aria-label={t('search')} />
      </PageHero>
      <section className="wrap py-12">
        <ul className="grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
          {list.map((p) => (
            <li key={p.id}>
              <a href={p.page} target="_blank" rel="noreferrer" className="group block">
                <Photo id={p.id} className="aspect-[3/2] rounded-xl" sizes="25vw" />
                <p className="mt-2 font-semibold text-sea group-hover:text-sunset-600">{tr(p.place)}</p>
                <p className="text-[13px] text-ink-600">{p.by} · {p.license}</p>
              </a>
            </li>
          ))}
        </ul>
        <p className="mt-12 max-w-3xl text-[14px] text-ink-400">
          {lang === 'ar'
            ? 'الصور بتتحمل مباشرة من خوادم ويكيميديا بمقاسات قياسية. لو صورة مش متاحة لأي سبب، الموقع بيعرض خانة محايدة مكتوب عليها اسم المكان بدل ما يعرض صورة لمكان تاني. لو لقيت خطأ في مطابقة صورة، ابعتلنا من صفحة التواصل.'
            : 'Images load directly from Wikimedia at standard thumbnail sizes. If one is unavailable, the site shows a neutral placeholder labelled with the place rather than a photo of somewhere else. Spot a mismatch? Tell us via the contact page.'}
        </p>
      </section>
    </>
  );
}
