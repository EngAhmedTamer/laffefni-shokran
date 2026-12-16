import { HashRouter, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import Layout from './components/Layout';
import Home from './pages/Home';
import Destinations from './pages/Destinations';
import DestinationDetail from './pages/DestinationDetail';
import Summer from './pages/Summer';
import Activities from './pages/Activities';
import Planner from './pages/Planner';
import Wishlist from './pages/Wishlist';
import MapPage from './pages/MapPage';
import About from './pages/About';
import Credits from './pages/Credits';
import { CollectionDetail, CollectionsIndex } from './pages/Collections';
import { ArticlePage, GuidesIndex } from './pages/Guides';
import { NotFound, Privacy, Terms } from './pages/Legal';
import { I18nProvider } from './lib/i18n';
import { AppProvider } from './lib/app';

export default function App() {
  return (
    <I18nProvider>
      <AppProvider>
        <MotionConfig reducedMotion="user">
          <HashRouter>
            <Routes>
              <Route element={<Layout />}>
                <Route index element={<Home />} />
                <Route path="destinations" element={<Destinations />} />
                <Route path="destinations/:slug" element={<DestinationDetail />} />
                <Route path="summer" element={<Summer />} />
                <Route path="activities" element={<Activities />} />
                <Route path="collections" element={<CollectionsIndex />} />
                <Route path="collections/:slug" element={<CollectionDetail />} />
                <Route path="guides" element={<GuidesIndex />} />
                <Route path="guides/:slug" element={<ArticlePage />} />
                <Route path="plan" element={<Planner />} />
                <Route path="wishlist" element={<Wishlist />} />
                <Route path="map" element={<MapPage />} />
                <Route path="about" element={<About />} />
                <Route path="credits" element={<Credits />} />
                <Route path="privacy" element={<Privacy />} />
                <Route path="terms" element={<Terms />} />
                <Route path="*" element={<NotFound />} />
              </Route>
            </Routes>
          </HashRouter>
        </MotionConfig>
      </AppProvider>
    </I18nProvider>
  );
}
