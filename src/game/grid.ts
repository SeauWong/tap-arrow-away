import type { Block, BlockId, GridSize, Vec3 } from './types';
import { cellKey } from './types';

export interface GridSnapshot {
  readonly size: GridSize;
  readonly blocks: readonly Block[];
}

export class Grid {
  readonly size: GridSize;
  private readonly _blocks: Map<BlockId, Block> = new Map();
  private readonly _occ: Map<string, BlockId> = new Map();

  constructor(size: GridSize) {
    if (size.w <= 0 || size.h <= 0 || size.d <= 0) {
      throw new Error(`invalid grid size: ${JSON.stringify(size)}`);
    }
    this.size = size;
  }

  get blocks(): ReadonlyMap<BlockId, Block> {
    return this._blocks;
  }

  inBounds(c: Vec3): boolean {
    return (
      c.x >= 0 &&
      c.x < this.size.w &&
      c.y >= 0 &&
      c.y < this.size.h &&
      c.z >= 0 &&
      c.z < this.size.d
    );
  }

  cellEmpty(c: Vec3): boolean {
    if (!this.inBounds(c)) return false;
    return !this._occ.has(cellKey(c));
  }

  blockAt(c: Vec3): Block | undefined {
    const id = this._occ.get(cellKey(c));
    return id !== undefined ? this._blocks.get(id) : undefined;
  }

  getBlock(id: BlockId): Block | undefined {
    return this._blocks.get(id);
  }

  place(block: Block): void {
    if (!this.inBounds(block.cell)) {
      throw new Error(`Grid.place: out of bounds ${cellKey(block.cell)}`);
    }
    if (this._blocks.has(block.id)) {
      throw new Error(`Grid.place: duplicate block id ${block.id}`);
    }
    const key = cellKey(block.cell);
    if (this._occ.has(key)) {
      throw new Error(`Grid.place: cell ${key} already occupied`);
    }
    this._blocks.set(block.id, block);
    this._occ.set(key, block.id);
  }

  remove(id: BlockId): Block {
    const b = this._blocks.get(id);
    if (!b) throw new Error(`Grid.remove: no block with id ${id}`);
    this._blocks.delete(id);
    this._occ.delete(cellKey(b.cell));
    return b;
  }

  clone(): Grid {
    const g = new Grid(this.size);
    for (const b of this._blocks.values()) g.place(b);
    return g;
  }

  isEmpty(): boolean {
    return this._blocks.size === 0;
  }

  toJSON(): GridSnapshot {
    return {
      size: { ...this.size },
      blocks: [...this._blocks.values()].map((b) => ({
        id: b.id,
        cell: { ...b.cell },
        dir: b.dir,
      })),
    };
  }

  static fromJSON(snap: GridSnapshot): Grid {
    const g = new Grid(snap.size);
    for (const b of snap.blocks) g.place(b);
    return g;
  }
}
