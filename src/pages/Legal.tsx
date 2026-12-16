import { PageHero } from '../components/Section';
import { useI18n } from '../lib/i18n';

export function Privacy() {
  const { lang, t } = useI18n();
  const ar = lang === 'ar';
  return (
    <>
      <PageHero kicker={t('privacy')} title={ar ? 'خصوصيتك ببساطة' : 'Your privacy, plainly'} dek={ar ? 'آخر تحديث: ١٤ ديسمبر ٢٠٢٦' : 'Last updated: 14 December 2026'} />
      <section className="wrap prose-ed max-w-3xl py-12">
        <h2>{ar ? 'إيه اللي بنحفظه' : 'What we store'}</h2>
        <p>{ar ? 'الموقع ده واجهة أمامية بس، مفيش خادم ولا قاعدة بيانات. المفضلة، الأماكن اللي شفتها، خطط الرحلات، اللغة، والاستفسارات التجريبية كلها بتتحفظ في متصفحك (localStorage) على نفس الجهاز.' : 'This site is front-end only, with no server or database. Your wishlist, recently viewed places, trip plans, language and demo inquiries are kept in your browser (localStorage) on this device.'}</p>
        <h2>{ar ? 'إيه اللي مش بنعمله' : 'What we never do'}</h2>
        <ul>
          <li>{ar ? 'مش بنبعت بياناتك لأي حد.' : 'We do not send your data to anyone.'}</li>
          <li>{ar ? 'مفيش حسابات ولا كلمات سر ولا دفع.' : 'There are no accounts, passwords or payments.'}</li>
          <li>{ar ? 'مفيش أدوات تتبع إعلانية.' : 'There are no advertising trackers.'}</li>
        </ul>
        <h2>{ar ? 'خدمات خارجية' : 'Third-party services'}</h2>
        <p>{ar ? 'الصور بتتحمل من ويكيميديا كومنز، والخريطة من OpenStreetMap، والخطوط من Google Fonts. الخدمات دي ممكن تشوف عنوان الـ IP بتاعك زي أي موقع.' : 'Photos load from Wikimedia Commons, map tiles from OpenStreetMap and fonts from Google Fonts. Like any website, these services can see your IP address.'}</p>
        <h2>{ar ? 'تمسح بياناتك إزاي' : 'Deleting your data'}</h2>
        <p>{ar ? 'امسح بيانات الموقع من إعدادات المتصفح، أو استخدم أزرار المسح في صفحات المفضلة والمخطط.' : 'Clear site data in your browser settings, or use the clear buttons on the wishlist and planner pages.'}</p>
      </section>
    </>
  );
}

export function Terms() {
  const { lang, t } = useI18n();
  const ar = lang === 'ar';
  return (
    <>
      <PageHero kicker={t('terms')} title={ar ? 'الشروط والأحكام' : 'Terms & conditions'} dek={ar ? 'آخر تحديث: ١٤ ديسمبر ٢٠٢٦' : 'Last updated: 14 December 2026'} />
      <section className="wrap prose-ed max-w-3xl py-12">
        <h2>{ar ? 'طبيعة الخدمة' : 'What this service is'}</h2>
        <p>{ar ? 'لففني شكراً منصة لاكتشاف الأماكن وتخطيط الرحلات داخل مصر. إحنا مش وكالة سفر، ومفيش أي حجز أو دفع حقيقي بيتم من خلال الموقع. أي زر متعلق بالحجز أو الاستفسار تجريبي ومعلَّم كده.' : 'Laffefni Shokran is a platform for discovering places and planning trips within Egypt. We are not a travel agency and no real booking or payment happens through the site. Any booking- or inquiry-related button is a demo and labelled as such.'}</p>
        <h2>{ar ? 'الأسعار' : 'Prices'}</h2>
        <p>{t('disclaimer')} {ar ? 'النطاقات المعروضة تقديرات مرجعية تمت مراجعتها في ديسمبر ٢٠٢٦، وليست أسعار حجز مباشرة ولا عروض. أسعار المواقع الأثرية بتختلف للمصريين والأجانب وبتتغير بقرارات رسمية — راجع المصادر الرسمية قبل السفر.' : 'Ranges shown are reference estimates reviewed in December 2026 — not live booking prices or offers. Archaeological site prices differ for Egyptians and foreigners and change by official decision; check official sources before travelling.'}</p>
        <h2>{ar ? 'السلامة' : 'Safety'}</h2>
        <p>{ar ? 'الأنشطة زي الغطس والسفاري والهايكنج فيها مخاطر. اختار مقدمي خدمة مرخصين، والتزم بتعليمات السلامة والتحذيرات الرسمية للسفر.' : 'Activities such as diving, safaris and hiking carry risk. Use licensed operators and follow safety guidance and official travel advisories.'}</p>
        <h2>{ar ? 'المحتوى والصور' : 'Content & photos'}</h2>
        <p>{ar ? 'الصور ملك أصحابها ومستخدمة حسب رخص ويكيميديا كومنز المذكورة في صفحة مصادر الصور.' : 'Photos belong to their authors and are used under the Wikimedia Commons licences listed on the photo credits page.'}</p>
      </section>
    </>
  );
}

export function NotFound() {
  const { lang } = useI18n();
  return (
    <PageHero kicker="404" title={lang === 'ar' ? 'المكان ده مش على الخريطة.' : "This place isn't on the map."} dek={lang === 'ar' ? 'يمكن اللينك اتغير. جرّب ترجع للرئيسية أو تدور على وجهة.' : 'The link may have changed. Head home or search for a destination.'}>
      <a href="#/" className="btn-primary mt-8">{lang === 'ar' ? 'الرئيسية' : 'Home'}</a>
    </PageHero>
  );
}
