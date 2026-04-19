import * as THREE from 'three';
import type { Direction } from '../game/types';
import { DIRECTION_VECTORS } from '../game/types';

export function animateRemoval(
  mesh: THREE.Object3D,
  dir: Direction,
  distance: number,
  durationMs: number,
  onComplete: () => void,
): void {
  const step = DIRECTION_VECTORS[dir];
  const startPos = mesh.position.clone();
  const endPos = new THREE.Vector3(
    startPos.x + step.x * distance,
    startPos.y + step.y * distance,
    startPos.z + step.z * distance,
  );
  const startTime = performance.now();
  const startScale = mesh.scale.x;

  const tick = (): void => {
    const now = performance.now();
    const t = Math.min(1, (now - startTime) / durationMs);
    const eased = 1 - Math.pow(1 - t, 3);
    mesh.position.lerpVectors(startPos, endPos, eased);
    const shrinkStart = 0.5;
    const scale =
      t < shrinkStart
        ? startScale
        : Math.max(0.001, startScale * (1 - (t - shrinkStart) / (1 - shrinkStart)));
    mesh.scale.setScalar(scale);
    if (t < 1) requestAnimationFrame(tick);
    else onComplete();
  };
  requestAnimationFrame(tick);
}

export function animateNudge(
  mesh: THREE.Object3D,
  dir: Direction,
  durationMs: number,
  onComplete: () => void,
): void {
  const step = DIRECTION_VECTORS[dir];
  const startPos = mesh.position.clone();
  const nudgeDist = 0.18;
  const startTime = performance.now();

  const tick = (): void => {
    const now = performance.now();
    const t = Math.min(1, (now - startTime) / durationMs);
    const phase = t < 0.35 ? t / 0.35 : 1 - (t - 0.35) / 0.65;
    const eased = phase * phase * (3 - 2 * phase);
    const disp = eased * nudgeDist;
    mesh.position.set(
      startPos.x + step.x * disp,
      startPos.y + step.y * disp,
      startPos.z + step.z * disp,
    );
    if (t < 1) requestAnimationFrame(tick);
    else {
      mesh.position.copy(startPos);
      onComplete();
    }
  };
  requestAnimationFrame(tick);
}
