import { describe, expect, it } from 'vitest';
import { addItems, build, CATALOGUE, memory, quantity, rebuild, removeItem, SECTIONS, tipFor, toIcs, toText, type Trip } from '../src/lib/pack';
import { validate } from '../src/lib/store';

const rule = (name: string) => CATALOGUE.find((r) => r.name === name)!;
let n = 0;
const id = () => `i${n++}`;
const names = (t: Parameters<typeof build>[0], m?: Parameters<typeof build>[1]) => build(t, m, id).map((i) => i.name);
const trip = (p: Partial<Trip> = {}): Trip => ({ id: 't', name: 'Trip', start: '2026-12-20', nights: 3, tags: [], weather: [], laundry: false, items: [], created: '2026-12-04', ...p });

describe('quantities', () => {
  it('scale with the trip and stop at a sensible cap', () => {
    expect(quantity(rule('Underwear'), { nights: 2, laundry: false })).toBe(3);
    expect(quantity(rule('Underwear'), { nights: 14, laundry: false })).toBe(8);
    expect(quantity(rule('T-shirts / tops'), { nights: 2, laundry: false })).toBe(3);
    expect(quantity(rule('Trousers / jeans'), { nights: 1, laundry: false })).toBe(2);
    expect(quantity(rule('Phone'), { nights: 10, laundry: false })).toBe(1);
  });
  it('with laundry, clothes cover about four days', () => {
    expect(quantity(rule('Underwear'), { nights: 14, laundry: true })).toBe(5);
    expect(quantity(rule('T-shirts / tops'), { nights: 14, laundry: true })).toBe(4);
    expect(quantity(rule('Sleepwear'), { nights: 14, laundry: true })).toBe(2); // not clothes-capped, already small
  });
});

describe('building a list', () => {
  it('a weekend away in the city', () => {
    const l = names({ nights: 2, tags: ['city'], weather: ['mild'], laundry: false });
    expect(l).toContain('Walking shoes');
    expect(l).toContain('Jacket');
    expect(l).not.toContain('Passport');
    expect(l).not.toContain('Tent + pegs');
    expect(l).not.toContain('Swimwear');
  });
  it('flying overseas to the beach', () => {
    const l = names({ nights: 10, tags: ['flying', 'abroad', 'beach'], weather: ['hot'], laundry: true });
    for (const x of ['Passport', 'Power adapter', 'Boarding passes', 'Swimwear', 'Sunscreen', 'Clear bag for liquids', 'Neck pillow', 'Laundry bag']) expect(l).toContain(x);
    expect(l).not.toContain('Warm jumper');
  });
  it('one night: no shampoo or laundry bag', () => {
    const l = names({ nights: 1, tags: [], weather: [], laundry: false });
    expect(l).not.toContain('Shampoo + conditioner');
    expect(l).not.toContain('Laundry bag');
    expect(l).toContain('Toothbrush + toothpaste');
  });
  it('remembers things added by hand on similar trips', () => {
    const past = trip({ tags: ['beach'], items: [{ id: 'x', name: 'Boogie board', section: 'Gear', qty: 1, packed: true, custom: true }] });
    expect(names({ nights: 3, tags: ['beach'], weather: [], laundry: false }, memory([past]))).toContain('Boogie board');
    expect(names({ nights: 3, tags: ['work'], weather: [], laundry: false }, memory([past]))).not.toContain('Boogie board');
  });
});

describe('changing a trip', () => {
  it('keeps ticks and custom items, updates counts', () => {
    const t = trip({ nights: 2 });
    t.items = build(t, [], id);
    t.items.find((i) => i.name === 'Socks')!.packed = true;
    t.items.push({ id: 'c', name: 'Gift for Nana', section: 'Other', qty: 1, packed: false, custom: true });
    const after = rebuild({ ...t, nights: 6, tags: ['hiking'] });
    const socks = after.find((i) => i.name === 'Socks')!;
    expect(socks.packed).toBe(true);
    expect(socks.qty).toBe(7);
    expect(after.some((i) => i.name === 'Gift for Nana')).toBe(true);
    expect(after.some((i) => i.name === 'Hiking boots')).toBe(true);
  });
  it('prints as text', () => {
    const t = trip({ name: 'Taupō', nights: 1, items: [{ id: 'a', name: 'Socks', section: 'Clothes', qty: 2, packed: true }] });
    expect(toText(t)).toBe('Taupō: 1 night\n\nCLOTHES\n[x] 2 × Socks\n');
  });
});

