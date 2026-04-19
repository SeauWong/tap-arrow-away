import type { BlockId } from './types';
import type { Grid } from './grid';
import { canRemove } from './rules';

export interface Solution {
  readonly order: readonly BlockId[];
}

export function solve(grid: Grid): Solution | null {
  const working = grid.clone();
  const visited = new Set<string>();
  const path: BlockId[] = [];
  return dfs(working, visited, path) ? { order: [...path] } : null;
}

function stateKey(grid: Grid): string {
  const ids: BlockId[] = [];
  for (const id of grid.blocks.keys()) ids.push(id);
  ids.sort((a, b) => a - b);
  return ids.join(',');
}

function dfs(grid: Grid, visited: Set<string>, path: BlockId[]): boolean {
  if (grid.isEmpty()) return true;
  const key = stateKey(grid);
  if (visited.has(key)) return false;
  visited.add(key);

  const candidates: Array<{ id: BlockId; nextMoves: number }> = [];
  for (const block of grid.blocks.values()) {
    if (!canRemove(grid, block)) continue;
    const removed = grid.remove(block.id);
    let nextMoves = 0;
    for (const next of grid.blocks.values()) {
      if (canRemove(grid, next)) nextMoves++;
    }
    grid.place(removed);
    candidates.push({ id: block.id, nextMoves });
  }
  candidates.sort((a, b) => a.nextMoves - b.nextMoves || a.id - b.id);

  for (const candidate of candidates) {
    const removed = grid.remove(candidate.id);
    path.push(candidate.id);
    if (dfs(grid, visited, path)) return true;
    grid.place(removed);
    path.pop();
  }

  return false;
}
