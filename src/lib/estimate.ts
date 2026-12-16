import type { Destination, L, Range, Tier, TransportOption } from '../data/types';
import { num, roundPrice } from './format';

function arCount(n: number, one: string, two: string, few: string, many: string): string {
  if (n === 1) return one;
  if (n === 2) return two;
  return `${num(n, 'ar')} ${n <= 10 ? few : many}`;
}

export interface City {
  id: string;
  name: L;
  coords: [number, number];
  airport: boolean;
}

export const DEPARTURE_CITIES: City[] = [
  { id: 'cairo', name: { ar: 'القاهرة', en: 'Cairo' }, coords: [30.044, 31.236], airport: true },
  { id: 'giza', name: { ar: 'الجيزة', en: 'Giza' }, coords: [30.013, 31.209], airport: true },
  { id: 'alexandria', name: { ar: 'الإسكندرية', en: 'Alexandria' }, coords: [31.2, 29.92], airport: true },
  { id: 'mansoura', name: { ar: 'المنصورة', en: 'Mansoura' }, coords: [31.04, 31.38], airport: false },
  { id: 'tanta', name: { ar: 'طنطا', en: 'Tanta' }, coords: [30.79, 31.0], airport: false },
  { id: 'ismailia', name: { ar: 'الإسماعيلية', en: 'Ismailia' }, coords: [30.6, 32.27], airport: false },
  { id: 'portsaid', name: { ar: 'بورسعيد', en: 'Port Said' }, coords: [31.26, 32.3], airport: false },
  { id: 'minya', name: { ar: 'المنيا', en: 'Minya' }, coords: [28.11, 30.74], airport: false },
  { id: 'assiut', name: { ar: 'أسيوط', en: 'Assiut' }, coords: [27.18, 31.18], airport: true },
  { id: 'sohag', name: { ar: 'سوهاج', en: 'Sohag' }, coords: [26.56, 31.69], airport: true },
];

const CAIRO: [number, number] = [30.044, 31.236];
const ALEX: [number, number] = [31.2, 29.92];

