/**
 * Packing lists built from a trip's length, kind and weather. Items come from a catalogue of rules
 * ("1 per day, at most 7", "only if cold", "only if flying"), so a weekend and a fortnight get
 * different counts without anyone editing a list.
 */

export type Tag = 'flying' | 'driving' | 'beach' | 'hiking' | 'city' | 'work' | 'camping' | 'snow' | 'kids' | 'abroad';
export type Weather = 'hot' | 'mild' | 'cold' | 'rain';

export interface Trip {
  id: string;
  name: string;
  start: string;
  nights: number;
  tags: Tag[];
  weather: Weather[];
  /** Washing available: clothes counts cap at this many days' worth. */
  laundry: boolean;
  items: Item[];
  created: string;
}

export interface Item {
  id: string;
  name: string;
  section: string;
  qty: number;
  packed: boolean;
  /** Added by hand rather than from the catalogue. */
  custom?: boolean;
}

export interface Rule {
  name: string;
  section: string;
  /** Quantity: fixed number, or per day/night with optional cap. */
  qty?: number | { perDay?: number; perNight?: number; plus?: number; max?: number };
  /** Needs any of these tags / weathers. */
  tags?: Tag[];
  weather?: Weather[];
  /** Only for trips of at least this many nights. */
  minNights?: number;
  /** Clothes: capped when there's laundry. */
  clothes?: boolean;
}

export const SECTIONS = ['Documents', 'Clothes', 'Toiletries', 'Tech', 'Health', 'Gear', 'Kids', 'Food & drink', 'Other'];

export const TAG_LABEL: Record<Tag, string> = {
  flying: 'Flying',
  driving: 'Road trip',
  beach: 'Beach',
  hiking: 'Hiking',
  city: 'City',
  work: 'Work',
  camping: 'Camping',
  snow: 'Snow',
  kids: 'With kids',
  abroad: 'Overseas',
};
export const WEATHER_LABEL: Record<Weather, string> = { hot: 'Hot', mild: 'Mild', cold: 'Cold', rain: 'Rain' };

