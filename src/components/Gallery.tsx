import { useState } from 'react';
import { Expand } from 'lucide-react';
import Photo from './Photo';
import Lightbox from './Lightbox';
import { useI18n } from '../lib/i18n';
import { num } from '../lib/format';

/** Editorial mosaic: first image large, the rest in a rhythm; all open the lightbox. */
export default function Gallery({ ids }: { ids: string[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const { lang } = useI18n();
  const shown = ids.slice(0, 7);
  const spans = ['md:col-span-4 md:row-span-2', 'md:col-span-2', 'md:col-span-2', 'md:col-span-2', 'md:col-span-2', 'md:col-span-4', 'md:col-span-4'];
  return (
    <>
      <div className="grid auto-rows-[160px] grid-cols-2 gap-3 md:auto-rows-[200px] md:grid-cols-8">
        {shown.map((id, i) => (
          <button
            key={id}
            type="button"
            onClick={() => setOpen(i)}
            className={`group relative overflow-hidden rounded-2xl ${i === 0 ? 'col-span-2 row-span-2' : ''} ${spans[i] ?? ''}`}
          >
            <Photo id={id} className="h-full w-full" imgClassName="group-hover:scale-105" sizes="(min-width:768px) 40vw, 90vw" />
            <span className="absolute end-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-black/30 text-white opacity-0 backdrop-blur transition group-hover:opacity-100">
              <Expand size={16} />
            </span>
            {i === shown.length - 1 && ids.length > shown.length && (
              <span className="num absolute inset-0 grid place-items-center bg-sea-900/55 text-xl font-bold text-white">+{num(ids.length - shown.length, lang)}</span>
            )}
          </button>
        ))}
      </div>
      {open !== null && <Lightbox ids={ids} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />}
    </>
  );
}
