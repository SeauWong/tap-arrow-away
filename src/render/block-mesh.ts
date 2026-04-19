import * as THREE from 'three';
import { DIRECTION_VECTORS, type Block, type Direction } from '../game/types';

const BASE_COLOR = 0xededf1;
const ARROW_COLOR = '#1c1f25';
const BLOCK_SIZE = 0.92;
const BLOCK_HALF = BLOCK_SIZE / 2;
const FACE_OFFSET = 0.004;
const DISPLAY_ARROW_SIZE = BLOCK_SIZE * 0.54;

const DISPLAY_FACE_BY_DIR: Readonly<Record<Direction, Direction>> = {
  PX: 'PY',
  NX: 'PY',
  PZ: 'PY',
  NZ: 'PY',
  PY: 'PZ',
  NY: 'PZ',
};

const plainMaterial = new THREE.MeshStandardMaterial({
  color: BASE_COLOR,
  roughness: 0.78,
  metalness: 0.0,
});

const sharedGeometry = new THREE.BoxGeometry(BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE);
sharedGeometry.toNonIndexed();

const displayArrowGeometry = new THREE.PlaneGeometry(DISPLAY_ARROW_SIZE, DISPLAY_ARROW_SIZE);
let displayArrowTexture: THREE.Texture | null = null;

function directionToNormal(dir: Direction): THREE.Vector3 {
  const step = DIRECTION_VECTORS[dir];
  return new THREE.Vector3(step.x, step.y, step.z);
}

function getDisplayArrowTexture(): THREE.Texture {
  if (displayArrowTexture) return displayArrowTexture;

  const size = 192;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('2d context unavailable');

  ctx.clearRect(0, 0, size, size);
  ctx.strokeStyle = ARROW_COLOR;
  ctx.lineWidth = size * 0.11;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const cx = size / 2;
  const cy = size / 2;
  const arm = size * 0.26;
  const gap = size * 0.2;

  ctx.beginPath();
  ctx.moveTo(cx - arm, cy - gap * 0.2);
  ctx.lineTo(cx, cy - gap - gap * 0.25);
  ctx.lineTo(cx + arm, cy - gap * 0.2);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(cx - arm, cy + gap * 0.9);
  ctx.lineTo(cx, cy + gap * 0.05);
  ctx.lineTo(cx + arm, cy + gap * 0.9);
  ctx.stroke();

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  texture.anisotropy = 4;
  displayArrowTexture = texture;
  return texture;
}

function createDisplayArrow(dir: Direction): THREE.Mesh {
  const indicator = new THREE.Mesh(
    displayArrowGeometry,
    new THREE.MeshStandardMaterial({
      map: getDisplayArrowTexture(),
      transparent: true,
      alphaTest: 0.1,
      side: THREE.DoubleSide,
      roughness: 0.72,
      metalness: 0.0,
    }),
  );

  const exitNormal = directionToNormal(dir);
  const displayFace = directionToNormal(DISPLAY_FACE_BY_DIR[dir]);
  const projected = exitNormal.clone().projectOnPlane(displayFace).normalize();
  const right = new THREE.Vector3().crossVectors(projected, displayFace).normalize();
  const basis = new THREE.Matrix4().makeBasis(right, projected, displayFace);

  indicator.quaternion.setFromRotationMatrix(basis);
  indicator.position.copy(displayFace.multiplyScalar(BLOCK_HALF + FACE_OFFSET));
  return indicator;
}

export function createBlockMesh(block: Block): THREE.Mesh {
  const materials: THREE.MeshStandardMaterial[] = [];
  for (let i = 0; i < 6; i++) {
    materials.push(plainMaterial);
  }

  const mesh = new THREE.Mesh(sharedGeometry, materials);
  mesh.position.set(block.cell.x, block.cell.y, block.cell.z);
  mesh.userData.blockId = block.id;
  mesh.add(createDisplayArrow(block.dir));

  const edges = new THREE.LineSegments(
    new THREE.EdgesGeometry(sharedGeometry),
    new THREE.LineBasicMaterial({ color: 0x1c1f25, transparent: true, opacity: 0.22 }),
  );
  mesh.add(edges);

  return mesh;
}
