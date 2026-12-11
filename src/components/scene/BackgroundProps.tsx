import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { getTerrainHeight } from '../../physics/courseTerrain';

function SakuraPetals() {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const count = 45;
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const petals = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        x: ((i * 19) % 44) - 22,
        z: ((i * 23) % 120) - 65,
        speed: 0.4 + (i % 5) * 0.15,
        phase: i * 0.7,
      })),
    []
  );

  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const t = clock.getElapsedTime();
    petals.forEach((p, i) => {
      const y = 6 - ((t * p.speed + p.phase) % 6);
      const x = p.x + Math.sin(t * 0.8 + p.phase) * 1.4;
      const z = p.z + Math.cos(t * 0.6 + p.phase) * 0.8;
      dummy.position.set(x, Math.max(0.2, y), z);
      dummy.rotation.set(t + p.phase, t * 0.7, p.phase);
      dummy.updateMatrix();
      meshRef.current!.setMatrixAt(i, dummy.matrix);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <planeGeometry args={[0.16, 0.1]} />
      <meshBasicMaterial color="#fbcfe8" side={THREE.DoubleSide} transparent opacity={0.85} />
    </instancedMesh>
  );
}

function PinkTree({ position }: { position: [number, number, number] }) {
  const y = getTerrainHeight(position[0], position[2]);
  return (
    <group position={[position[0], y, position[2]]}>
      <mesh position={[0, 1.4, 0]} castShadow>
        <cylinderGeometry args={[0.22, 0.34, 2.8, 8]} />
        <meshStandardMaterial color="#78350f" roughness={0.9} />
      </mesh>
      <mesh position={[0, 3.2, 0]} castShadow>
        <dodecahedronGeometry args={[1.65, 1]} />
        <meshStandardMaterial color="#f9a8d4" roughness={0.75} />
      </mesh>
      <mesh position={[0.9, 2.8, 0.4]} castShadow>
        <dodecahedronGeometry args={[1.1, 1]} />
        <meshStandardMaterial color="#fbcfe8" roughness={0.75} />
      </mesh>
      <mesh position={[-0.85, 2.9, -0.3]} castShadow>
        <dodecahedronGeometry args={[1.05, 1]} />
        <meshStandardMaterial color="#f472b6" roughness={0.75} />
      </mesh>
    </group>
  );
}

function WoodenCart({ position }: { position: [number, number, number] }) {
  const y = getTerrainHeight(position[0], position[2]);
  return (
    <group position={[position[0], y, position[2]]} rotation={[0, -0.35, 0]}>
      <mesh position={[0, 0.75, 0]} castShadow>
        <boxGeometry args={[1.8, 0.7, 1.1]} />
        <meshStandardMaterial color="#b45309" roughness={0.85} />
      </mesh>
      {[-0.65, 0.65].map((wx) =>
        [-0.6, 0.6].map((wz) => (
          <mesh
            key={`${wx}_${wz}`}
            position={[wx, 0.36, wz]}
            rotation={[Math.PI / 2, 0, 0]}
            castShadow
          >
            <cylinderGeometry args={[0.36, 0.36, 0.1, 14]} />
            <meshStandardMaterial color="#78350f" roughness={0.85} />
          </mesh>
        ))
      )}
    </group>
  );
}

function Cottage({ position }: { position: [number, number, number] }) {
  const y = getTerrainHeight(position[0], position[2]);
  return (
    <group position={[position[0], y, position[2]]} rotation={[0, 0.25, 0]}>
      <mesh position={[0, 1.5, 0]} castShadow>
        <boxGeometry args={[4.5, 3, 3.6]} />
        <meshStandardMaterial color="#fef3c7" roughness={0.8} />
      </mesh>
      <mesh position={[0, 3.8, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[3.6, 2.2, 4]} />
        <meshStandardMaterial color="#9a3412" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.9, 1.82]}>
        <boxGeometry args={[0.9, 1.8, 0.08]} />
        <meshStandardMaterial color="#78350f" />
      </mesh>
    </group>
  );
}

function WoodenFence({ startX, endX, z }: { startX: number; endX: number; z: number }) {
  const posts = [];
  for (let x = startX; x <= endX; x += 3) {
    posts.push(x);
  }
  return (
    <group>
      {posts.map((x) => {
        const y = getTerrainHeight(x, z);
        return (
          <mesh key={x} position={[x, y + 0.55, z]} castShadow>
            <boxGeometry args={[0.18, 1.1, 0.18]} />
            <meshStandardMaterial color="#d6d3d1" roughness={0.85} />
          </mesh>
        );
      })}
      <mesh position={[(startX + endX) / 2, getTerrainHeight((startX + endX) / 2, z) + 0.85, z]}>
        <boxGeometry args={[endX - startX, 0.12, 0.1]} />
        <meshStandardMaterial color="#e7e5e4" roughness={0.85} />
      </mesh>
    </group>
  );
}

export function BackgroundProps() {
  return (
    <group>
      <PinkTree position={[-16, 0, -58]} />
      <PinkTree position={[-9, 0, -64]} />
      <PinkTree position={[14, 0, -60]} />
      <PinkTree position={[20, 0, -48]} />
      <PinkTree position={[-20, 0, -35]} />
      <PinkTree position={[-18, 0, 15]} />
      <PinkTree position={[19, 0, 10]} />
      <PinkTree position={[-16, 0, 45]} />
      <PinkTree position={[17, 0, 42]} />

      <WoodenCart position={[3.2, 0, -62]} />
      <Cottage position={[9.5, 0, -66]} />
      <WoodenFence startX={-14} endX={-4} z={-60} />
      <WoodenFence startX={6} endX={16} z={-59} />
      <SakuraPetals />
    </group>
  );
}
