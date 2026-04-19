import type { GridSize } from './types';

export interface LevelParams {
  readonly level: number;
  readonly gridSize: GridSize;
  readonly blockCount: number;
  readonly seed: number;
}

export function paramsForLevel(level: number, seedOffset = 0): LevelParams {
  const clampedLevel = Math.max(1, Math.floor(level));
  const gridSize = gridSizeForLevel(clampedLevel);
  const blockCount = Math.min(
    blockCountForLevel(clampedLevel),
    gridSize.w * gridSize.h * gridSize.d,
  );
  const seed = hashInt(clampedLevel + seedOffset * 2654435761);
  return { level: clampedLevel, gridSize, blockCount, seed };
}

function gridSizeForLevel(level: number): GridSize {
  if (level < 8) return { w: 3, h: 3, d: 3 };
  if (level < 22) return { w: 4, h: 4, d: 4 };
  if (level < 40) return { w: 5, h: 5, d: 5 };
  return { w: 5, h: 5, d: 5 };
}

function blockCountForLevel(level: number): number {
  return Math.min(7 + Math.floor(level * 0.8), 42);
}

function hashInt(n: number): number {
  let h = n | 0;
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  h = (h ^ (h >>> 16)) >>> 0;
  return h;
}
