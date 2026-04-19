import type { Block, BlockId, Vec3 } from './types';
import { DIRECTION_VECTORS, addVec } from './types';
import type { Grid } from './grid';

export function canRemove(grid: Grid, block: Block): boolean {
  const step = DIRECTION_VECTORS[block.dir];
  let cur = addVec(block.cell, step);
  while (grid.inBounds(cur)) {
    if (grid.blockAt(cur) !== undefined) return false;
    cur = addVec(cur, step);
  }
  return true;
}

export function pathToExit(grid: Grid, block: Block): Vec3[] {
  const step = DIRECTION_VECTORS[block.dir];
  const path: Vec3[] = [];
  let cur = addVec(block.cell, step);
  while (grid.inBounds(cur)) {
    path.push(cur);
    cur = addVec(cur, step);
  }
  path.push(cur);
  return path;
}

export function isWon(grid: Grid): boolean {
  return grid.isEmpty();
}

export function legalMoves(grid: Grid): BlockId[] {
  const out: BlockId[] = [];
  for (const b of grid.blocks.values()) {
    if (canRemove(grid, b)) out.push(b.id);
  }
  return out;
}
