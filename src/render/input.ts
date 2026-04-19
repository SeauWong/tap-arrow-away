import * as THREE from 'three';

export interface TapInputOptions {
  readonly canvas: HTMLCanvasElement;
  readonly camera: THREE.PerspectiveCamera;
  readonly getMeshes: () => readonly THREE.Object3D[];
  readonly onTap: (blockId: number) => void;
  readonly onEmptyTap?: () => void;
}

interface Disposable {
  dispose(): void;
}

const MOVE_THRESHOLD_PX = 6;
const TIME_THRESHOLD_MS = 280;

export function createTapInput(opts: TapInputOptions): Disposable {
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();

  let trackingId: number | null = null;
  let startX = 0;
  let startY = 0;
  let startTime = 0;

  function onPointerDown(e: PointerEvent): void {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (trackingId !== null) return;
    trackingId = e.pointerId;
    startX = e.clientX;
    startY = e.clientY;
    startTime = performance.now();
  }

  function onPointerUp(e: PointerEvent): void {
    if (trackingId === null || e.pointerId !== trackingId) return;
    trackingId = null;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    const moved = Math.hypot(dx, dy);
    const elapsed = performance.now() - startTime;
    if (moved > MOVE_THRESHOLD_PX || elapsed > TIME_THRESHOLD_MS) return;

    const rect = opts.canvas.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, opts.camera);
    const meshes = opts.getMeshes();
    const hits = raycaster.intersectObjects(meshes as THREE.Object3D[], false);
    if (hits.length > 0) {
      const hit = hits[0];
      if (hit) {
        const id = hit.object.userData?.blockId;
        if (typeof id === 'number') {
          opts.onTap(id);
          return;
        }
      }
    }
    opts.onEmptyTap?.();
  }

  function onPointerCancel(e: PointerEvent): void {
    if (trackingId === e.pointerId) trackingId = null;
  }

  opts.canvas.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointerup', onPointerUp);
  window.addEventListener('pointercancel', onPointerCancel);

  return {
    dispose(): void {
      opts.canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerCancel);
    },
  };
}
