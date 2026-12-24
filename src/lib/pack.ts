/**
 * Packing lists built from a trip's length, kind and weather. Items come from a catalogue of rules
 * ("1 per day, at most 7", "only if cold", "only if flying"), so a weekend and a fortnight get
 * different counts without anyone editing a list.
 */

export type Tag = 'flying' | 'driving' | 'beach' | 'hiking' | 'city' | 'work' | 'camping' | 'snow' | 'kids' | 'abroad' | 'formal' | 'camera' | 'pets';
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
  /** Names taken off this list by hand (lower case), so reworking it doesn't bring them back. */
  removed?: string[];
}

export interface Item {
  id: string;
  name: string;
  section: string;
  qty: number;
  packed: boolean;
  /** Added by hand rather than from the catalogue. */
  custom?: boolean;
  /** The count was changed by hand, so it stays when the trip changes. */
  counted?: boolean;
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
  /** Worth knowing, shown under the item on the trips it matters for. */
  tip?: { text: string; tags: Tag[] };
}

export const SECTIONS = ['Before you go', 'Documents', 'Clothes', 'Toiletries', 'Tech', 'Health', 'Gear', 'Kids', 'Pet', 'Food & drink', 'Other'];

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
  formal: 'Wedding or event',
  camera: 'Filming & drone',
  pets: 'With a pet',
};
export const WEATHER_LABEL: Record<Weather, string> = { hot: 'Hot', mild: 'Mild', cold: 'Cold', rain: 'Rain' };

export const CATALOGUE: Rule[] = [
  { name: 'Check in online', section: 'Before you go', tags: ['flying'] },
  { name: 'Check passport expiry and entry rules', section: 'Before you go', tags: ['abroad'] },
  { name: 'Tell your bank and turn on roaming', section: 'Before you go', tags: ['abroad'] },
  { name: 'Tell someone your plans and return time', section: 'Before you go', tags: ['hiking', 'camping', 'snow'] },
  { name: 'Check tyres, fuel and road conditions', section: 'Before you go', tags: ['driving', 'snow'] },
  { name: 'Charge batteries, clear memory cards', section: 'Before you go', tags: ['camera'] },
  { name: 'Check drone rules and airspace', section: 'Before you go', tags: ['camera'] },
  { name: 'Rubbish out, fridge checked', section: 'Before you go', minNights: 2 },
  { name: 'Heating off, windows and doors locked', section: 'Before you go', minNights: 1 },
  { name: 'Someone to water plants and get the mail', section: 'Before you go', minNights: 5 },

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
  { name: 'Power bank', section: 'Tech', tags: ['flying', 'hiking', 'camping', 'abroad'], tip: { text: 'Carry-on only: not allowed in checked bags', tags: ['flying'] } },
  { name: 'Laptop + charger', section: 'Tech', tags: ['work'] },
  { name: 'Car phone mount + cable', section: 'Tech', tags: ['driving'] },
  { name: 'Camera + lenses', section: 'Tech', tags: ['camera'] },
  { name: 'Drone + controller', section: 'Tech', tags: ['camera'] },
  { name: 'Spare camera and drone batteries', section: 'Tech', tags: ['camera'], tip: { text: 'Carry-on only, with the contacts covered', tags: ['flying'] } },
  { name: 'Battery chargers', section: 'Tech', tags: ['camera'] },
  { name: 'Memory cards', section: 'Tech', qty: { perDay: 1 / 2, plus: 1, max: 6 }, tags: ['camera'] },
  { name: 'Tripod', section: 'Gear', tags: ['camera'] },
  { name: 'ND filters + lens cloth', section: 'Gear', tags: ['camera'] },

  { name: 'Underwear', section: 'Clothes', qty: { perNight: 1, plus: 1, max: 8 }, clothes: true },
  { name: 'Socks', section: 'Clothes', qty: { perNight: 1, plus: 1, max: 8 }, clothes: true },
  { name: 'T-shirts / tops', section: 'Clothes', qty: { perDay: 1, max: 7 }, clothes: true },
  { name: 'Trousers / jeans', section: 'Clothes', qty: { perDay: 1 / 3, plus: 1, max: 3 }, clothes: true },
  { name: 'Shorts', section: 'Clothes', qty: { perDay: 1 / 3, plus: 1, max: 3 }, weather: ['hot', 'mild'], clothes: true },
  { name: 'Sleepwear', section: 'Clothes', qty: { perNight: 1 / 4, plus: 1, max: 2 }, minNights: 1 },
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
  { name: 'Formal outfit', section: 'Clothes', tags: ['formal'] },
  { name: 'Dress shoes', section: 'Clothes', tags: ['formal'] },
  { name: 'Gift + card', section: 'Other', tags: ['formal'] },

  { name: 'Toothbrush + toothpaste', section: 'Toiletries', minNights: 1 },
  { name: 'Deodorant', section: 'Toiletries', minNights: 1 },
  { name: 'Shampoo + conditioner', section: 'Toiletries', minNights: 2 },
  { name: 'Razor', section: 'Toiletries', minNights: 2 },
  { name: 'Hairbrush', section: 'Toiletries', minNights: 1 },
  { name: 'Sunscreen', section: 'Toiletries', weather: ['hot'], tags: ['beach', 'snow', 'hiking'] },
  { name: 'Insect repellent', section: 'Toiletries', tags: ['camping', 'hiking'], weather: ['hot'] },
  { name: 'Lip balm', section: 'Toiletries', weather: ['cold'], tags: ['snow', 'flying'] },
  { name: 'Clear bag for liquids', section: 'Toiletries', tags: ['flying'], tip: { text: 'Overseas flights: 100 ml or less each, in one 1-litre bag', tags: ['abroad'] } },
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

  { name: 'Pet: food + bowls', section: 'Pet', tags: ['pets'] },
  { name: 'Pet: lead + ID tag', section: 'Pet', tags: ['pets'] },
  { name: 'Pet: bed', section: 'Pet', tags: ['pets'] },
  { name: 'Pet: poo bags', section: 'Pet', tags: ['pets'] },

  { name: 'Kids: clothes (extra set a day)', section: 'Kids', qty: { perDay: 2, max: 10 }, tags: ['kids'], clothes: true },
  { name: 'Kids: favourite toy', section: 'Kids', tags: ['kids'] },
  { name: 'Kids: tablet + headphones', section: 'Kids', tags: ['kids'] },
  { name: 'Kids: wipes', section: 'Kids', tags: ['kids'] },
];

