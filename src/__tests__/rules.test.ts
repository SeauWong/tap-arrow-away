import { describe, it, expect } from 'vitest';
import { Grid } from '../game/grid';
import { canRemove, isWon, pathToExit, legalMoves } from '../game/rules';
import type { Block, Direction } from '../game/types';
import { DIRECTIONS } from '../game/types';

const mk = (id: number, x: number, y: number, z: number, dir: Direction): Block => ({
  id,
  cell: { x, y, z },
  dir,
});

describe('canRemove', () => {
  it('single block in any direction in a clear grid is removable', () => {
    for (const dir of DIRECTIONS) {
      const g = new Grid({ w: 3, h: 3, d: 3 });
      const b = mk(1, 1, 1, 1, dir);
      g.place(b);
      expect(canRemove(g, b)).toBe(true);
    }
  });

  it('block at the edge pointing outward is removable', () => {
    const g = new Grid({ w: 3, h: 3, d: 3 });
    const b = mk(1, 0, 1, 1, 'NX');
    g.place(b);
    expect(canRemove(g, b)).toBe(true);
  });

  it('block blocked directly ahead cannot be removed', () => {
    const g = new Grid({ w: 3, h: 3, d: 3 });
    const a = mk(1, 0, 1, 1, 'PX');
    g.place(a);
    g.place(mk(2, 1, 1, 1, 'NX'));
    expect(canRemove(g, a)).toBe(false);
  });

  it('block blocked far ahead cannot be removed', () => {
    const g = new Grid({ w: 5, h: 3, d: 3 });
    const a = mk(1, 0, 1, 1, 'PX');
    g.place(a);
    g.place(mk(2, 3, 1, 1, 'NX'));
    expect(canRemove(g, a)).toBe(false);
  });

  it('block with parallel neighbours but clear path is removable', () => {
    const g = new Grid({ w: 3, h: 3, d: 3 });
    const a = mk(1, 0, 0, 0, 'PX');
    g.place(a);
    g.place(mk(2, 0, 1, 0, 'PX'));
    g.place(mk(3, 0, 0, 1, 'PX'));
    expect(canRemove(g, a)).toBe(true);
  });

  it('removability updates after clearing the blocker', () => {
    const g = new Grid({ w: 3, h: 3, d: 3 });
    const a = mk(1, 0, 1, 1, 'PX');
    const blocker = mk(2, 1, 1, 1, 'PX');
    g.place(a);
    g.place(blocker);
    expect(canRemove(g, a)).toBe(false);
    g.remove(blocker.id);
    expect(canRemove(g, a)).toBe(true);
  });
});

describe('isWon', () => {
  it('is true for an empty grid', () => {
    expect(isWon(new Grid({ w: 2, h: 2, d: 2 }))).toBe(true);
  });

  it('is false when any block is placed', () => {
    const g = new Grid({ w: 2, h: 2, d: 2 });
    g.place(mk(1, 0, 0, 0, 'PX'));
    expect(isWon(g)).toBe(false);
  });
});

describe('pathToExit', () => {
  it('returns successive cells from just past the block up to one cell outside the grid', () => {
    const g = new Grid({ w: 4, h: 1, d: 1 });
    const b = mk(1, 0, 0, 0, 'PX');
    g.place(b);
    const path = pathToExit(g, b);
    expect(path).toEqual([
      { x: 1, y: 0, z: 0 },
      { x: 2, y: 0, z: 0 },
      { x: 3, y: 0, z: 0 },
      { x: 4, y: 0, z: 0 },
    ]);
  });

  it('returns a single cell when block is right at the exit edge', () => {
    const g = new Grid({ w: 3, h: 1, d: 1 });
    const b = mk(1, 2, 0, 0, 'PX');
    g.place(b);
    const path = pathToExit(g, b);
    expect(path).toEqual([{ x: 3, y: 0, z: 0 }]);
  });
});

describe('legalMoves', () => {
  it('returns all removable block ids', () => {
    const g = new Grid({ w: 3, h: 1, d: 1 });
    const a = mk(1, 0, 0, 0, 'PX');
    const b = mk(2, 1, 0, 0, 'PX');
    const c = mk(3, 2, 0, 0, 'PX');
    g.place(a);
    g.place(b);
    g.place(c);
    expect(new Set(legalMoves(g))).toEqual(new Set([3]));
  });

  it('returns empty when grid is empty', () => {
    expect(legalMoves(new Grid({ w: 2, h: 2, d: 2 }))).toEqual([]);
  });
});
