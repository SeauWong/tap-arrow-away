import { describe, it, expect } from 'vitest';
import { Grid } from '../game/grid';
import type { Block } from '../game/types';

const mkBlock = (id: number, x: number, y: number, z: number, dir: Block['dir'] = 'PX'): Block => ({
  id,
  cell: { x, y, z },
  dir,
});

describe('Grid', () => {
  it('creates an empty grid of the given size', () => {
    const g = new Grid({ w: 3, h: 4, d: 5 });
    expect(g.size).toEqual({ w: 3, h: 4, d: 5 });
    expect(g.isEmpty()).toBe(true);
    expect(g.blocks.size).toBe(0);
  });

  it('inBounds true inside, false outside', () => {
    const g = new Grid({ w: 2, h: 3, d: 4 });
    expect(g.inBounds({ x: 0, y: 0, z: 0 })).toBe(true);
    expect(g.inBounds({ x: 1, y: 2, z: 3 })).toBe(true);
    expect(g.inBounds({ x: 2, y: 0, z: 0 })).toBe(false);
    expect(g.inBounds({ x: 0, y: 3, z: 0 })).toBe(false);
    expect(g.inBounds({ x: 0, y: 0, z: 4 })).toBe(false);
    expect(g.inBounds({ x: -1, y: 0, z: 0 })).toBe(false);
  });

  it('place inserts a block and occupies its cell', () => {
    const g = new Grid({ w: 3, h: 3, d: 3 });
    const b = mkBlock(1, 1, 1, 1);
    g.place(b);
    expect(g.blocks.size).toBe(1);
    expect(g.blockAt({ x: 1, y: 1, z: 1 })).toEqual(b);
    expect(g.cellEmpty({ x: 1, y: 1, z: 1 })).toBe(false);
    expect(g.cellEmpty({ x: 0, y: 0, z: 0 })).toBe(true);
    expect(g.isEmpty()).toBe(false);
  });

  it('place throws when out of bounds', () => {
    const g = new Grid({ w: 2, h: 2, d: 2 });
    expect(() => g.place(mkBlock(1, 2, 0, 0))).toThrow();
    expect(() => g.place(mkBlock(2, -1, 0, 0))).toThrow();
  });

  it('place throws when cell already occupied', () => {
    const g = new Grid({ w: 2, h: 2, d: 2 });
    g.place(mkBlock(1, 0, 0, 0));
    expect(() => g.place(mkBlock(2, 0, 0, 0, 'NX'))).toThrow();
  });

  it('place throws when block id already exists', () => {
    const g = new Grid({ w: 2, h: 2, d: 2 });
    g.place(mkBlock(1, 0, 0, 0));
    expect(() => g.place(mkBlock(1, 1, 0, 0))).toThrow();
  });

  it('remove deletes a block and frees its cell', () => {
    const g = new Grid({ w: 2, h: 2, d: 2 });
    g.place(mkBlock(1, 0, 0, 0));
    g.remove(1);
    expect(g.blocks.size).toBe(0);
    expect(g.cellEmpty({ x: 0, y: 0, z: 0 })).toBe(true);
    expect(g.isEmpty()).toBe(true);
  });

  it('remove throws on unknown id', () => {
    const g = new Grid({ w: 2, h: 2, d: 2 });
    expect(() => g.remove(999)).toThrow();
  });

  it('clone is independent of the original', () => {
    const g = new Grid({ w: 2, h: 2, d: 2 });
    g.place(mkBlock(1, 0, 0, 0));
    g.place(mkBlock(2, 1, 1, 1, 'NY'));
    const c = g.clone();
    c.remove(1);
    expect(c.blocks.size).toBe(1);
    expect(g.blocks.size).toBe(2);
  });

  it('toJSON / fromJSON roundtrips all blocks', () => {
    const g = new Grid({ w: 3, h: 3, d: 3 });
    g.place(mkBlock(1, 0, 0, 0, 'PX'));
    g.place(mkBlock(2, 1, 2, 1, 'NY'));
    g.place(mkBlock(3, 2, 2, 2, 'PZ'));

    const snap = g.toJSON();
    const restored = Grid.fromJSON(snap);

    expect(restored.size).toEqual(g.size);
    expect(restored.blocks.size).toBe(3);
    expect(restored.blockAt({ x: 0, y: 0, z: 0 })?.dir).toBe('PX');
    expect(restored.blockAt({ x: 1, y: 2, z: 1 })?.dir).toBe('NY');
    expect(restored.blockAt({ x: 2, y: 2, z: 2 })?.dir).toBe('PZ');
  });

  it('blocks iteration yields all placed blocks', () => {
    const g = new Grid({ w: 3, h: 3, d: 3 });
    g.place(mkBlock(1, 0, 0, 0));
    g.place(mkBlock(2, 1, 1, 1));
    const ids = [...g.blocks.values()].map((b) => b.id).sort();
    expect(ids).toEqual([1, 2]);
  });
});
