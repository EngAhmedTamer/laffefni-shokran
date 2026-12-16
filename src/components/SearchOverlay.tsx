import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { BookOpen, Compass, MapPin, Search, Sparkles, X } from 'lucide-react';
import { useApp } from '../lib/app';
import { useI18n } from '../lib/i18n';
import { DESTINATIONS } from '../data/destinations';
import { ACTIVITIES } from '../data/activities';
import { ARTICLES } from '../data/articles';
import { COLLECTIONS } from '../data/collections';
import Photo from './Photo';

interface Hit {
  kind: 'dest' | 'act' | 'article' | 'coll' | 'place';
  title: string;
  sub: string;
  to: string;
  photo?: string;
  score: number;
}

const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/[أإآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/[ً-ْ]/g, '')
    .trim();

export function useSearch(q: string): Hit[] {
  const { lang } = useI18n();
  return useMemo(() => {
    const n = norm(q);
    if (n.length < 2) return [];
    const m = (...xs: string[]) => xs.some((x) => norm(x).includes(n));
    const hits: Hit[] = [];
    for (const d of DESTINATIONS) {
      if (m(d.name.ar, d.name.en)) hits.push({ kind: 'dest', title: d.name[lang], sub: d.tagline[lang], to: `/destinations/${d.slug}`, photo: d.card, score: 3 });
      else if (m(d.tagline.ar, d.tagline.en)) hits.push({ kind: 'dest', title: d.name[lang], sub: d.tagline[lang], to: `/destinations/${d.slug}`, photo: d.card, score: 2 });
      for (const p of [...d.attractions, ...(d.beaches ?? [])]) {
        if (m(p.name.ar, p.name.en)) hits.push({ kind: 'place', title: p.name[lang], sub: d.name[lang], to: `/destinations/${d.slug}`, photo: p.photo ?? d.card, score: 2.5 });
      }
    }
    for (const a of ACTIVITIES) if (m(a.name.ar, a.name.en, a.locationLabel.ar, a.locationLabel.en)) hits.push({ kind: 'act', title: a.name[lang], sub: a.locationLabel[lang], to: `/activities#${a.slug}`, photo: a.photo, score: 2 });
    for (const a of ARTICLES) if (m(a.title.ar, a.title.en, a.dek.ar, a.dek.en)) hits.push({ kind: 'article', title: a.title[lang], sub: a.category[lang], to: `/guides/${a.slug}`, photo: a.cover, score: 1.5 });
    for (const c of COLLECTIONS) if (m(c.title.ar, c.title.en)) hits.push({ kind: 'coll', title: c.title[lang], sub: c.dek[lang], to: `/collections/${c.slug}`, photo: c.cover, score: 1.4 });
    return hits.sort((a, b) => b.score - a.score).slice(0, 12);
  }, [q, lang]);
}

const ICON = { dest: MapPin, place: MapPin, act: Compass, article: BookOpen, coll: Sparkles };

export default function SearchOverlay() {
  const { searchOpen, setSearchOpen } = useApp();
  const { lang, t } = useI18n();
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const nav = useNavigate();
  const hits = useSearch(q);

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && tag !== 'INPUT' && tag !== 'TEXTAREA')) {
        e.preventDefault();
        setSearchOpen(true);
      }
      if (e.key === 'Escape') setSearchOpen(false);
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [setSearchOpen]);

  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => input.current?.focus(), 50);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
      setQ('');
    }
  }, [searchOpen]);
  useEffect(() => setSel(0), [q]);

  const go = (to: string) => {
    setSearchOpen(false);
    nav(to);
  };

  const suggestions = lang === 'ar' ? ['دهب', 'البلو هول', 'سنوركل', 'الأقصر', 'سيوة', 'شهر العسل'] : ['Dahab', 'Blue Hole', 'Snorkeling', 'Luxor', 'Siwa', 'Honeymoon'];

  return (
    <AnimatePresence>
      {searchOpen && (
        <motion.div className="fixed inset-0 z-[60] bg-sea-900/60 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSearchOpen(false)}>
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={t('search')}
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -20, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="mx-auto mt-4 w-[calc(100%-2rem)] max-w-2xl overflow-hidden rounded-3xl bg-paper shadow-2xl md:mt-20"
          >
            <div className="flex items-center gap-3 border-b border-sea/10 px-5">
              <Search size={20} className="text-sea/50" />
              <input
                ref={input}
                value={q}
                onChange={(e) => setQ(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowDown') { e.preventDefault(); setSel((s) => Math.min(s + 1, hits.length - 1)); }
                  if (e.key === 'ArrowUp') { e.preventDefault(); setSel((s) => Math.max(s - 1, 0)); }
                  if (e.key === 'Enter' && hits[sel]) go(hits[sel].to);
                }}
                placeholder={lang === 'ar' ? 'دوّر على مكان، شاطئ، نشاط أو مقال…' : 'Search a place, beach, activity or article…'}
                className="h-16 flex-1 bg-transparent text-[17px] outline-none placeholder:text-ink-400"
              />
              <button type="button" onClick={() => setSearchOpen(false)} className="grid h-10 w-10 place-items-center rounded-full text-sea hover:bg-sea/5" aria-label={t('close')}>
                <X size={20} />
              </button>
            </div>
            <div className="max-h-[65vh] overflow-y-auto p-3">
              {q.trim().length < 2 ? (
                <div className="p-3">
                  <p className="mb-3 text-[13px] font-semibold text-ink-400">{lang === 'ar' ? 'جرّب' : 'Try'}</p>
                  <div className="flex flex-wrap gap-2">
                    {suggestions.map((s) => (
                      <button key={s} type="button" className="chip" onClick={() => setQ(s)}>{s}</button>
                    ))}
                  </div>
                </div>
              ) : hits.length === 0 ? (
                <p className="p-6 text-center text-ink-600">{t('noResults')}</p>
              ) : (
                <ul>
                  {hits.map((h, i) => {
                    const I = ICON[h.kind];
                    return (
                      <li key={h.kind + h.to + h.title}>
                        <button type="button" onMouseEnter={() => setSel(i)} onClick={() => go(h.to)} className={`flex w-full items-center gap-4 rounded-2xl p-2 text-start transition ${i === sel ? 'bg-white shadow-sm' : ''}`}>
                          <Photo id={h.photo} className="h-14 w-16 flex-none rounded-xl" sizes="80px" />
                          <span className="min-w-0 flex-1">
                            <span className="flex items-center gap-1.5 font-semibold text-sea"><I size={14} className="text-sunset" />{h.title}</span>
                            <span className="line-clamp-1 text-[13px] text-ink-600">{h.sub}</span>
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
