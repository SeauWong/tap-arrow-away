import type { Block, Direction, GridSize, Vec3 } from './types';
import { DIRECTIONS, DIRECTION_VECTORS, addVec } from './types';
import { Grid } from './grid';
import { canRemove, legalMoves } from './rules';
import type { RNG } from './rng';
import { sfc32 } from './rng';

export interface GenerateOptions {
  readonly gridSize: GridSize;
  readonly blockCount: number;
  readonly seed: number;
}

const GENERATION_ATTEMPTS = 3;
const TOP_CANDIDATES_TO_PICK = 2;
const MAX_CANDIDATES_TO_SCORE = 96;

export function generate(opts: GenerateOptions): Grid {
  let bestGrid: Grid | null = null;
  let bestScore = -Infinity;

  for (let attempt = 0; attempt < GENERATION_ATTEMPTS; attempt++) {
    const grid = buildGrid(opts.gridSize, opts.blockCount, sfc32(mixSeed(opts.seed, attempt)));
    const score = scoreGridDifficulty(grid);
    if (score > bestScore) {
      bestScore = score;
      bestGrid = grid;
    }
  }

  return bestGrid ?? new Grid(opts.gridSize);
}

interface Candidate {
  readonly cell: Vec3;
  readonly dir: Direction;
}

function buildGrid(size: GridSize, blockCount: number, rng: RNG): Grid {
  const grid = new Grid(size);
  let nextId = 1;

  for (let i = 0; i < blockCount; i++) {
    const picked = pickCandidate(grid, size, rng);
    if (!picked) break;
    grid.place({ id: nextId, cell: picked.cell, dir: picked.dir });
    nextId++;
  }

  return grid;
}

function pickCandidate(grid: Grid, size: GridSize, rng: RNG): Candidate | null {
  const openMovesBefore = legalMoves(grid).length;
  const scored: Array<Candidate & { score: number }> = [];
  let seen = 0;

  for (const candidate of shuffledCandidates(grid, size, rng)) {
    const virtual: Block = { id: 0, cell: candidate.cell, dir: candidate.dir };
    if (!canRemove(grid, virtual)) continue;
    const score = scoreCandidate(grid, virtual, openMovesBefore) + rng.next() * 0.001;
    scored.push({ ...candidate, score });
    seen++;
    if (seen >= MAX_CANDIDATES_TO_SCORE) break;
  }

  if (scored.length === 0) return null;
  scored.sort((a, b) => b.score - a.score);
  return scored[rng.int(Math.min(TOP_CANDIDATES_TO_PICK, scored.length))] ?? null;
}

function scoreCandidate(grid: Grid, candidate: Block, openMovesBefore: number): number {
  grid.place(candidate);

  let existingOpenMovesAfter = 0;
  for (const block of grid.blocks.values()) {
    if (block.id !== candidate.id && canRemove(grid, block)) existingOpenMovesAfter++;
  }

  const closedMoves = openMovesBefore - existingOpenMovesAfter;
  const openMovesAfter = existingOpenMovesAfter + 1;
  const reverseDepth = countOccupiedBehind(grid, candidate);
  const neighbours = countOrthogonalNeighbours(grid, candidate.cell);
  const interiority = distanceToBoundary(grid.size, candidate.cell);

  grid.remove(candidate.id);

  return (
    closedMoves * 50 +
    reverseDepth * 18 +
    neighbours * 8 +
    interiority * 5 -
    openMovesAfter * 22
  );
}

function countOccupiedBehind(grid: Grid, block: Block): number {
  const step = DIRECTION_VECTORS[block.dir];
  const reverse = { x: -step.x, y: -step.y, z: -step.z };
  let cur = addVec(block.cell, reverse);
  let count = 0;

  while (grid.inBounds(cur)) {
    if (grid.blockAt(cur)) count++;
    cur = addVec(cur, reverse);
  }

  return count;
}

function countOrthogonalNeighbours(grid: Grid, cell: Vec3): number {
  let count = 0;
  const offsets = [
    { x: 1, y: 0, z: 0 },
    { x: -1, y: 0, z: 0 },
    { x: 0, y: 1, z: 0 },
    { x: 0, y: -1, z: 0 },
    { x: 0, y: 0, z: 1 },
    { x: 0, y: 0, z: -1 },
  ];

  for (const offset of offsets) {
    if (grid.blockAt(addVec(cell, offset))) count++;
  }

  return count;
}

function distanceToBoundary(size: GridSize, cell: Vec3): number {
  return Math.min(
    cell.x,
    size.w - 1 - cell.x,
    cell.y,
    size.h - 1 - cell.y,
    cell.z,
    size.d - 1 - cell.z,
  );
}

function scoreGridDifficulty(grid: Grid): number {
  const initialMoves = legalMoves(grid).length;
  let dependencySum = 0;
  let neighbourSum = 0;

  for (const block of grid.blocks.values()) {
    dependencySum += countOccupiedBehind(grid, block);
    neighbourSum += countOrthogonalNeighbours(grid, block.cell);
  }

  return grid.blocks.size * 120 + dependencySum * 10 + neighbourSum * 4 - initialMoves * 40;
}

function mixSeed(seed: number, salt: number): number {
  let h = (seed ^ Math.imul((salt + 1) | 0, 0x9e3779b9)) >>> 0;
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b) >>> 0;
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

function shuffledCandidates(grid: Grid, size: GridSize, rng: RNG): Candidate[] {
  const out: Candidate[] = [];
  for (let x = 0; x < size.w; x++) {
    for (let y = 0; y < size.h; y++) {
      for (let z = 0; z < size.d; z++) {
        const cell = { x, y, z };
        if (!grid.cellEmpty(cell)) continue;
        for (const dir of DIRECTIONS) out.push({ cell, dir });
      }
    }
  }

  for (let i = out.length - 1; i > 0; i--) {
    const j = rng.int(i + 1);
    const tmp = out[i]!;
    out[i] = out[j]!;
    out[j] = tmp;
  }

  return out;
}