describe('a list you have changed', () => {
  const made = (p: Partial<Trip> = {}) => {
    const t = trip(p);
    return { ...t, items: build(t, [], id) };
  };
  const find = (t: { items: Trip['items'] }, name: string) => t.items.find((i) => i.name === name);
  it('keeps things off the list once you take them off', () => {
    const t = made({ nights: 3 });
    const without = removeItem(t, find(t, 'Razor')!.id);
    expect(rebuild({ ...without, nights: 7 }).some((i) => i.name === 'Razor')).toBe(false);
    const back = addItems(without, 'razor', 'Toiletries', id);
    expect(back.removed).toEqual([]);
    expect(rebuild(back).some((i) => i.name.toLowerCase() === 'razor')).toBe(true);
  });
  it('keeps a count you set', () => {
    const t = made({ nights: 2 });
    t.items = t.items.map((i) => (i.name === 'Socks' ? { ...i, qty: 10, counted: true } : i));
    const after = { items: rebuild({ ...t, nights: 5 }) };
    expect(find(after, 'Socks')!.qty).toBe(10);
    expect(find(after, 'Underwear')!.qty).toBe(6);
  });
  it('reads counts and several things at once', () => {
    const t = addItems(trip(), 'snorkel x2, 3 books, 2x masks, Vertex 4, 3D glasses, , socks', 'Gear', id);
    expect(t.items.map((i) => [i.name, i.qty])).toEqual([['snorkel', 2], ['books', 3], ['masks', 2], ['Vertex 4', 1], ['3D glasses', 1], ['socks', 1]]);
    expect(addItems(t, '5 Socks', 'Gear', id).items.filter((i) => i.name === 'socks')).toMatchObject([{ qty: 5 }]);
  });
  it('stops suggesting something you took off last time, and remembers every kind of trip', () => {
    const kite = { id: 'k', name: 'Kite', section: 'Gear', qty: 1, packed: false, custom: true };
    const beach = trip({ start: '2026-01-01', tags: ['beach'], items: [kite] });
    const camp = trip({ start: '2026-03-01', tags: ['camping'], items: [kite] });
    expect(memory([camp, beach])).toEqual([{ name: 'Kite', section: 'Gear', tags: ['beach', 'camping'] }]);
    expect(memory([trip({ start: '2026-05-01', tags: ['beach'], removed: ['kite'] }), camp, beach])).toEqual([]);
    expect(memory([trip({ start: '2026-02-01', removed: ['kite'] }), camp])).toHaveLength(1); // added again later
  });
  it('a day trip needs no spare clothes', () => {
    const l = names({ nights: 0, tags: ['beach'], weather: ['hot'], laundry: false });
    expect(l).toContain('Swimwear');
    for (const x of ['Underwear', 'Sleepwear', 'Toothbrush + toothpaste', 'Trousers / jeans']) expect(l).not.toContain(x);
  });
  it('warns about batteries only when flying', () => {
    expect(tipFor('Power bank', ['flying'])).toContain('Carry-on');
    expect(tipFor('Power bank', ['hiking'])).toBeNull();
    expect(tipFor('My own thing', ['flying'])).toBeNull();
  });
  it('every rule belongs to a section that is shown', () => {
    for (const r of CATALOGUE) expect(SECTIONS).toContain(r.section);
    expect(new Set(CATALOGUE.map((r) => r.name)).size).toBe(CATALOGUE.length);
  });
  it('sets a reminder for the evening before, even on the first of the month', () => {
    const ics = toIcs(trip({ name: 'Wānaka, again', start: '2027-01-01' }));
    expect(ics).toContain('DTSTART:20261231T180000');
    expect(ics).toContain('SUMMARY:Pack for Wānaka\\, again');
  });
});

describe('backups', () => {
  it('repairs what it can and says when it cannot', () => {
    expect(() => validate({})).toThrow("isn't a Pack backup");
    expect(() => validate([{ id: 'a' }])).toThrow('damaged');
    const [t] = validate([{ id: 'a', tags: ['beach', 'constructor'], start: '2026-02-31', nights: 1e9, items: [{ id: 'i', name: 'X', section: 'Nope', qty: -4 }, null] }]);
    expect(t).toMatchObject({ name: 'Trip', tags: ['beach'], weather: [], nights: 60, items: [{ name: 'X', section: 'Other', qty: 1, packed: false }] });
    expect(t!.start).toMatch(/^20\d\d-/);
  });
});
