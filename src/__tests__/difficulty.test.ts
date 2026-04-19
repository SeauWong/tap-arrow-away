import { describe, it, expect } from 'vitest';
import { paramsForLevel } from '../game/difficulty';

describe('paramsForLevel', () => {
  it('returns sane params for level 1', () => {
    const p = paramsForLevel(1);
    expect(p.level).toBe(1);
    expect(p.blockCount).toBeGreaterThanOrEqual(3);
    expect(p.gridSize.w).toBeGreaterThanOrEqual(3);
    expect(p.gridSize.h).toBeGreaterThanOrEqual(3);
    expect(p.gridSize.d).toBeGreaterThanOrEqual(3);
    expect(Number.isFinite(p.seed)).toBe(true);
  });

  it('blockCount is non-decreasing with level and never exceeds grid volume', () => {
    let prev = -Infinity;
    for (let level = 1; level <= 200; level++) {
      const p = paramsForLevel(level);
      expect(p.blockCount).toBeGreaterThanOrEqual(prev);
      expect(p.blockCount).toBeLessThanOrEqual(p.gridSize.w * p.gridSize.h * p.gridSize.d);
      prev = p.blockCount;
    }
  });

  it('gridSize grows monotonically (no dimension shrinks)', () => {
    let prev = paramsForLevel(1).gridSize;
    for (let level = 2; level <= 200; level++) {
      const cur = paramsForLevel(level).gridSize;
      expect(cur.w).toBeGreaterThanOrEqual(prev.w);
      expect(cur.h).toBeGreaterThanOrEqual(prev.h);
      expect(cur.d).toBeGreaterThanOrEqual(prev.d);
      prev = cur;
    }
  });

  it('handles extreme levels without throwing', () => {
    for (const level of [0, 1, 100, 1000, 10000]) {
      expect(() => paramsForLevel(level)).not.toThrow();
      expect(paramsForLevel(level).blockCount).toBeGreaterThan(0);
    }
  });

  it('same level yields the same seed', () => {
    expect(paramsForLevel(7).seed).toBe(paramsForLevel(7).seed);
  });

  it('seedOffset changes the seed but not grid/block params', () => {
    const a = paramsForLevel(5, 0);
    const b = paramsForLevel(5, 1);
    expect(a.seed).not.toBe(b.seed);
    expect(a.gridSize).toEqual(b.gridSize);
    expect(a.blockCount).toBe(b.blockCount);
  });

  it('clamps level 0 to a playable floor', () => {
    const p = paramsForLevel(0);
    expect(p.level).toBeGreaterThanOrEqual(1);
    expect(p.blockCount).toBeGreaterThan(0);
  });
});
