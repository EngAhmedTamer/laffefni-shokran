import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Facebook, Instagram, Mail, Youtube } from 'lucide-react';
import Logo from './Logo';
import { useI18n } from '../lib/i18n';
import { useApp } from '../lib/app';
import { readStore, writeStore } from '../lib/storage';
import { DESTINATIONS, FEATURED_ORDER, DEST_BY_SLUG } from '../data/destinations';
import { ARTICLES } from '../data/articles';

function TikTok({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5" />
      <path d="M14 3c.5 2.8 2.4 4.6 5 5" />
    </svg>
  );
}

export default function Footer() {
  const { t, tr, lang } = useI18n();
  const { notify } = useApp();
  const [email, setEmail] = useState('');

  const subscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      notify(lang === 'ar' ? 'اكتب إيميل صحيح.' : 'Please enter a valid email.', 'warn');
      return;
    }
    const list = readStore<string[]>('newsletter', []);
    writeStore('newsletter', Array.from(new Set([...list, email.trim()])));
    setEmail('');
    notify(lang === 'ar' ? 'اتسجّل في النشرة (تجريبي — محفوظ على جهازك بس).' : 'Subscribed (demo — saved on this device only).');
  };

  const social = [
    { I: Instagram, n: 'Instagram' },
    { I: Facebook, n: 'Facebook' },
    { I: TikTok, n: 'TikTok' },
    { I: Youtube, n: 'YouTube' },
  ];

  return (
    <footer className="mt-24 bg-sea text-paper">
      <div className="wrap grid gap-12 py-16 md:grid-cols-12">
        <div className="md:col-span-4">
          <Logo tone="light" />
          <p className="mt-5 max-w-sm text-[15px] leading-relaxed text-paper/75">
            {lang === 'ar'
              ? 'منصة مصرية لاكتشاف وتخطيط الرحلات داخل مصر: وجهات مختارة بعناية، صور حقيقية، وأسعار استرشادية بالجنيه عشان تقرر صح.'
              : 'An Egyptian platform for discovering and planning trips across Egypt: carefully chosen places, real photographs and indicative EGP prices to help you decide well.'}
          </p>
          <p className="mt-6 text-xl font-bold text-sand">{t('brandStatement')}</p>
          <div className="mt-6 flex gap-2">
            {social.map(({ I, n }) => (
              <button
                key={n}
                type="button"
                onClick={() => notify(lang === 'ar' ? `حساب ${n} تجريبي — المشروع عرض توضيحي.` : `${n} account is a demo — this project is a showcase.`, 'info')}
                className="grid h-11 w-11 place-items-center rounded-full border border-paper/20 text-paper/80 transition hover:border-sunset hover:bg-sunset hover:text-white"
                aria-label={n}
              >
                <I size={18} />
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-5">
          <div>
            <h4 className="mb-4 text-[14px] font-semibold text-sand">{t('navDiscover')}</h4>
            <ul className="space-y-2.5 text-[14.5px] text-paper/75">
              {FEATURED_ORDER.slice(0, 7).map((s) => (
                <li key={s}><Link className="hover:text-white" to={`/destinations/${s}`}>{tr(DEST_BY_SLUG[s].name)}</Link></li>
              ))}
              <li><Link className="font-semibold text-white hover:text-sand" to="/destinations">{t('viewAll')} ({DESTINATIONS.length})</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="mb-4 text-[14px] font-semibold text-sand">{t('navGuides')}</h4>
            <ul className="space-y-2.5 text-[14.5px] text-paper/75">
              {ARTICLES.slice(0, 5).map((a) => (
                <li key={a.slug}><Link className="hover:text-white" to={`/guides/${a.slug}`}>{tr(a.title)}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="mb-4 text-[14px] font-semibold text-sand">{t('brand')}</h4>
            <ul className="space-y-2.5 text-[14.5px] text-paper/75">
              <li><Link className="hover:text-white" to="/about">{t('navAbout')}</Link></li>
              <li><Link className="hover:text-white" to="/about#contact">{t('contact')}</Link></li>
              <li><Link className="hover:text-white" to="/collections">{t('navCollections')}</Link></li>
              <li><Link className="hover:text-white" to="/map">{t('navMap')}</Link></li>
              <li><Link className="hover:text-white" to="/plan">{t('planTrip')}</Link></li>
              <li><Link className="hover:text-white" to="/credits">{t('credits')}</Link></li>
            </ul>
          </div>
        </div>

        <div className="md:col-span-3">
          <h4 className="mb-2 text-[14px] font-semibold text-sand">{lang === 'ar' ? 'نشرة لففني' : 'The Laffefni letter'}</h4>
          <p className="mb-4 text-[14.5px] text-paper/75">
            {lang === 'ar' ? 'مكان جديد كل أسبوعين، ونصايح توفير قبل المواسم.' : 'A new place every two weeks, plus money-saving tips before each season.'}
          </p>
          <form onSubmit={subscribe} className="flex flex-col gap-2" noValidate>
            <label htmlFor="nl" className="sr-only">Email</label>
            <div className="flex items-center gap-2 rounded-full bg-paper/10 p-1.5 ps-4 focus-within:ring-2 focus-within:ring-sunset">
              <Mail size={16} className="flex-none text-paper/50" />
              <input id="nl" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@email.com" className="min-w-0 flex-1 bg-transparent text-[16px] text-white outline-none placeholder:text-paper/40" dir="ltr" />
              <button className="btn-primary !min-h-[40px] !px-4 text-sm">{lang === 'ar' ? 'اشترك' : 'Join'}</button>
            </div>
            <p className="text-[12px] text-paper/50">{lang === 'ar' ? 'تجريبي: مفيش إيميلات بتتبعت.' : 'Demo: no emails are sent.'}</p>
          </form>
        </div>
      </div>
      <div className="border-t border-paper/10">
        <div className="wrap flex flex-col gap-3 py-6 text-[13px] text-paper/55 md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} {t('brand')} · {t('tagline')}</p>
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            <Link to="/privacy" className="hover:text-white">{t('privacy')}</Link>
            <Link to="/terms" className="hover:text-white">{t('terms')}</Link>
            <Link to="/credits" className="hover:text-white">{t('credits')}</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
