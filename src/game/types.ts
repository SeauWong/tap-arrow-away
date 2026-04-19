export type Direction = 'PX' | 'NX' | 'PY' | 'NY' | 'PZ' | 'NZ';

export const DIRECTIONS: readonly Direction[] = [
  'PX',
  'NX',
  'PY',
  'NY',
  'PZ',
  'NZ',
] as const;

export interface Vec3 {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

export interface GridSize {
  readonly w: number;
  readonly h: number;
  readonly d: number;
}

export type BlockId = number;

export interface Block {
  readonly id: BlockId;
  readonly cell: Vec3;
  readonly dir: Direction;
}

export const DIRECTION_VECTORS: Readonly<Record<Direction, Vec3>> = {
  PX: { x: 1, y: 0, z: 0 },
  NX: { x: -1, y: 0, z: 0 },
  PY: { x: 0, y: 1, z: 0 },
  NY: { x: 0, y: -1, z: 0 },
  PZ: { x: 0, y: 0, z: 1 },
  NZ: { x: 0, y: 0, z: -1 },
};

export const cellKey = (c: Vec3): string => `${c.x},${c.y},${c.z}`;

export const addVec = (a: Vec3, b: Vec3): Vec3 => ({
  x: a.x + b.x,
  y: a.y + b.y,
  z: a.z + b.z,
});
