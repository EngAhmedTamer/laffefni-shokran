import { createContext, useContext, useEffect, useMemo, type ReactNode } from 'react';
import type { L, Lang } from '../data/types';
import { useStored } from './storage';

const UI = {
  brand: { ar: 'لففني شكراً', en: 'Laffefni Shokran' },
  brandAlt: { ar: 'LAFFEFNI SHOKRAN', en: 'لففني شكراً' },
  tagline: { ar: 'مصر فيها حكايات كتير... تعالى نلف!', en: 'Explore More. Experience Egypt.' },
  navHome: { ar: 'الرئيسية', en: 'Home' },
  navDiscover: { ar: 'اكتشف مصر', en: 'Discover Egypt' },
  navSummer: { ar: 'المصايف', en: 'Summer Escapes' },
  navActivities: { ar: 'الرحلات والأنشطة', en: 'Trips & Activities' },
  navGuides: { ar: 'دليل السفر', en: 'Travel Guide' },
  navAbout: { ar: 'من نحن', en: 'About' },
  navMap: { ar: 'الخريطة', en: 'Map' },
  navCollections: { ar: 'مجموعات مختارة', en: 'Collections' },
  planTrip: { ar: 'خطط رحلتك', en: 'Plan Your Trip' },
  search: { ar: 'بحث', en: 'Search' },
  wishlist: { ar: 'المفضلة', en: 'Wishlist' },
  explore: { ar: 'اكتشف', en: 'Explore' },
  exploreDest: { ar: 'اكتشف الوجهة', en: 'Explore destination' },
  bestTime: { ar: 'أفضل وقت', en: 'Best time' },
  duration: { ar: 'مدة مقترحة', en: 'Suggested stay' },
  approxBudget: { ar: 'ميزانية تقريبية', en: 'Approx. budget' },
  fromPP: { ar: 'تبدأ من', en: 'From' },
  perPerson: { ar: 'للفرد', en: 'per person' },
  perNightRoom: { ar: 'للغرفة / الليلة', en: 'per room / night' },
  perDayPerson: { ar: 'للفرد / اليوم', en: 'per person / day' },
  perTrip: { ar: 'للرحلة', en: 'per trip' },
  oneWay: { ar: 'ذهاب فقط', en: 'one way' },
  perCar: { ar: 'للعربية', en: 'per car' },
  budget: { ar: 'اقتصادي', en: 'Budget' },
  mid: { ar: 'متوسط', en: 'Mid-range' },
  premium: { ar: 'فاخر', en: 'Premium' },
  disclaimer: {
    ar: 'الأسعار استرشادية وقابلة للتغيير حسب الموسم ومواعيد الحجز ومقدم الخدمة.',
    en: 'Prices are indicative and change with season, booking dates and provider.',
  },
  notLive: {
    ar: 'تقديرات مرجعية وليست أسعار حجز مباشرة. مفيش عروض أو إتاحة حقيقية هنا.',
    en: 'Reference estimates, not live booking prices. No real offers or availability are shown.',
  },
  lastUpdated: { ar: 'آخر تحديث للأسعار', en: 'Prices last reviewed' },
  addWish: { ar: 'أضف للمفضلة', en: 'Save to wishlist' },
  removeWish: { ar: 'إزالة من المفضلة', en: 'Remove from wishlist' },
  addedWish: { ar: 'اتضافت للمفضلة', en: 'Saved to your wishlist' },
  removedWish: { ar: 'اتشالت من المفضلة', en: 'Removed from your wishlist' },
  viewAll: { ar: 'شوف الكل', en: 'View all' },
  readMore: { ar: 'اقرأ المقال', en: 'Read article' },
  minRead: { ar: 'دقائق قراءة', en: 'min read' },
  photo: { ar: 'تصوير', en: 'Photo' },
  langSwitch: { ar: 'EN', en: 'ع' },
  langSwitchLabel: { ar: 'Switch to English', en: 'التحويل للعربية' },
  menu: { ar: 'القائمة', en: 'Menu' },
  close: { ar: 'إغلاق', en: 'Close' },
  demo: { ar: 'تجريبي', en: 'Demo' },
  recentlyViewed: { ar: 'شفتها مؤخراً', en: 'Recently viewed' },
  similar: { ar: 'وجهات شبهها', en: 'Similar destinations' },
  noResults: { ar: 'مفيش نتائج مطابقة. جرّب تغيّر الفلاتر.', en: 'No matches. Try loosening the filters.' },
  clearFilters: { ar: 'امسح الفلاتر', en: 'Clear filters' },
  credits: { ar: 'مصادر الصور', en: 'Photo credits' },
  privacy: { ar: 'سياسة الخصوصية', en: 'Privacy policy' },
  terms: { ar: 'الشروط والأحكام', en: 'Terms & conditions' },
  contact: { ar: 'تواصل معنا', en: 'Contact us' },
  brandStatement: { ar: 'لففني شكراً... بنقربلك مصر، مكان بمكان.', en: 'Laffefni Shokran — bringing Egypt closer, one place at a time.' },
} satisfies Record<string, L>;

export type UIKey = keyof typeof UI;

interface I18n {
  lang: Lang;
  dir: 'rtl' | 'ltr';
  setLang: (l: Lang) => void;
  toggle: () => void;
  t: (k: UIKey) => string;
  tr: (l: L | undefined) => string;
}

const Ctx = createContext<I18n | null>(null);

/** First visit: Arabic unless the device only speaks English. The toggle in the header switches any time. */
function detectLang(): Lang {
  try {
    const langs = (navigator.languages?.length ? navigator.languages : [navigator.language]).map((l) => l.toLowerCase());
    if (langs.some((l) => l.startsWith('ar'))) return 'ar';
    if (langs[0]?.startsWith('en')) return 'en';
  } catch {
    /* ignore */
  }
  return 'ar';
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useStored<Lang>('lang', detectLang());
  const dir = lang === 'ar' ? 'rtl' : 'ltr';

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
    document.body.classList.toggle('font-ar', lang === 'ar');
    document.body.classList.toggle('font-en', lang === 'en');
  }, [lang, dir]);

  const value = useMemo<I18n>(
    () => ({
      lang,
      dir,
      setLang,
      toggle: () => setLang(lang === 'ar' ? 'en' : 'ar'),
      t: (k) => UI[k][lang],
      tr: (l) => (l ? l[lang] : ''),
    }),
    [lang, dir, setLang],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useI18n(): I18n {
  const v = useContext(Ctx);
  if (!v) throw new Error('useI18n outside provider');
  return v;
}