export const tipFor = (name: string, tags: Tag[]) => CATALOGUE.find((r) => r.name === name)?.tip?.tags.some((x) => tags.includes(x)) ? CATALOGUE.find((r) => r.name === name)!.tip!.text : null;

/** Days of activity: a 2-night trip has 3 days. */
export const days = (nights: number) => nights + 1;

export function applies(r: Rule, t: Pick<Trip, 'nights' | 'tags' | 'weather'>): boolean {
  if (r.minNights && t.nights < r.minNights) return false;
  if (t.nights === 0 && r.clothes && r.section === 'Clothes') return false; // a day trip needs no changes of clothes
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

/** Re-work a trip's list after its details change. Counts follow the new length; ticks, your own items, counts you set and things you took off all stay as you left them. */
export function rebuild(trip: Trip, remembered: Parameters<typeof build>[1] = []): Item[] {
  const old = new Map(trip.items.map((i) => [i.name.toLowerCase(), i]));
  const merged = build(trip, remembered)
    .filter((f) => !trip.removed?.includes(f.name.toLowerCase()))
    .map((f) => {
      const o = old.get(f.name.toLowerCase());
      return o ? { ...f, id: o.id, packed: o.packed, section: o.section, ...(o.counted ? { qty: o.qty, counted: true } : {}) } : f;
    });
  for (const o of trip.items) if (o.custom && !merged.some((m) => m.name.toLowerCase() === o.name.toLowerCase())) merged.push(o);
  return merged;
}

/** Take something off a list, remembering that it was on purpose. */
export function removeItem(t: Trip, id: string): Trip {
  const name = t.items.find((i) => i.id === id)?.name.toLowerCase();
  if (name === undefined) return t;
  return { ...t, items: t.items.filter((i) => i.id !== id), removed: [...new Set([...(t.removed ?? []), name])] };
}

/** "snorkel x2, 3 books" -> two items with their counts. Adding something back clears it from the taken-off list. */
export function addItems(t: Trip, text: string, section: string, id: () => string = () => crypto.randomUUID()): Trip {
  let items = t.items;
  let removed = t.removed ?? [];
  for (const part of text.split(/[,\n]/)) {
    const m = /^\s*(?:(\d{1,2})\s*[x×]?\s+)?(.*?)(?:\s+[x×]\s*(\d{1,2}))?\s*$/i.exec(part)!;
    const name = m[2]!.trim();
    if (!name) continue;
    const qty = Math.max(1, Number(m[1] ?? m[3] ?? 1));
    const had = items.find((i) => i.name.toLowerCase() === name.toLowerCase());
    items = had ? items.map((i) => (i === had ? { ...i, qty, counted: true } : i)) : [...items, { id: id(), name, section, qty, packed: false, custom: true, ...(qty > 1 ? { counted: true } : {}) }];
    removed = removed.filter((x) => x !== name.toLowerCase());
  }
  return { ...t, items, removed };
}

/**
 * Your own items from past trips, with the kinds of trip they went on. The latest trip has the last word:
 * something you took off last time isn't suggested again.
 */
export function memory(trips: Trip[]): { name: string; section: string; tags: Tag[] }[] {
  const seen = new Map<string, { name: string; section: string; tags: Tag[]; always: boolean }>();
  for (const t of [...trips].sort((a, b) => a.start.localeCompare(b.start))) {
    for (const i of t.items) {
      if (!i.custom) continue;
      const k = i.name.toLowerCase();
      const was = seen.get(k);
      seen.set(k, { name: i.name, section: i.section, tags: [...new Set([...(was?.tags ?? []), ...t.tags])], always: !t.tags.length || !!was?.always });
    }
    for (const k of t.removed ?? []) seen.delete(k);
  }
  return [...seen.values()].map(({ always, ...m }) => (always ? { ...m, tags: [] } : m));
}

/** A calendar alert the evening before leaving. */
export function toIcs(t: Trip): string {
  const d = new Date(+t.start.slice(0, 4), +t.start.slice(5, 7) - 1, +t.start.slice(8, 10) - 1);
  const day = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
  const title = `Pack for ${t.name}`.replace(/\\/g, '\\\\').replace(/[;,]/g, (c) => `\\${c}`).replace(/\s+/g, ' ').slice(0, 60);
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Pack//EN', 'BEGIN:VEVENT', `UID:${t.id}@pack`, `DTSTAMP:${stamp}`, `DTSTART:${day}T180000`, 'DURATION:PT1H', `SUMMARY:${title}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Time to pack', 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n');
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
