import { useState } from 'react';
import { ImageOff } from 'lucide-react';
import { getPhoto, photoSrcSet, photoUrl } from '../lib/photo';
import { useI18n } from '../lib/i18n';

interface Props {
  id: string | undefined;
  className?: string;
  imgClassName?: string;
  sizes?: string;
  priority?: boolean;
  credit?: boolean | 'corner';
  position?: string;
  alt?: string;
}

/**
 * Real location photograph from Wikimedia Commons with responsive srcset.
 * If the image cannot load (offline, blocked host) a neutral, clearly
 * labelled placeholder is shown — never a photo of a different place.
 */
export default function Photo({ id, className = '', imgClassName = '', sizes = '100vw', priority, credit, position, alt }: Props) {
  const { lang, tr } = useI18n();
  const p = getPhoto(id);
  const [state, setState] = useState<'loading' | 'ok' | 'error'>(p ? 'loading' : 'error');
  const place = p ? tr(p.place) : '';
  const small = /^\d+px$/.test(sizes) && parseInt(sizes, 10) < 200;

  return (
    <div className={`relative overflow-hidden bg-sea-100 ${className}`}>
      {state !== 'error' && p && (
        <img
          src={photoUrl(p, 1280)}
          srcSet={photoSrcSet(p)}
          sizes={sizes}
          alt={alt ?? place}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          // @ts-expect-error fetchpriority is valid HTML
          fetchpriority={priority ? 'high' : 'auto'}
          referrerPolicy="no-referrer"
          onLoad={() => setState('ok')}
          onError={() => setState('error')}
          style={position ? { objectPosition: position } : undefined}
          className={`h-full w-full object-cover transition-[opacity,transform] duration-700 ${state === 'ok' ? 'opacity-100' : 'opacity-0'} ${imgClassName}`}
        />
      )}
      {state !== 'ok' && (
        <div
          aria-hidden={state === 'loading'}
          className={`absolute inset-0 flex flex-col justify-end bg-gradient-to-br from-sea-100 via-sand-300 to-sand p-4 ${state === 'loading' ? 'animate-pulse' : ''}`}
        >
          <svg className="absolute inset-0 h-full w-full opacity-[0.18]" preserveAspectRatio="none" viewBox="0 0 400 300" aria-hidden>
            <path d="M0 210 C80 180 140 230 210 200 S330 170 400 195 V300 H0Z" fill="#123B50" />
            <path d="M0 240 C90 220 160 260 240 236 S350 220 400 232 V300 H0Z" fill="#123B50" opacity=".6" />
            <circle cx="300" cy="80" r="34" fill="#E88A55" />
          </svg>
          {state === 'error' && !small && (
            <div className="relative flex items-center gap-2 text-[12px] font-semibold text-sea/80">
              <ImageOff size={14} />
              <span>{place || (lang === 'ar' ? 'صورة غير متاحة' : 'Photo unavailable')}</span>
            </div>
          )}
        </div>
      )}
      {credit && p && state === 'ok' && (
        <a
          href={p.page}
          target="_blank"
          rel="noreferrer"
          className={`absolute bottom-2 z-[2] max-w-[80%] truncate rounded-full bg-black/35 px-2.5 py-1 text-[11px] text-white/90 backdrop-blur-sm transition hover:bg-black/60 ${credit === 'corner' ? 'end-2' : 'start-2'}`}
          onClick={(e) => e.stopPropagation()}
        >
          {place} · {p.by} · {p.license}
        </a>
      )}
    </div>
  );
}
