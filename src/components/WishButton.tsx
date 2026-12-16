import { Heart } from 'lucide-react';
import { useApp } from '../lib/app';
import { useI18n } from '../lib/i18n';
import { DEST_BY_SLUG } from '../data/destinations';

export default function WishButton({ slug, variant = 'float', className = '' }: { slug: string; variant?: 'float' | 'inline'; className?: string }) {
  const { isWished, toggleWish, notify } = useApp();
  const { t, tr } = useI18n();
  const on = isWished(slug);
  const name = tr(DEST_BY_SLUG[slug]?.name);

  const click = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const added = toggleWish(slug);
    notify(`${name} — ${added ? t('addedWish') : t('removedWish')}`, added ? 'ok' : 'info');
  };

  if (variant === 'inline') {
    return (
      <button type="button" onClick={click} aria-pressed={on} className={`btn-ghost ${on ? '!border-sunset !bg-sunset !text-white' : ''} ${className}`}>
        <Heart size={18} fill={on ? 'currentColor' : 'none'} />
        {on ? t('removeWish') : t('addWish')}
      </button>
    );
  }
  return (
    <button
      type="button"
      onClick={click}
      aria-pressed={on}
      aria-label={`${on ? t('removeWish') : t('addWish')}: ${name}`}
      className={`grid h-11 w-11 place-items-center rounded-full bg-paper/90 text-sea shadow-sm backdrop-blur transition hover:scale-105 hover:bg-white ${on ? '!bg-sunset !text-white' : ''} ${className}`}
    >
      <Heart size={19} fill={on ? 'currentColor' : 'none'} />
    </button>
  );
}
