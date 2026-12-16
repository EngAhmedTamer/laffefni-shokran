import { lazy, Suspense } from 'react';
import { PageHero } from '../components/Section';
import { useI18n } from '../lib/i18n';

const EgyptMap = lazy(() => import('../components/EgyptMap'));

export default function MapPage() {
  const { lang, t } = useI18n();
  return (
    <>
      <PageHero kicker={t('navMap')} title={lang === 'ar' ? 'خريطة مصر التفاعلية' : 'Interactive map of Egypt'} dek={lang === 'ar' ? 'من مطروح لأسوان: دوس على أي نقطة.' : 'From Matrouh to Aswan: tap any pin.'} />
      <section className="wrap py-12">
        <Suspense fallback={<div className="h-[640px] animate-pulse rounded-[26px] bg-sea-100" />}>
          <EgyptMap height={640} />
        </Suspense>
      </section>
    </>
  );
}
