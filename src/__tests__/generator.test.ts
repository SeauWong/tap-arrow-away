import { describe, it, expect } from 'vitest';
import { generate } from '../game/generator';
import { canRemove, legalMoves } from '../game/rules';

describe('generate', () => {
  it('returns at least 1 and at most blockCount blocks', () => {
    const g = generate({ gridSize: { w: 3, h: 3, d: 3 }, blockCount: 5, seed: 1 });
    expect(g.blocks.size).toBeGreaterThan(0);
    expect(g.blocks.size).toBeLessThanOrEqual(5);
  });

  it('is deterministic given the same seed', () => {
    const opts = { gridSize: { w: 4, h: 4, d: 4 }, blockCount: 12, seed: 42 };
    const a = generate(opts).toJSON();
    const b = generate(opts).toJSON();
    expect(a).toEqual(b);
  });

  it('keeps the reverse construction order removable', () => {
    for (let seed = 1; seed <= 4; seed++) {
      const g = generate({ gridSize: { w: 4, h: 4, d: 4 }, blockCount: 10, seed });
      const working = g.clone();
      const reverseOrder = [...working.blocks.values()].sort((a, b) => b.id - a.id);
      for (const block of reverseOrder) {
        const live = working.getBlock(block.id);
        expect(live).toBeDefined();
        expect(canRemove(working, live!)).toBe(true);
        working.remove(block.id);
      }
      expect(working.isEmpty()).toBe(true);
    }
  });

  it('prefers constrained openings over almost-free boards', () => {
    for (let seed = 1; seed <= 3; seed++) {
      const g = generate({ gridSize: { w: 4, h: 4, d: 4 }, blockCount: 12, seed });
      const moves = legalMoves(g);
      expect(moves.length).toBeLessThan(g.blocks.size);
      expect(moves.length).toBeLessThanOrEqual(8);
    }
  });

  it('produces non-overlapping placements', () => {
    const g = generate({ gridSize: { w: 3, h: 3, d: 3 }, blockCount: 20, seed: 7 });
    const cells = new Set<string>();
    for (const b of g.blocks.values()) {
      const key = `${b.cell.x},${b.cell.y},${b.cell.z}`;
      expect(cells.has(key)).toBe(false);
      cells.add(key);
    }
  });

  it('respects grid bounds', () => {
    const size = { w: 3, h: 3, d: 3 };
    const g = generate({ gridSize: size, blockCount: 10, seed: 99 });
    for (const b of g.blocks.values()) {
      expect(b.cell.x).toBeGreaterThanOrEqual(0);
      expect(b.cell.x).toBeLessThan(size.w);
      expect(b.cell.y).toBeGreaterThanOrEqual(0);
      expect(b.cell.y).toBeLessThan(size.h);
      expect(b.cell.z).toBeGreaterThanOrEqual(0);
      expect(b.cell.z).toBeLessThan(size.d);
    }
  });

  it('different seeds yield different layouts', () => {
    const opts1 = { gridSize: { w: 4, h: 4, d: 4 }, blockCount: 10, seed: 1 };
    const opts2 = { ...opts1, seed: 2 };
    const a = JSON.stringify(generate(opts1).toJSON().blocks);
    const b = JSON.stringify(generate(opts2).toJSON().blocks);
    expect(a).not.toBe(b);
  });
});
