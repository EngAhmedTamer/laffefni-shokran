import type { Lang, Range } from '../data/types';

const AR_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

export function num(n: number, lang: Lang): string {
  const s = Math.round(n).toLocaleString('en-US');
  return lang === 'ar' ? s.replace(/\d/g, (d) => AR_DIGITS[+d]).replace(/,/g, '٬') : s;
}

export function egp(n: number, lang: Lang): string {
  return lang === 'ar' ? `${num(n, lang)} ج.م` : `EGP ${num(n, lang)}`;
}

export function egpRange([a, b]: Range, lang: Lang): string {
  if (a === b) return egp(a, lang);
  return lang === 'ar' ? `${num(a, lang)}–${num(b, lang)} ج.م` : `EGP ${num(a, lang)}–${num(b, lang)}`;
}

/** round to a "human" price step */
export function roundPrice(n: number): number {
  if (n < 1000) return Math.round(n / 10) * 10;
  if (n < 10000) return Math.round(n / 50) * 50;
  return Math.round(n / 100) * 100;
}

export function fmtDate(iso: string, lang: Lang): string {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
}

export function monthName(m: number, lang: Lang, short = false): string {
  return new Date(2026, m - 1, 1).toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-GB', { month: short ? 'short' : 'long' });
}

export function todayISO(): string {
  const d = new Date();
  const p = (x: number) => String(x).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function addDaysISO(iso: string, days: number): string {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, m - 1, d + days);
  const p = (x: number) => String(x).padStart(2, '0');
  return `${dt.getFullYear()}-${p(dt.getMonth() + 1)}-${p(dt.getDate())}`;
}

export function daysBetween(a: string, b: string): number {
  const [y1, m1, d1] = a.split('-').map(Number);
  const [y2, m2, d2] = b.split('-').map(Number);
  return Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86400000);
}
