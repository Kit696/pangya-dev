import { Html } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import * as THREE from 'three';
import { HOLE_POSITION } from '../../physics/courseTerrain';
import { useGameStore } from '../../stores/gameStore';

export function PinFlag() {
  const ballPos = useGameStore((s) => s.ballPos);
  const flagRef = useRef<THREE.Mesh>(null);

  const dx = HOLE_POSITION.x - ballPos[0];
  const dz = HOLE_POSITION.z - ballPos[2];
  const distanceM = Math.hypot(dx, dz).toFixed(2);
  const elevDiff = (HOLE_POSITION.y - (ballPos[1] - 0.06)).toFixed(2);
  const elevText = Number(elevDiff) > 0 ? `+${elevDiff}m` : `${elevDiff}m`;

  useFrame(({ clock }) => {
    if (flagRef.current) {
      flagRef.current.rotation.y = Math.sin(clock.getElapsedTime() * 3) * 0.14;
    }
  });

  return (
    <group position={[HOLE_POSITION.x, HOLE_POSITION.y, HOLE_POSITION.z]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <circleGeometry args={[0.22, 24]} />
        <meshBasicMaterial color="#18181b" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
        <ringGeometry args={[0.21, 0.25, 24]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>

      <mesh position={[0, 1.35, 0]} castShadow>
        <cylinderGeometry args={[0.025, 0.025, 2.7, 10]} />
        <meshStandardMaterial color="#f8fafc" metalness={0.3} roughness={0.3} />
      </mesh>

      <mesh ref={flagRef} position={[0.26, 2.48, 0]} castShadow>
        <boxGeometry args={[0.5, 0.32, 0.02]} />
        <meshStandardMaterial color="#ef4444" roughness={0.5} />
      </mesh>

      <mesh position={[0, 4.5, 0]}>
        <cylinderGeometry args={[0.14, 0.22, 9, 16, 1, true]} />
        <meshBasicMaterial
          color="#4ade80"
          transparent
          opacity={0.32}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      <Html position={[0, 3.05, 0]} center distanceFactor={14}>
        <div className="pointer-events-none flex flex-col items-center whitespace-nowrap drop-shadow-[0_2px_3px_rgba(0,0,0,0.9)]">
          <div className="flex items-center gap-1 rounded-full bg-black/55 px-2.5 py-0.5 text-xs font-bold text-white border border-emerald-400/60">
            <span className="text-emerald-300">▼</span>
            <span>{distanceM}m</span>
          </div>
          <div className="mt-0.5 text-[11px] font-bold text-amber-200">
            {elevText}
          </div>
        </div>
      </Html>
    </group>
  );
}
