import { PHOTOS } from '../data/photos';
import type { PhotoRecord } from '../data/types';

const HOST = 'https://upload.wikimedia.org/wikipedia/commons';
// Wikimedia serves thumbnails at standard widths only; 960 / 1280 / 1920 are verified.
const STEPS = [960, 1280, 1920] as const;

export function getPhoto(id: string | undefined): PhotoRecord | undefined {
  return id ? PHOTOS[id] : undefined;
}

export function photoUrl(p: PhotoRecord, width: 960 | 1280 | 1920): string {
  if (p.w <= width) return `${HOST}/${p.path}`;
  return `${HOST}/thumb/${p.path}/${width}px-${p.name}`;
}

export function photoSrcSet(p: PhotoRecord): string {
  const parts: string[] = [];
  for (const s of STEPS) {
    if (p.w > s) parts.push(`${photoUrl(p, s)} ${s}w`);
  }
  if (!parts.length || p.w < 1920) parts.push(`${HOST}/${p.path} ${p.w}w`);
  return parts.join(', ');
}
