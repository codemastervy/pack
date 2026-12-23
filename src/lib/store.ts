import { SECTIONS, TAG_LABEL, WEATHER_LABEL, type Item, type Tag, type Trip, type Weather } from './pack';
import { usePersisted } from './persist';

export const isDay = (x: unknown): x is string => {
  const m = typeof x === 'string' ? /^(\d{4})-(\d{2})-(\d{2})$/.exec(x) : null;
  if (!m) return false;
  const d = new Date(+m[1]!, +m[2]! - 1, +m[3]!);
  return d.getMonth() === +m[2]! - 1 && d.getDate() === +m[3]!;
};
const now = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const count = (x: unknown, or: number, min: number, max: number) => (typeof x === 'number' && Number.isFinite(x) ? Math.min(max, Math.max(min, Math.round(x))) : or);

/** Checks a backup (or what's stored). Gaps are filled in; a trip that can't be read stops it, with a readable error. */
export function validate(x: unknown): Trip[] {
  if (!Array.isArray(x)) throw new Error("That file isn't a Pack backup.");
  return (x as Partial<Trip>[]).map((t): Trip => {
    if (typeof t?.id !== 'string' || !Array.isArray(t.items) || !Array.isArray(t.tags)) throw new Error('A trip in that file is damaged.');
    const removed = Array.isArray(t.removed) ? t.removed.filter((r) => typeof r === 'string') : [];
    return {
      id: t.id,
      name: typeof t.name === 'string' && t.name ? t.name : 'Trip',
      start: isDay(t.start) ? t.start : now(),
      nights: count(t.nights, 3, 0, 60),
      tags: t.tags.filter((g): g is Tag => typeof g === 'string' && Object.hasOwn(TAG_LABEL, g)),
      weather: (Array.isArray(t.weather) ? t.weather : []).filter((w): w is Weather => typeof w === 'string' && Object.hasOwn(WEATHER_LABEL, w)),
      laundry: t.laundry === true,
      created: isDay(t.created) ? t.created : now(),
      items: (t.items as Partial<Item>[])
        .filter((i) => typeof i?.id === 'string' && typeof i.name === 'string')
        .map((i) => ({ id: i.id!, name: i.name!, section: SECTIONS.includes(i.section!) ? i.section! : 'Other', qty: count(i.qty, 1, 1, 99), packed: i.packed === true, ...(i.custom ? { custom: true } : {}), ...(i.counted ? { counted: true } : {}) })),
      ...(removed.length ? { removed } : {}),
    };
  });
}
const empty = (): Trip[] => [];
export const useTrips = () => usePersisted('pack.v1', validate, empty);
