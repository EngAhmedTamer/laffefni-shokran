import { Link } from 'react-router-dom';
import { Heart, Trash2 } from 'lucide-react';
import DestinationCard, { DestinationRow } from '../components/DestinationCard';
import { PageHero } from '../components/Section';
import { DEST_BY_SLUG, FEATURED_ORDER } from '../data/destinations';
import { useApp } from '../lib/app';
import { useI18n } from '../lib/i18n';
import { egpRange, num } from '../lib/format';
import { fromPrice } from '../lib/estimate';

export default function Wishlist() {
  const { wishlist, clearWishlist, recent, notify } = useApp();
  const { lang, t, tr } = useI18n();
  const list = wishlist.map((s) => DEST_BY_SLUG[s]).filter(Boolean);
  const total = list.reduce<[number, number]>((a, d) => { const f = fromPrice(d); return [a[0] + f[0], a[1] + f[1]]; }, [0, 0]);

  return (
    <>
      <PageHero
        kicker={t('wishlist')}
        title={lang === 'ar' ? 'الأماكن اللي نفسك تروحها' : 'The places you want to go'}
        dek={lang === 'ar' ? 'محفوظة على الجهاز ده بس — من غير حساب.' : 'Saved on this device only — no account needed.'}
      />
      <section className="wrap py-12">
        {list.length === 0 ? (
          <div className="mx-auto max-w-xl rounded-[28px] bg-white p-10 text-center">
            <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-sunset-100 text-sunset-600"><Heart size={28} /></span>
            <h2 className="mt-5 text-2xl">{lang === 'ar' ? 'المفضلة فاضية' : 'Your wishlist is empty'}</h2>
            <p className="mt-2 text-ink-600">{lang === 'ar' ? 'دوس على القلب في أي وجهة عشان تحفظها هنا.' : 'Tap the heart on any destination to save it here.'}</p>
            <Link to="/destinations" className="btn-primary mt-6">{lang === 'ar' ? 'اكتشف الأماكن' : 'Discover places'}</Link>
            <div className="mt-10 text-start">
              <p className="mb-2 text-[13px] font-semibold text-ink-400">{lang === 'ar' ? 'ابدأ بدول' : 'Start with these'}</p>
              {FEATURED_ORDER.slice(0, 3).map((s) => <DestinationRow key={s} d={DEST_BY_SLUG[s]} />)}
            </div>
          </div>
        ) : (
          <>
            <div className="mb-10 flex flex-col justify-between gap-4 rounded-2xl bg-sea p-6 text-paper md:flex-row md:items-center">
              <p>
                <span className="num text-2xl font-bold text-white">{num(list.length, lang)}</span> {lang === 'ar' ? 'أماكن محفوظة · ميزانية اقتصادية تقريبية لزيارتهم كلهم:' : 'saved places · rough budget-tier cost to visit them all:'}{' '}
                <span className="num font-bold text-sand">{egpRange(total, lang)}</span> {t('perPerson')}
              </p>
              <button type="button" onClick={() => { clearWishlist(); notify(lang === 'ar' ? 'المفضلة اتمسحت.' : 'Wishlist cleared.', 'info'); }} className="btn-light !min-h-[40px]">
                <Trash2 size={16} /> {lang === 'ar' ? 'امسح الكل' : 'Clear all'}
              </button>
            </div>
            <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {list.map((d) => <DestinationCard key={d.slug} d={d} />)}
            </div>
          </>
        )}
        {recent.length > 0 && (
          <div className="mt-20">
            <h2 className="mb-4 text-xl">{t('recentlyViewed')}</h2>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
              {recent.map((s) => DEST_BY_SLUG[s]).filter(Boolean).map((d) => <DestinationRow key={d.slug} d={d} note={tr(d.bestTime)} />)}
            </div>
          </div>
        )}
      </section>
    </>
  );
}
