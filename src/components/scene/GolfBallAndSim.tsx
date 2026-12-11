import { Line } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { soundManager } from '../../audio/soundEffects';
import {
  BallSimState,
  ShotParams,
  computeInitialVelocity,
  computeTrajectoryPreview,
  stepBallPhysics,
} from '../../physics/golfPhysics';
import { HOLE_POSITION } from '../../physics/courseTerrain';
import { useGameStore } from '../../stores/gameStore';

function CupCelebrationParticles({ active }: { active: boolean }) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const count = 24;
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const seeds = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        angle: (i / count) * Math.PI * 2,
        speed: 1.5 + (i % 4) * 0.6,
        height: 1.8 + (i % 3) * 0.8,
      })),
    []
  );

  useFrame(({ clock }) => {
    if (!active || !meshRef.current) return;
    const t = clock.getElapsedTime() % 2.2;
    seeds.forEach((s, i) => {
      const r = s.speed * t;
      const y = s.height * t - 2.2 * t * t;
      dummy.position.set(
        HOLE_POSITION.x + Math.cos(s.angle) * r,
        HOLE_POSITION.y + Math.max(0.05, y),
        HOLE_POSITION.z + Math.sin(s.angle) * r
      );
      const scale = Math.max(0.01, 1 - t / 2.2);
      dummy.scale.setScalar(scale);
      dummy.updateMatrix();
      meshRef.current!.setMatrixAt(i, dummy.matrix);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  if (!active) return null;

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <octahedronGeometry args={[0.09, 0]} />
      <meshBasicMaterial color="#fde047" />
    </instancedMesh>
  );
}

export function GolfBallAndSim() {
  const ballPos = useGameStore((s) => s.ballPos);
  const swingPhase = useGameStore((s) => s.swingPhase);
  const trail = useGameStore((s) => s.trail);
  const lastShotPangya = useGameStore((s) => s.lastShotPangya);
  const skillActive = useGameStore((s) => s.skillActive);
  const aimAngleRad = useGameStore((s) => s.aimAngleRad);
  const club = useGameStore((s) => s.club);
  const spin = useGameStore((s) => s.spin);
  const cupped = useGameStore((s) => s.cupped);

  const tickGauge = useGameStore((s) => s.tickGauge);
  const updateBallPosition = useGameStore((s) => s.updateBallPosition);
  const onBallStopped = useGameStore((s) => s.onBallStopped);

  const ballMeshRef = useRef<THREE.Mesh>(null);
  const simRef = useRef<BallSimState | null>(null);
  const shotParamsRef = useRef<ShotParams | null>(null);

  useEffect(() => {
    if (swingPhase === 'flight') {
      const s = useGameStore.getState();
      const params: ShotParams = {
        club: s.club,
        powerRatio: s.gaugePower,
        accuracyOffset: s.gaugeImpact,
        isPangya: s.lastShotPangya,
        aimAngleRad: s.aimAngleRad,
        spin: s.spin,
        wind: s.wind,
        skillActive: s.skillActive,
      };
      shotParamsRef.current = params;
      simRef.current = {
        position: new THREE.Vector3(s.ballPos[0], s.ballPos[1], s.ballPos[2]),
        velocity: computeInitialVelocity(params),
        isMoving: true,
        isAirborne: !s.club.isPutter,
        cupped: false,
        outOfBounds: false,
        trail: [new THREE.Vector3(s.ballPos[0], s.ballPos[1], s.ballPos[2])],
      };
    }
  }, [swingPhase]);

  useFrame((_, dt) => {
    const s = useGameStore.getState();
    if (s.isPaused) return;

    if (s.swingPhase === 'power' || s.swingPhase === 'impact') {
      tickGauge(dt);
    } else if (s.swingPhase === 'flight' && simRef.current && shotParamsRef.current) {
      stepBallPhysics(simRef.current, shotParamsRef.current, dt);
      updateBallPosition(simRef.current.position, simRef.current.trail);

      if (!simRef.current.isMoving) {
        if (simRef.current.cupped) {
          soundManager.playCupIn();
        }
        onBallStopped(
          simRef.current.position,
          simRef.current.cupped,
          simRef.current.outOfBounds
        );
        simRef.current = null;
      }
    }
  });

  const aimLinePoints = useMemo(() => {
    if (swingPhase === 'flight' || cupped) return [];
    return computeTrajectoryPreview(ballPos, club, aimAngleRad, spin, skillActive);
  }, [ballPos, club, aimAngleRad, spin, skillActive, swingPhase, cupped]);

  const landingPoint =
    aimLinePoints.length > 0 ? aimLinePoints[aimLinePoints.length - 1] : null;

  return (
    <group>
      <mesh ref={ballMeshRef} position={ballPos} castShadow>
        <sphereGeometry args={[0.06, 16, 16]} />
        <meshStandardMaterial
          color={skillActive || lastShotPangya ? '#fef08a' : '#ffffff'}
          emissive={
            swingPhase === 'flight' && (lastShotPangya || skillActive)
              ? '#f97316'
              : '#4ade80'
          }
          emissiveIntensity={
            swingPhase === 'flight' && (lastShotPangya || skillActive) ? 1.2 : 0.15
          }
          roughness={0.25}
        />
      </mesh>

      {aimLinePoints.length > 1 && (
        <Line
          points={aimLinePoints}
          color={skillActive ? '#fbbf24' : '#e0f2fe'}
          lineWidth={skillActive ? 2.4 : 1.6}
          dashed
          dashSize={0.5}
          gapSize={0.3}
          transparent
          opacity={0.78}
        />
      )}

      {landingPoint && !club.isPutter && (
        <mesh
          position={[landingPoint[0], landingPoint[1] + 0.04, landingPoint[2]]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <ringGeometry args={[0.35, 0.5, 24]} />
          <meshBasicMaterial
            color={skillActive ? '#facc15' : '#38bdf8'}
            transparent
            opacity={0.75}
          />
        </mesh>
      )}

      {trail.length > 1 && (
        <>
          <Line
            points={trail}
            color={lastShotPangya || skillActive ? '#fb923c' : '#bae6fd'}
            lineWidth={lastShotPangya || skillActive ? 4 : 2}
            transparent
            opacity={0.9}
          />
          {(lastShotPangya || skillActive) &&
            trail.slice(-14).map((pt, i) => (
              <mesh key={i} position={pt}>
                <sphereGeometry args={[0.04 + (i / 14) * 0.05, 8, 8]} />
                <meshBasicMaterial
                  color={i % 2 === 0 ? '#f97316' : '#fde047'}
                  transparent
                  opacity={0.35 + (i / 14) * 0.5}
                />
              </mesh>
            ))}
        </>
      )}

      <CupCelebrationParticles active={cupped} />
    </group>
  );
}
