import * as THREE from 'three';
import type { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

import { createScene, type SceneBundle } from '../render/scene';
import { createOrbitControls } from '../render/camera';
import { createTapInput } from '../render/input';
import { createBlockMesh } from '../render/block-mesh';
import { animateRemoval, animateNudge } from '../render/animations';
import { createSfxPlayer, type SfxPlayer } from '../audio/sfx';
import { createHud, type HudHandle } from '../ui/hud';
import { showToast } from '../ui/toast';
import { loadCurrentLevel, saveCurrentLevel } from '../storage';

import type { BlockId } from './types';
import { Grid } from './grid';
import { canRemove, pathToExit, isWon } from './rules';
import { generate } from './generator';
import { paramsForLevel, type LevelParams } from './difficulty';

const REMOVE_ANIM_MS = 340;
const NUDGE_ANIM_MS = 220;
const NEXT_LEVEL_DELAY_MS = 380;

export class Game {
  private readonly sceneBundle: SceneBundle;
  private readonly controls: OrbitControls;
  private readonly hud: HudHandle;
  private readonly sfx: SfxPlayer;
  private readonly meshes: Map<BlockId, THREE.Mesh> = new Map();

  private level: number;
  private seedOffset = 0;
  private params: LevelParams;
  private grid: Grid;
  private animating = false;
  private loading = false;

  constructor(canvas: HTMLCanvasElement, hudRoot: HTMLElement) {
    this.sceneBundle = createScene(canvas);
    this.controls = createOrbitControls(this.sceneBundle.camera, canvas);
    this.sfx = createSfxPlayer();
    this.hud = createHud(hudRoot);
    this.hud.onRestart(() => {
      this.sfx.playUiClick();
      this.restartLevel();
    });
    this.hud.onSkip(() => {
      this.sfx.playUiClick();
      this.skipLevel();
    });

    this.level = loadCurrentLevel();
    this.params = paramsForLevel(this.level, this.seedOffset);
    this.grid = this.generateGrid();
    this.buildMeshes();
    this.sceneBundle.fitCameraToGrid(this.params.gridSize);
    this.controls.update();
    this.hud.setLevel(this.level);

    createTapInput({
      canvas,
      camera: this.sceneBundle.camera,
      getMeshes: () => [...this.meshes.values()],
      onTap: (id) => this.handleTap(id),
    });

    const loop = (): void => {
      this.controls.update();
      this.sceneBundle.renderer.render(this.sceneBundle.scene, this.sceneBundle.camera);
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  private generateGrid(): Grid {
    return generate({
      gridSize: this.params.gridSize,
      blockCount: this.params.blockCount,
      seed: this.params.seed,
    });
  }

  private buildMeshes(): void {
    for (const block of this.grid.blocks.values()) {
      const mesh = createBlockMesh(block);
      this.sceneBundle.gridGroup.add(mesh);
      this.meshes.set(block.id, mesh);
    }
  }

  private clearMeshes(): void {
    for (const mesh of this.meshes.values()) {
      this.sceneBundle.gridGroup.remove(mesh);
      mesh.traverse((obj) => {
        if (obj instanceof THREE.LineSegments) {
          obj.geometry.dispose();
          (obj.material as THREE.Material).dispose();
        }
      });
    }
    this.meshes.clear();
  }

  private handleTap(id: BlockId): void {
    if (this.animating || this.loading) return;
    const block = this.grid.getBlock(id);
    if (!block) return;
    const mesh = this.meshes.get(id);
    if (!mesh) return;

    if (canRemove(this.grid, block)) {
      this.animating = true;
      this.sfx.playRemove();
      const path = pathToExit(this.grid, block);
      const distance = path.length + 2;
      animateRemoval(mesh, block.dir, distance, REMOVE_ANIM_MS, () => {
        this.sceneBundle.gridGroup.remove(mesh);
        this.meshes.delete(id);
        this.grid.remove(id);
        this.animating = false;
        if (isWon(this.grid)) this.handleWin();
      });
    } else {
      this.sfx.playBlocked();
      animateNudge(mesh, block.dir, NUDGE_ANIM_MS, () => {});
      showToast('Blocked — clear the path first');
    }
  }

  private handleWin(): void {
    this.loading = true;
    this.sfx.playWin();
    const nextLevel = this.level + 1;
    saveCurrentLevel(nextLevel);
    window.setTimeout(() => this.loadLevel(nextLevel, 0), NEXT_LEVEL_DELAY_MS);
  }

  private loadLevel(level: number, seedOffset: number): void {
    this.level = level;
    this.seedOffset = seedOffset;
    this.params = paramsForLevel(level, seedOffset);
    this.grid = this.generateGrid();
    this.clearMeshes();
    this.buildMeshes();
    this.sceneBundle.fitCameraToGrid(this.params.gridSize);
    this.controls.update();
    this.hud.setLevel(level);
    this.animating = false;
    this.loading = false;
  }

  private restartLevel(): void {
    if (this.animating && !this.loading) return;
    this.loadLevel(this.level, this.seedOffset);
  }

  private skipLevel(): void {
    if (this.animating && !this.loading) return;
    this.loadLevel(this.level, this.seedOffset + 1);
    showToast('Regenerated');
  }
}
