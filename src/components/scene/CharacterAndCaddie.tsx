import { useFrame } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { soundManager } from '../../audio/soundEffects';
import { useGameStore } from '../../stores/gameStore';

export function CharacterAndCaddie() {
  const ballPos = useGameStore((s) => s.ballPos);
  const aimAngleRad = useGameStore((s) => s.aimAngleRad);
  const swingPhase = useGameStore((s) => s.swingPhase);
  const lastShotPangya = useGameStore((s) => s.lastShotPangya);
  const club = useGameStore((s) => s.club);
  const cupped = useGameStore((s) => s.cupped);
  const finishSwingAnim = useGameStore((s) => s.finishSwingAnim);

  const charGroupRef = useRef<THREE.Group>(null);
  const armsClubRef = useRef<THREE.Group>(null);
  const caddieRef = useRef<THREE.Group>(null);
  const caddieShadowRef = useRef<THREE.Mesh>(null);
  const sparkleRef = useRef<THREE.Group>(null);
  const animTimer = useRef(0);

  useEffect(() => {
    if (swingPhase === 'animating') {
      animTimer.current = 0;
    }
  }, [swingPhase]);

  useFrame(({ clock }, dt) => {
    const t = clock.getElapsedTime();

    if (caddieRef.current) {
      caddieRef.current.position.y = 1.25 + Math.sin(t * 2.6) * 0.14;
      caddieRef.current.rotation.z = Math.sin(t * 1.8) * 0.08;
      caddieRef.current.rotation.y = -0.35 + Math.sin(t * 1.2) * 0.1;
    }
    if (caddieShadowRef.current) {
      const s = 1 - Math.sin(t * 2.6) * 0.12;
      caddieShadowRef.current.scale.set(s, s, 1);
    }

    if (sparkleRef.current) {
      sparkleRef.current.rotation.y = t * 0.9;
    }

    if (charGroupRef.current) {
      const baseY = ballPos[1] - 0.06;
      charGroupRef.current.position.y = cupped
        ? baseY + Math.abs(Math.sin(t * 6)) * 0.25
        : baseY;
    }

    if (armsClubRef.current) {
      if (swingPhase === 'idle') {
        armsClubRef.current.rotation.x = Math.sin(t * 2) * 0.02;
      } else if (swingPhase === 'power') {
        armsClubRef.current.rotation.x = -0.65;
      } else if (swingPhase === 'impact') {
        armsClubRef.current.rotation.x = -0.85;
      } else if (swingPhase === 'animating') {
        animTimer.current += dt;
        const p = Math.min(1, animTimer.current / 0.28);
        armsClubRef.current.rotation.x = THREE.MathUtils.lerp(-0.85, 0.95, p);
        if (p >= 1) {
          soundManager.playSwing(lastShotPangya, Boolean(club.isPutter));
          finishSwingAnim();
        }
      } else {
        armsClubRef.current.rotation.x = 0.85;
      }
    }
  });

  const offsetSide = -0.58;

  return (
    <group
      ref={charGroupRef}
      position={[ballPos[0], ballPos[1] - 0.06, ballPos[2]]}
      rotation={[0, -aimAngleRad, 0]}
    >
      <group position={[offsetSide, 0, 0.05]} rotation={[0, Math.PI / 2, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
          <circleGeometry args={[0.38, 20]} />
          <meshBasicMaterial color="#14532d" transparent opacity={0.42} />
        </mesh>

        <mesh position={[-0.1, 0.06, 0.04]} castShadow>
          <boxGeometry args={[0.11, 0.1, 0.2]} />
          <meshStandardMaterial color="#38bdf8" />
        </mesh>
        <mesh position={[0.1, 0.06, 0.04]} castShadow>
          <boxGeometry args={[0.11, 0.1, 0.2]} />
          <meshStandardMaterial color="#38bdf8" />
        </mesh>

        <mesh position={[-0.1, 0.36, 0]} castShadow>
          <cylinderGeometry args={[0.055, 0.045, 0.54, 10]} />
          <meshStandardMaterial color="#fde0c8" />
        </mesh>
        <mesh position={[-0.1, 0.44, 0]}>
          <cylinderGeometry args={[0.06, 0.06, 0.045, 12]} />
          <meshStandardMaterial color="#38bdf8" />
        </mesh>
        <mesh position={[0.1, 0.36, 0]} castShadow>
          <cylinderGeometry args={[0.055, 0.045, 0.54, 10]} />
          <meshStandardMaterial color="#fde0c8" />
        </mesh>

        <mesh position={[0, 0.66, 0]} castShadow>
          <cylinderGeometry args={[0.16, 0.18, 0.2, 12]} />
          <meshStandardMaterial color="#f8fafc" />
        </mesh>

        <mesh position={[0, 0.94, 0]} castShadow>
          <cylinderGeometry args={[0.15, 0.16, 0.4, 12]} />
          <meshStandardMaterial color="#0ea5e9" />
        </mesh>
        <mesh position={[0, 1.12, 0.02]}>
          <cylinderGeometry args={[0.16, 0.16, 0.06, 12]} />
          <meshStandardMaterial color="#f8fafc" />
        </mesh>

        <mesh position={[0, 1.28, 0.03]} castShadow>
          <sphereGeometry args={[0.16, 16, 16]} />
          <meshStandardMaterial color="#fde0c8" />
        </mesh>
        <mesh position={[-0.055, 1.27, 0.175]}>
          <sphereGeometry args={[0.02, 8, 8]} />
          <meshBasicMaterial color="#1e293b" />
        </mesh>
        <mesh position={[0.055, 1.27, 0.175]}>
          <sphereGeometry args={[0.02, 8, 8]} />
          <meshBasicMaterial color="#1e293b" />
        </mesh>

        <mesh position={[0, 1.33, 0.01]} castShadow>
          <sphereGeometry args={[0.175, 16, 16]} />
          <meshStandardMaterial color="#1d4ed8" roughness={0.45} />
        </mesh>
        <mesh position={[0, 1.08, -0.11]} rotation={[0.18, 0, 0]} castShadow>
          <boxGeometry args={[0.3, 0.5, 0.12]} />
          <meshStandardMaterial color="#2563eb" roughness={0.45} />
        </mesh>

        <group ref={armsClubRef} position={[0, 1.05, 0.1]}>
          <mesh position={[0, -0.18, 0.08]} rotation={[-0.35, 0, 0]} castShadow>
            <cylinderGeometry args={[0.04, 0.035, 0.4, 8]} />
            <meshStandardMaterial color="#38bdf8" />
          </mesh>
          <mesh position={[0, -0.56, 0.24]} rotation={[-0.35, 0, 0]} castShadow>
            <cylinderGeometry args={[0.012, 0.012, 0.92, 8]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.7} roughness={0.2} />
          </mesh>
          <mesh position={[0, -0.97, 0.4]} castShadow>
            <boxGeometry args={[0.11, 0.05, 0.18]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.6} roughness={0.25} />
          </mesh>
        </group>

        <group ref={sparkleRef}>
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const ang = (i / 6) * Math.PI * 2;
            return (
              <mesh
                key={i}
                position={[
                  Math.cos(ang) * 0.45,
                  0.6 + (i % 3) * 0.28,
                  Math.sin(ang) * 0.45,
                ]}
              >
                <octahedronGeometry args={[0.035, 0]} />
                <meshBasicMaterial color="#fef08a" />
              </mesh>
            );
          })}
        </group>
      </group>

      <group position={[1.35, 0, -0.5]}>
        <mesh ref={caddieShadowRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
          <circleGeometry args={[0.28, 16]} />
          <meshBasicMaterial color="#14532d" transparent opacity={0.35} />
        </mesh>

        <group ref={caddieRef} position={[0, 1.25, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.42, 0.5, 0.3]} />
            <meshStandardMaterial color="#f5d0c5" roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.27, 0]}>
            <boxGeometry args={[0.38, 0.06, 0.26]} />
            <meshStandardMaterial color="#e7b8aa" roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.33, 0]}>
            <torusGeometry args={[0.06, 0.015, 8, 16, Math.PI]} />
            <meshStandardMaterial color="#92400e" />
          </mesh>
          <mesh position={[-0.08, 0.08, 0.155]}>
            <sphereGeometry args={[0.022, 8, 8]} />
            <meshBasicMaterial color="#3f2e26" />
          </mesh>
          <mesh position={[0.08, 0.08, 0.155]}>
            <sphereGeometry args={[0.022, 8, 8]} />
            <meshBasicMaterial color="#3f2e26" />
          </mesh>
          <mesh position={[0, 0.04, 0.155]}>
            <boxGeometry args={[0.05, 0.02, 0.01]} />
            <meshBasicMaterial color="#3f2e26" />
          </mesh>
        </group>
      </group>
    </group>
  );
}
