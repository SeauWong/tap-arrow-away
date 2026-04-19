import * as THREE from 'three';
import type { GridSize } from '../game/types';

export interface SceneBundle {
  readonly scene: THREE.Scene;
  readonly camera: THREE.PerspectiveCamera;
  readonly renderer: THREE.WebGLRenderer;
  readonly gridGroup: THREE.Group;
  resize(): void;
  fitCameraToGrid(size: GridSize): void;
  dispose(): void;
}

export function createScene(canvas: HTMLCanvasElement): SceneBundle {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x11141a);

  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 200);
  camera.position.set(7, 6, 9);
  camera.lookAt(0, 0, 0);

  scene.add(new THREE.AmbientLight(0xffffff, 0.72));

  const key = new THREE.DirectionalLight(0xffffff, 0.9);
  key.position.set(6, 10, 5);
  scene.add(key);

  const fill = new THREE.DirectionalLight(0xaab4cf, 0.35);
  fill.position.set(-6, -4, -3);
  scene.add(fill);

  const gridGroup = new THREE.Group();
  scene.add(gridGroup);

  function resize(): void {
    const w = window.innerWidth;
    const h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  function fitCameraToGrid(size: GridSize): void {
    gridGroup.position.set(
      -(size.w - 1) / 2,
      -(size.h - 1) / 2,
      -(size.d - 1) / 2,
    );
    const maxDim = Math.max(size.w, size.h, size.d);
    const dist = Math.max(maxDim * 2.35, 6);
    camera.position.set(dist * 0.78, dist * 0.68, dist * 1.02);
    camera.lookAt(0, 0, 0);
  }

  resize();
  const onResize = (): void => resize();
  window.addEventListener('resize', onResize);

  return {
    scene,
    camera,
    renderer,
    gridGroup,
    resize,
    fitCameraToGrid,
    dispose() {
      window.removeEventListener('resize', onResize);
      renderer.dispose();
    },
  };
}