export const CATALOGUE: Rule[] = [
  { name: 'Phone', section: 'Tech' },
  { name: 'Phone charger', section: 'Tech' },
  { name: 'Wallet / cards', section: 'Documents' },
  { name: 'Keys', section: 'Documents' },
  { name: 'Passport', section: 'Documents', tags: ['abroad'] },
  { name: 'Travel insurance details', section: 'Documents', tags: ['abroad'] },
  { name: 'Boarding passes', section: 'Documents', tags: ['flying'] },
  { name: 'Driver licence', section: 'Documents', tags: ['driving', 'abroad'] },
  { name: 'Power adapter', section: 'Tech', tags: ['abroad'] },
  { name: 'Headphones', section: 'Tech', tags: ['flying'] },
  { name: 'Power bank', section: 'Tech', tags: ['flying', 'hiking', 'camping', 'abroad'] },
  { name: 'Laptop + charger', section: 'Tech', tags: ['work'] },
  { name: 'Car phone mount + cable', section: 'Tech', tags: ['driving'] },

  { name: 'Underwear', section: 'Clothes', qty: { perNight: 1, plus: 1, max: 8 }, clothes: true },
  { name: 'Socks', section: 'Clothes', qty: { perNight: 1, plus: 1, max: 8 }, clothes: true },
  { name: 'T-shirts / tops', section: 'Clothes', qty: { perDay: 1, max: 7 }, clothes: true },
  { name: 'Trousers / jeans', section: 'Clothes', qty: { perDay: 1 / 3, plus: 1, max: 3 }, clothes: true },
  { name: 'Shorts', section: 'Clothes', qty: { perDay: 1 / 3, plus: 1, max: 3 }, weather: ['hot', 'mild'], clothes: true },
  { name: 'Sleepwear', section: 'Clothes', qty: { perNight: 1 / 4, plus: 1, max: 2 } },
  { name: 'Warm jumper', section: 'Clothes', qty: { perDay: 1 / 5, plus: 1, max: 2 }, weather: ['cold', 'mild'] },
  { name: 'Jacket', section: 'Clothes', weather: ['cold', 'mild'] },
  { name: 'Rain jacket', section: 'Clothes', weather: ['rain'], tags: ['hiking', 'camping'] },
  { name: 'Umbrella', section: 'Other', weather: ['rain'] },
  { name: 'Beanie + gloves', section: 'Clothes', weather: ['cold'], tags: ['snow'] },
  { name: 'Thermals', section: 'Clothes', qty: 2, tags: ['snow', 'hiking', 'camping'], weather: ['cold'] },
  { name: 'Snow jacket + pants', section: 'Clothes', tags: ['snow'] },
  { name: 'Swimwear', section: 'Clothes', tags: ['beach'], weather: ['hot'] },
  { name: 'Sun hat', section: 'Clothes', tags: ['beach', 'hiking'], weather: ['hot'] },
  { name: 'Sunglasses', section: 'Other', weather: ['hot'], tags: ['beach', 'snow'] },
  { name: 'Jandals', section: 'Clothes', tags: ['beach', 'camping'], weather: ['hot'] },
  { name: 'Walking shoes', section: 'Clothes', tags: ['city', 'hiking'] },
  { name: 'Hiking boots', section: 'Clothes', tags: ['hiking'] },
  { name: 'Work outfit', section: 'Clothes', qty: { perDay: 1, max: 5 }, tags: ['work'], clothes: true },
  { name: 'Nice outfit for going out', section: 'Clothes', tags: ['city'], minNights: 2 },

  { name: 'Toothbrush + toothpaste', section: 'Toiletries' },
  { name: 'Deodorant', section: 'Toiletries' },
  { name: 'Shampoo + conditioner', section: 'Toiletries', minNights: 2 },
  { name: 'Razor', section: 'Toiletries', minNights: 2 },
  { name: 'Hairbrush', section: 'Toiletries' },
  { name: 'Sunscreen', section: 'Toiletries', weather: ['hot'], tags: ['beach', 'snow', 'hiking'] },
  { name: 'Insect repellent', section: 'Toiletries', tags: ['camping', 'hiking'], weather: ['hot'] },
  { name: 'Lip balm', section: 'Toiletries', weather: ['cold'], tags: ['snow', 'flying'] },
  { name: 'Clear bag for liquids', section: 'Toiletries', tags: ['flying'] },
  { name: 'Towel', section: 'Toiletries', tags: ['camping', 'beach', 'hiking'] },

  { name: 'Regular medicines', section: 'Health' },
  { name: 'Painkillers', section: 'Health' },
  { name: 'Plasters / first aid kit', section: 'Health', tags: ['hiking', 'camping', 'kids'] },
  { name: 'Hand sanitiser', section: 'Health', tags: ['flying', 'camping', 'kids'] },

  { name: 'Day pack', section: 'Gear', tags: ['hiking', 'city', 'beach'] },
  { name: 'Water bottle', section: 'Gear', tags: ['hiking', 'flying', 'camping', 'driving', 'city'] },
  { name: 'Tent + pegs', section: 'Gear', tags: ['camping'] },
  { name: 'Sleeping bag', section: 'Gear', tags: ['camping'] },
  { name: 'Sleeping mat', section: 'Gear', tags: ['camping'] },
  { name: 'Head torch', section: 'Gear', tags: ['camping', 'hiking'] },
  { name: 'Cooker + gas', section: 'Gear', tags: ['camping'] },
  { name: 'Map / offline maps downloaded', section: 'Gear', tags: ['hiking', 'driving', 'abroad'] },
  { name: 'Beach towel', section: 'Gear', tags: ['beach'] },
  { name: 'Neck pillow', section: 'Gear', tags: ['flying'], minNights: 3 },
  { name: 'Laundry bag', section: 'Gear', minNights: 4 },

  { name: 'Snacks', section: 'Food & drink', tags: ['driving', 'hiking', 'flying', 'kids'] },
  { name: 'Chilly bin', section: 'Food & drink', tags: ['driving', 'camping', 'beach'] },
  { name: 'Camp food', section: 'Food & drink', qty: { perDay: 1 }, tags: ['camping'] },

  { name: 'Kids: clothes (extra set a day)', section: 'Kids', qty: { perDay: 2, max: 10 }, tags: ['kids'], clothes: true },
  { name: 'Kids: favourite toy', section: 'Kids', tags: ['kids'] },
  { name: 'Kids: tablet + headphones', section: 'Kids', tags: ['kids'] },
  { name: 'Kids: wipes', section: 'Kids', tags: ['kids'] },
];

