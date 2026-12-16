import { useEffect } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { CalendarRange } from 'lucide-react';
import Navbar from './Navbar';
import Footer from './Footer';
import Toasts from './Toasts';
import SearchOverlay from './SearchOverlay';
import { useI18n } from '../lib/i18n';

function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const el = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (el) {
        setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80);
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname, hash]);
  return null;
}

function MobilePlanBar() {
  const { pathname } = useLocation();
  const { t, lang } = useI18n();
  const m = pathname.match(/^\/destinations\/([^/]+)$/);
  if (pathname.startsWith('/plan')) return null;
  const to = m ? `/plan?dest=${m[1]}` : '/plan';
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-sea/10 bg-paper/95 px-4 py-3 backdrop-blur md:hidden" style={{ paddingBottom: 'max(12px, env(safe-area-inset-bottom))' }}>
      <Link to={to} className="btn-primary w-full">
        <CalendarRange size={18} />
        {m ? (lang === 'ar' ? 'خطط رحلتك للمكان ده' : 'Plan a trip here') : t('planTrip')}
      </Link>
    </div>
  );
}

export default function Layout() {
  return (
    <>
      <ScrollManager />
      <Navbar />
      <main className="min-h-[60vh]">
        <Outlet />
      </main>
      <Footer />
      <div className="h-20 md:hidden" />
      <MobilePlanBar />
      <SearchOverlay />
      <Toasts />
    </>
  );
}
