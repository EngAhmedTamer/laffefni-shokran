import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Heart, Menu, Search, X } from 'lucide-react';
import Logo from './Logo';
import { useI18n, type UIKey } from '../lib/i18n';
import { useApp } from '../lib/app';

export const NAV: { to: string; k: UIKey }[] = [
  { to: '/', k: 'navHome' },
  { to: '/destinations', k: 'navDiscover' },
  { to: '/summer', k: 'navSummer' },
  { to: '/activities', k: 'navActivities' },
  { to: '/guides', k: 'navGuides' },
  { to: '/about', k: 'navAbout' },
];

const HERO_ROUTES = [/^\/$/, /^\/destinations\/[^/]+$/, /^\/summer$/, /^\/collections\/[^/]+$/];

export default function Navbar() {
  const { t, toggle, lang } = useI18n();
  const { wishlist, setSearchOpen } = useApp();
  const { pathname } = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const overHero = HERO_ROUTES.some((r) => r.test(pathname)) && !scrolled && !open;

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
  }, [open]);

  const tone = overHero ? 'light' : 'dark';
  const iconBtn = `relative grid h-10 w-10 sm:h-11 sm:w-11 place-items-center rounded-full transition ${overHero ? 'text-white hover:bg-white/15' : 'text-sea hover:bg-sea/5'}`;

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${overHero ? 'bg-gradient-to-b from-black/45 to-transparent' : 'border-b border-sea/10 bg-paper/95 backdrop-blur-md'}`}
      >
        <div className="wrap flex h-[76px] items-center justify-between gap-2">
          <Link to="/" aria-label={t('brand')} className="flex-none">
            <Logo tone={tone} />
          </Link>

          <nav className="hidden items-center gap-0.5 xl:flex" aria-label="main">
            {NAV.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                end={n.to === '/'}
                className={({ isActive }) =>
                  `relative whitespace-nowrap rounded-full px-3 py-2 text-[15px] font-medium transition ${overHero ? 'text-white/90 hover:text-white' : 'text-ink-600 hover:text-sea'} ${isActive ? (overHero ? '!text-white after:absolute after:inset-x-3.5 after:-bottom-0.5 after:h-0.5 after:bg-sunset' : '!text-sea after:absolute after:inset-x-3.5 after:-bottom-0.5 after:h-0.5 after:bg-sunset') : ''}`
                }
              >
                {t(n.k)}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center sm:gap-1">
            <button type="button" className={iconBtn} onClick={() => setSearchOpen(true)} aria-label={t('search')}>
              <Search size={20} />
            </button>
            <Link to="/wishlist" className={iconBtn} aria-label={`${t('wishlist')} (${wishlist.length})`}>
              <Heart size={20} />
              {wishlist.length > 0 && (
                <span className="num absolute end-1 top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-sunset px-1 text-[10.5px] font-bold text-white">{wishlist.length}</span>
              )}
            </Link>
            <button type="button" onClick={toggle} className={`${iconBtn} text-[14px] font-bold`} aria-label={t('langSwitchLabel')} title={t('langSwitchLabel')}>
              <span className={lang === 'ar' ? 'font-en' : 'font-ar'}>{t('langSwitch')}</span>
            </button>
            <Link to="/plan" className={`ms-2 hidden whitespace-nowrap sm:inline-flex ${overHero ? 'btn bg-white text-sea hover:bg-sand-300' : 'btn-primary'}`}>
              {t('planTrip')}
            </Link>
            <button type="button" className={`${iconBtn} xl:hidden`} onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-label={t('menu')}>
              {open ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-40 overflow-y-auto bg-paper pt-[76px] xl:hidden"
          >
            <nav className="wrap flex flex-col py-6" aria-label="mobile">
              {[...NAV, { to: '/collections', k: 'navCollections' as UIKey }, { to: '/map', k: 'navMap' as UIKey }].map((n, i) => (
                <motion.div key={n.to} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.03 * i }}>
                  <NavLink
                    to={n.to}
                    end={n.to === '/'}
                    className={({ isActive }) => `flex items-center justify-between border-b border-sea/10 py-4 text-[26px] font-bold ${isActive ? 'text-sunset-600' : 'text-sea'}`}
                  >
                    {t(n.k)}
                  </NavLink>
                </motion.div>
              ))}
              <Link to="/plan" className="btn-primary mt-8 w-full">{t('planTrip')}</Link>
              <p className="mt-8 text-sm text-ink-400">{t('tagline')}</p>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
