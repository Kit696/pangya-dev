import * as THREE from 'three';

export type SurfaceType = 'tee' | 'fairway' | 'rough' | 'bunker' | 'green' | 'ob';

export const HOLE_POSITION = new THREE.Vector3(0, 0, -50);
export const TEE_POSITION = new THREE.Vector3(0, 0, 65);
export const CUP_RADIUS = 0.22;

HOLE_POSITION.y = getTerrainHeight(HOLE_POSITION.x, HOLE_POSITION.z);
TEE_POSITION.y = getTerrainHeight(TEE_POSITION.x, TEE_POSITION.z);

export function getTerrainHeight(x: number, z: number): number {
  const teeDist = Math.hypot(x, z - 65);
  const teePlateau = teeDist < 9 ? 1.2 * Math.cos((teeDist / 9) * (Math.PI / 2)) : 0;

  const rolling =
    Math.sin(x * 0.08) * 0.45 +
    Math.cos(z * 0.05) * 0.55 +
    Math.sin((x + z) * 0.04) * 0.35;

  const greenDist = Math.hypot(x, z + 45);
  const greenBlend = Math.max(0, 1 - greenDist / 18);
  const greenSlope = (x * 0.028 + (z + 50) * 0.018) * greenBlend;

  const b1 = Math.hypot(x - 12, z + 36);
  const b2 = Math.hypot(x + 11, z - 5);
  const bunkerDip =
    (b1 < 5.5 ? -0.65 * (1 - b1 / 5.5) : 0) +
    (b2 < 5.5 ? -0.65 * (1 - b2 / 5.5) : 0);

  const edgeX = Math.max(0, Math.abs(x) - 28);
  const edgeZ = z < -62 ? -62 - z : z > 76 ? z - 76 : 0;
  const rim = (edgeX * edgeX + edgeZ * edgeZ) * 0.018;

  return teePlateau + rolling * (1 - greenBlend * 0.7) + greenSlope + bunkerDip + rim;
}

export function getSurfaceNormal(x: number, z: number): THREE.Vector3 {
  const eps = 0.15;
  const hL = getTerrainHeight(x - eps, z);
  const hR = getTerrainHeight(x + eps, z);
  const hD = getTerrainHeight(x, z - eps);
  const hU = getTerrainHeight(x, z + eps);
  return new THREE.Vector3(hL - hR, 2 * eps, hD - hU).normalize();
}

export function getSurfaceType(x: number, z: number): SurfaceType {
  if (Math.abs(x) > 42 || z > 82 || z < -72) return 'ob';
  if (Math.hypot(x, z + 45) <= 15.5) return 'green';
  if (Math.abs(x) <= 6 && z >= 60 && z <= 70) return 'tee';
  if (Math.hypot(x - 12, z + 36) <= 5.2 || Math.hypot(x + 11, z - 5) <= 5.2) return 'bunker';
  const fairwayCenterX = Math.sin(z * 0.035) * 3.5;
  if (z <= 62 && z >= -34 && Math.abs(x - fairwayCenterX) <= 10.5) return 'fairway';
  return 'rough';
}

export function getSurfaceProperties(surface: SurfaceType) {
  switch (surface) {
    case 'green':
      return { restitution: 0.38, friction: 0.986, rollingDrag: 0.65 };
    case 'fairway':
    case 'tee':
      return { restitution: 0.45, friction: 0.965, rollingDrag: 1.35 };
    case 'bunker':
      return { restitution: 0.08, friction: 0.65, rollingDrag: 6.5 };
    case 'rough':
    default:
      return { restitution: 0.25, friction: 0.86, rollingDrag: 3.2 };
  }
}
