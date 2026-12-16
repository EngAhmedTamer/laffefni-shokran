import { useCallback, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { getPhoto, photoUrl } from '../lib/photo';
import { useI18n } from '../lib/i18n';
import { num } from '../lib/format';

export default function Lightbox({ ids, index, onClose, onIndex }: { ids: string[]; index: number; onClose: () => void; onIndex: (i: number) => void }) {
  const { tr, lang, dir, t } = useI18n();
  const strip = useRef<HTMLDivElement>(null);
  const p = getPhoto(ids[index]);

  const go = useCallback((d: number) => onIndex((index + d + ids.length) % ids.length), [index, ids.length, onIndex]);

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') go(dir === 'rtl' ? -1 : 1);
      if (e.key === 'ArrowLeft') go(dir === 'rtl' ? 1 : -1);
    };
    window.addEventListener('keydown', k);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', k);
      document.body.style.overflow = '';
    };
  }, [go, onClose, dir]);

  useEffect(() => {
    strip.current?.children[index]?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
  }, [index]);

  // simple swipe
  const touch = useRef<number | null>(null);

  return createPortal(
    <div className="fixed inset-0 z-[80] flex flex-col bg-[#0a1a22]/95 text-white" role="dialog" aria-modal="true" aria-label={t('photo')}>
      <div className="flex items-center justify-between px-4 py-3 md:px-6">
        <p className="num text-sm text-white/70">{num(index + 1, lang)} / {num(ids.length, lang)}</p>
        <button type="button" onClick={onClose} className="grid h-11 w-11 place-items-center rounded-full hover:bg-white/10" aria-label={t('close')}>
          <X size={22} />
        </button>
      </div>
      <div
        className="relative flex min-h-0 flex-1 items-center justify-center px-2 md:px-20"
        onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touch.current === null) return;
          const dx = e.changedTouches[0].clientX - touch.current;
          if (Math.abs(dx) > 50) go((dx < 0 ? 1 : -1) * (dir === 'rtl' ? -1 : 1));
          touch.current = null;
        }}
      >
        {p && (
          <img key={p.id} src={photoUrl(p, 1920)} alt={tr(p.place)} referrerPolicy="no-referrer" className="max-h-full max-w-full rounded-lg object-contain" />
        )}
        <button type="button" onClick={() => go(-1)} className="absolute start-2 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/10 hover:bg-white/20 md:start-6" aria-label="previous">
          {dir === 'rtl' ? <ChevronRight /> : <ChevronLeft />}
        </button>
        <button type="button" onClick={() => go(1)} className="absolute end-2 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/10 hover:bg-white/20 md:end-6" aria-label="next">
          {dir === 'rtl' ? <ChevronLeft /> : <ChevronRight />}
        </button>
      </div>
      {p && (
        <div className="px-4 pt-3 text-center md:px-6">
          <p className="font-semibold">{tr(p.place)}</p>
          <a href={p.page} target="_blank" rel="noreferrer" className="text-[12.5px] text-white/60 underline-offset-2 hover:underline">
            {t('photo')}: {p.by} · {p.license} · Wikimedia Commons
          </a>
        </div>
      )}
      <div ref={strip} className="no-scrollbar flex gap-2 overflow-x-auto px-4 py-4 md:justify-center">
        {ids.map((id, i) => {
          const q = getPhoto(id);
          return (
            <button key={id} type="button" onClick={() => onIndex(i)} className={`h-14 w-20 flex-none overflow-hidden rounded-md border-2 transition ${i === index ? 'border-sunset' : 'border-transparent opacity-50 hover:opacity-90'}`} aria-label={q ? tr(q.place) : ''}>
              {q && <img src={photoUrl(q, 960)} alt="" loading="lazy" referrerPolicy="no-referrer" className="h-full w-full object-cover" />}
            </button>
          );
        })}
      </div>
    </div>,
    document.body,
  );
}
