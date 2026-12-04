import { describe, expect, it } from 'vitest';
import { build, CATALOGUE, memory, quantity, rebuild, toText, type Trip } from '../src/lib/pack';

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