function km([la1, lo1]: [number, number], [la2, lo2]: [number, number]): number {
  const R = 6371;
  const r = Math.PI / 180;
  const dLa = (la2 - la1) * r;
  const dLo = (lo2 - lo1) * r;
  const a = Math.sin(dLa / 2) ** 2 + Math.cos(la1 * r) * Math.cos(la2 * r) * Math.sin(dLo / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

const mid = ([a, b]: Range) => (a + b) / 2;
const scale = ([a, b]: Range, f: number): Range => [a * f, b * f];
const add = (x: Range, y: Range): Range => [x[0] + y[0], x[1] + y[1]];

/** Ground transport scales with distance; flights stay fixed (plus a connection if the city has no airport). */
export function transportFor(dest: Destination, opt: TransportOption, cityId: string): { price: Range; local: boolean } {
  const city = DEPARTURE_CITIES.find((c) => c.id === cityId) ?? DEPARTURE_CITIES[0];
  const base = dest.transportBase === 'alexandria' ? ALEX : CAIRO;
  const dBase = Math.max(km(base, dest.coords), 30);
  const dCity = km(city.coords, dest.coords);
  if (dCity < 40) return { price: [0, 0], local: true };
  if (opt.mode === 'flight') {
    if (city.airport) return { price: opt.price, local: false };
    const toAirport = Math.max(80, km(city.coords, CAIRO) * 1.3);
    return { price: [opt.price[0] + toAirport, opt.price[1] + toAirport * 1.5], local: false };
  }
  const f = Math.min(2.2, Math.max(0.3, dCity / dBase));
  return { price: [Math.max(60, opt.price[0] * f), Math.max(90, opt.price[1] * f)], local: false };
}

export type Style = 'relax' | 'adventure' | 'romantic' | 'family' | 'friends' | 'budget' | 'luxury';

export const STYLES: Record<Style, { label: L; activity: number; food: number; extra: number }> = {
  relax: { label: { ar: 'استرخاء', en: 'Relaxation' }, activity: 0.6, food: 1, extra: 0.06 },
  adventure: { label: { ar: 'مغامرة', en: 'Adventure' }, activity: 1.5, food: 1, extra: 0.07 },
  romantic: { label: { ar: 'رومانسي', en: 'Romantic' }, activity: 1, food: 1.25, extra: 0.08 },
  family: { label: { ar: 'عائلي', en: 'Family' }, activity: 0.9, food: 1, extra: 0.08 },
  friends: { label: { ar: 'صحاب', en: 'Friends' }, activity: 1.15, food: 1, extra: 0.06 },
  budget: { label: { ar: 'اقتصادي', en: 'Budget travel' }, activity: 0.5, food: 0.85, extra: 0.04 },
  luxury: { label: { ar: 'فاخر', en: 'Luxury' }, activity: 1.8, food: 1.4, extra: 0.1 },
};

export interface PlanInput {
  dest: Destination;
  city: string;
  nights: number;
  adults: number;
  children: number;
  tier: Tier;
  style: Style;
  mode: TransportOption['mode'];
}

export interface Line {
  key: 'transport' | 'stay' | 'food' | 'activities' | 'beach' | 'extra';
  label: L;
  range: Range;
  note: L;
}

export interface Estimate {
  lines: Line[];
  total: Range;
  perPerson: Range;
  travellers: number;
  rooms: number;
  transportLocal: boolean;
}

export function estimate(p: PlanInput): Estimate {
  const { dest, nights, adults, children, tier, style } = p;
  const travellers = adults + children;
  const eaters = adults + children * 0.6;
  const rooms = Math.max(1, Math.ceil(adults / 2) + (children > 2 * Math.ceil(adults / 2) ? 1 : 0));
  const days = nights + 1;
  const S = STYLES[style];

  const opt = dest.transport.find((t) => t.mode === p.mode) ?? dest.transport[0];
  const tr = transportFor(dest, opt, p.city);
  const cars = Math.ceil(travellers / 4);
  const transportRT: Range =
    opt.unit === 'car' ? scale(tr.price, 2 * cars) : scale(tr.price, 2 * (adults + children * 0.9));
  const localT = scale(dest.localTransportPerDay, days * Math.max(1, travellers * 0.6));
  const transport = add(transportRT, localT);

  const stayTier = dest.stay.find((s) => s.tier === tier) ?? dest.stay[0];
  const stay = scale(stayTier.price, rooms * nights);

  const food = scale(dest.foodPerDay[tier], days * eaters * S.food);
  const tierAct = tier === 'premium' ? 1.3 : tier === 'budget' ? 0.8 : 1;
  const activities = scale(dest.activitiesTypical, eaters * S.activity * tierAct);
  const beach: Range = dest.beachAccess ? scale(dest.beachAccess.price, Math.min(nights, 3) * travellers * (tier === 'budget' ? 0.5 : tier === 'mid' ? 0.8 : 1.2) / 2) : [0, 0];

  const sub = [transport, stay, food, activities, beach].reduce(add, [0, 0] as Range);
  const extra = scale(sub, S.extra);

  const lines: Line[] = [
    { key: 'transport', label: { ar: 'المواصلات', en: 'Transportation' }, range: transport, note: tr.local ? { ar: 'تنقلات داخلية فقط', en: 'Local transport only' } : { ar: `${opt.label.ar} ذهاب وعودة + تنقلات داخلية`, en: `${opt.label.en}, return + local rides` } },
    { key: 'stay', label: { ar: 'الإقامة', en: 'Accommodation' }, range: stay, note: { ar: `${arCount(rooms, 'غرفة', 'غرفتين', 'غرف', 'غرفة')} × ${arCount(nights, 'ليلة', 'ليلتين', 'ليالي', 'ليلة')}`, en: `${rooms} room(s) × ${nights} night(s)` } },
    { key: 'food', label: { ar: 'الأكل والمطاعم', en: 'Food & restaurants' }, range: food, note: { ar: arCount(days, 'يوم واحد', 'يومين', 'أيام', 'يوم'), en: `${days} days` } },
    { key: 'activities', label: { ar: 'الأنشطة والرحلات', en: 'Activities & excursions' }, range: activities, note: { ar: `حسب طابع الرحلة: ${S.label.ar}`, en: `Weighted for ${S.label.en.toLowerCase()}` } },
  ];
  if (dest.beachAccess) lines.push({ key: 'beach', label: { ar: 'دخول الشواطئ', en: 'Beach access' }, range: beach, note: { ar: 'تقريباً لنص أيام الرحلة', en: 'Assumes paid access on about half the days' } });
  lines.push({ key: 'extra', label: { ar: 'مصاريف إضافية', en: 'Additional expenses' }, range: extra, note: { ar: 'بقشيش، مية، تذكارات، طوارئ', en: 'Tips, water, souvenirs, buffer' } });

  const r = (x: Range): Range => [roundPrice(x[0]), roundPrice(x[1])];
  const total = r(lines.reduce((a, l) => add(a, l.range), [0, 0] as Range));
  return {
    lines: lines.map((l) => ({ ...l, range: r(l.range) })),
    total,
    perPerson: r(scale(total, 1 / Math.max(1, travellers))),
    travellers,
    rooms,
    transportLocal: tr.local,
  };
}

/** Cheapest realistic per-person trip from Cairo at a tier, for cards. */
export function fromPrice(dest: Destination, tier: Tier = 'budget'): Range {
  const cheapest = [...dest.transport].sort((a, b) => mid(a.price) / (a.unit === 'car' ? 2 : 1) - mid(b.price) / (b.unit === 'car' ? 2 : 1))[0];
  const e = estimate({ dest, city: dest.transportBase === 'alexandria' ? 'alexandria' : 'cairo', nights: dest.nights, adults: 2, children: 0, tier, style: 'relax', mode: cheapest.mode });
  return e.perPerson;
}
