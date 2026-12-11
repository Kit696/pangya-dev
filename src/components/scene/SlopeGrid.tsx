import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { getSurfaceNormal, getTerrainHeight } from '../../physics/courseTerrain';
import { useGameStore } from '../../stores/gameStore';

export function SlopeGrid() {
  const showSlopeGrid = useGameStore((s) => s.showSlopeGrid);
  const dotsRef = useRef<THREE.InstancedMesh>(null);

  const lineGeometry = useMemo(() => {
    const points: THREE.Vector3[] = [];
    const minX = -11;
    const maxX = 11;
    const minZ = -56;
    const maxZ = -34;
    const step = 1.8;

    for (let x = minX; x <= maxX; x += step) {
      for (let z = minZ; z < maxZ; z += 0.6) {
        const zNext = Math.min(maxZ, z + 0.6);
        if (Math.hypot(x, z + 45) <= 13.5 && Math.hypot(x, zNext + 45) <= 13.5) {
          points.push(new THREE.Vector3(x, getTerrainHeight(x, z) + 0.035, z));
          points.push(new THREE.Vector3(x, getTerrainHeight(x, zNext) + 0.035, zNext));
        }
      }
    }

    for (let z = minZ; z <= maxZ; z += step) {
      for (let x = minX; x < maxX; x += 0.6) {
        const xNext = Math.min(maxX, x + 0.6);
        if (Math.hypot(x, z + 45) <= 13.5 && Math.hypot(xNext, z + 45) <= 13.5) {
          points.push(new THREE.Vector3(x, getTerrainHeight(x, z) + 0.035, z));
          points.push(new THREE.Vector3(xNext, getTerrainHeight(xNext, z) + 0.035, z));
        }
      }
    }

    return new THREE.BufferGeometry().setFromPoints(points);
  }, []);

  const cellCenters = useMemo(() => {
    const cells: { x: number; z: number; nx: number; nz: number }[] = [];
    const step = 1.8;
    for (let x = -10.1; x <= 10.1; x += step) {
      for (let z = -55.1; z <= -34.9; z += step) {
        if (Math.hypot(x, z + 45) <= 12.5) {
          const n = getSurfaceNormal(x, z);
          cells.push({ x, z, nx: n.x, nz: n.z });
        }
      }
    }
    return cells;
  }, []);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame(({ clock }) => {
    if (!showSlopeGrid || !dotsRef.current) return;
    const t = clock.getElapsedTime();

    cellCenters.forEach((cell, i) => {
      const phase = (t * 0.8 + i * 0.13) % 1;
      const offset = (phase - 0.5) * 1.1;
      const px = cell.x + cell.nx * offset * 6;
      const pz = cell.z + cell.nz * offset * 6;
      const py = getTerrainHeight(px, pz) + 0.045;
      dummy.position.set(px, py, pz);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      dotsRef.current!.setMatrixAt(i, dummy.matrix);
    });
    dotsRef.current.instanceMatrix.needsUpdate = true;
  });

  if (!showSlopeGrid) return null;

  return (
    <group>
      <lineSegments geometry={lineGeometry}>
        <lineBasicMaterial color="#9eff7a" transparent opacity={0.55} />
      </lineSegments>
      <instancedMesh ref={dotsRef} args={[undefined, undefined, cellCenters.length]}>
        <sphereGeometry args={[0.055, 8, 8]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.85} />
      </instancedMesh>
    </group>
  );
}
