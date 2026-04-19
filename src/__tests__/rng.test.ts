import { describe, it, expect } from 'vitest';
import { sfc32 } from '../game/rng';

describe('sfc32 RNG', () => {
  it('produces values in [0, 1)', () => {
    const r = sfc32(42);
    for (let i = 0; i < 1000; i++) {
      const v = r.next();
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
    }
  });

  it('is reproducible given the same seed', () => {
    const a = sfc32(123);
    const b = sfc32(123);
    for (let i = 0; i < 100; i++) {
      expect(a.next()).toBe(b.next());
    }
  });

  it('differs between seeds', () => {
    const a = sfc32(1);
    const b = sfc32(2);
    let differences = 0;
    for (let i = 0; i < 20; i++) {
      if (a.next() !== b.next()) differences++;
    }
    expect(differences).toBeGreaterThan(10);
  });

  it('int(n) returns integers in [0, n)', () => {
    const r = sfc32(7);
    for (let i = 0; i < 500; i++) {
      const v = r.int(10);
      expect(Number.isInteger(v)).toBe(true);
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(10);
    }
  });

  it('pick selects an element from the array', () => {
    const r = sfc32(7);
    const arr = ['a', 'b', 'c'] as const;
    for (let i = 0; i < 50; i++) {
      expect(arr).toContain(r.pick(arr));
    }
  });

  it('pick eventually returns each element in a small array', () => {
    const r = sfc32(99);
    const arr = ['a', 'b', 'c'] as const;
    const seen = new Set<string>();
    for (let i = 0; i < 200; i++) {
      seen.add(r.pick(arr));
    }
    expect(seen.size).toBe(3);
  });
});
