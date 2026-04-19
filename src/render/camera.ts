import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

export function createOrbitControls(
  camera: THREE.PerspectiveCamera,
  domElement: HTMLElement,
): OrbitControls {
  const controls = new OrbitControls(camera, domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.09;
  controls.enablePan = false;
  controls.minDistance = 3;
  controls.maxDistance = 40;
  controls.rotateSpeed = 0.85;
  controls.zoomSpeed = 0.85;
  controls.target.set(0, 0, 0);
  return controls;
}
