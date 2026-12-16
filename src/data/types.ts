export type Lang = 'ar' | 'en';
export type L = { ar: string; en: string };
export type Range = [number, number];
export type Tier = 'budget' | 'mid' | 'premium';

export interface PhotoRecord {
  id: string;
  path: string;
  name: string;
  w: number;
  place: L;
  by: string;
  license: string;
  page: string;
}

export type Region = 'sinai' | 'redsea' | 'med' | 'nile' | 'desert' | 'cairo';
export type DestType = 'beach' | 'diving' | 'history' | 'desert' | 'nature' | 'city' | 'family' | 'nightlife';

export interface Place {
  name: L;
  desc: L;
  photo?: string;
  fee?: L; // entry fee note
}

export interface ItineraryDay {
  title: L;
  items: L[];
}

export interface TransportOption {
  mode: 'bus' | 'flight' | 'car' | 'train' | 'microbus' | 'boat';
  label: L;
  duration: L;
  price: Range; // EGP per person one-way (car: per car fuel+tolls one-way)
  unit: 'person' | 'car';
}

export interface StayTier {
  tier: Tier;
  price: Range; // EGP per room per night
  desc: L;
}

export interface Destination {
  slug: string;
  name: L;
  tagline: L;
  intro: L;
  region: Region;
  types: DestType[];
  coords: [number, number];
  hero: string;
  card: string;
  gallery: string[];
  bestTime: L;
  bestMonths: number[]; // 1..12
  duration: L;
  nights: number; // suggested
  budgetLevel: 1 | 2 | 3;
  stay: StayTier[];
  foodPerDay: Record<Tier, Range>; // per person per day
  localTransportPerDay: Range; // per person per day
  activitiesTypical: Range; // per person per trip
  beachAccess?: L & { price: Range };
  transport: TransportOption[];
  beaches?: Place[];
  attractions: Place[];
  activities: string[]; // activity slugs
  food: Place[];
  seasonNote: L;
  itinerary: ItineraryDay[];
  tips: L[];
  similar: string[];
  hasAirport: boolean;
  transportBase?: 'cairo' | 'alexandria';
}

export interface Activity {
  slug: string;
  name: L;
  category: 'sea' | 'desert' | 'culture' | 'mountain' | 'river';
  photo: string;
  locations: string[]; // destination slugs
  locationLabel: L;
  desc: L;
  price: Range; // per person
  priceUnit: L;
  duration: L;
  difficulty?: 'easy' | 'moderate' | 'challenging';
  included: L[];
  notes: L[];
}

export interface Collection {
  slug: string;
  title: L;
  dek: L;
  cover: string;
  items: { dest: string; note: L }[];
}

export interface Article {
  slug: string;
  title: L;
  dek: L;
  cover: string;
  category: L;
  readMin: number;
  date: string; // ISO date
  related: string[]; // destination slugs
  body: { h?: L; p?: L; list?: L[]; table?: { head: L[]; rows: L[][] } }[];
}