/** Days of activity: a 2-night trip has 3 days. */
export const days = (nights: number) => nights + 1;

export function applies(r: Rule, t: Pick<Trip, 'nights' | 'tags' | 'weather'>): boolean {
  if (r.minNights && t.nights < r.minNights) return false;
  // tags and weather are alternatives: a rain jacket is for rain OR hiking
  const hasCondition = !!(r.tags?.length || r.weather?.length);
  if (!hasCondition) return true;
  return !!(r.tags?.some((x) => t.tags.includes(x)) || r.weather?.some((x) => t.weather.includes(x)));
}

export function quantity(r: Rule, t: Pick<Trip, 'nights' | 'laundry'>): number {
  const q = r.qty;
  if (q === undefined) return 1;
  if (typeof q === 'number') return q;
  let n = (q.perDay ?? 0) * days(t.nights) + (q.perNight ?? 0) * t.nights + (q.plus ?? 0);
  n = Math.ceil(n - 1e-9);
  // With laundry, clothes are enough for 4 days and get washed
  const cap = r.clothes && t.laundry ? Math.min(q.max ?? Infinity, 4 + (q.plus ?? 0)) : q.max;
  if (cap !== undefined) n = Math.min(n, Math.ceil(cap));
  return Math.max(1, n);
}

/**
 * Build the list. `remembered` are items the user added on earlier trips with the same tags; they come
 * back automatically ("you added a hair dryer last time you went to the beach").
 */
export function build(t: Pick<Trip, 'nights' | 'tags' | 'weather' | 'laundry'>, remembered: { name: string; section: string; tags: Tag[] }[] = [], id: () => string = () => crypto.randomUUID()): Item[] {
  const out: Item[] = [];
  for (const r of CATALOGUE) if (applies(r, t)) out.push({ id: id(), name: r.name, section: r.section, qty: quantity(r, t), packed: false });
  for (const m of remembered) {
    if (out.some((i) => i.name.toLowerCase() === m.name.toLowerCase())) continue;
    if (m.tags.length && !m.tags.some((x) => t.tags.includes(x))) continue;
    out.push({ id: id(), name: m.name, section: m.section, qty: 1, packed: false, custom: true });
  }
  return out;
}

/** Re-work a trip's list after its details change: keep packed ticks and custom items; counts follow the new length. */
export function rebuild(trip: Trip, remembered: Parameters<typeof build>[1] = []): Item[] {
  const fresh = build(trip, remembered);
  const old = new Map(trip.items.map((i) => [i.name.toLowerCase(), i]));
  const merged = fresh.map((f) => {
    const o = old.get(f.name.toLowerCase());
    return o ? { ...f, id: o.id, packed: o.packed } : f;
  });
  for (const o of trip.items) if (o.custom && !merged.some((m) => m.name.toLowerCase() === o.name.toLowerCase())) merged.push(o);
  return merged;
}

/** Custom items from past trips, remembered with the trip's tags. */
export function memory(trips: Trip[]): { name: string; section: string; tags: Tag[] }[] {
  const seen = new Map<string, { name: string; section: string; tags: Tag[] }>();
  for (const t of trips) for (const i of t.items) if (i.custom) seen.set(i.name.toLowerCase(), { name: i.name, section: i.section, tags: t.tags });
  return [...seen.values()];
}

export const progress = (t: Trip) => ({ packed: t.items.filter((i) => i.packed).length, total: t.items.length });

/** Plain-text list for sharing / pasting into notes. */
export function toText(t: Trip): string {
  const lines = [`${t.name}: ${t.nights} night${t.nights === 1 ? '' : 's'}`];
  for (const s of SECTIONS) {
    const items = t.items.filter((i) => i.section === s);
    if (!items.length) continue;
    lines.push('', s.toUpperCase());
    for (const i of items) lines.push(`${i.packed ? '[x]' : '[ ]'} ${i.qty > 1 ? `${i.qty} × ` : ''}${i.name}`);
  }
  return lines.join('\n') + '\n';
}
