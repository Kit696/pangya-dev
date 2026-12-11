import { Sky } from '@react-three/drei';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useRef } from 'react';
import * as THREE from 'three';
import { HOLE_POSITION } from '../../physics/courseTerrain';
import { useGameStore } from '../../stores/gameStore';
import { BackgroundProps } from './BackgroundProps';
import { CharacterAndCaddie } from './CharacterAndCaddie';
import { GolfBallAndSim } from './GolfBallAndSim';
import { GreenTerrain } from './GreenTerrain';
import { PinFlag } from './PinFlag';
import { SlopeGrid } from './SlopeGrid';

function CameraController() {
  const { camera } = useThree();
  const targetPos = useRef(new THREE.Vector3());
  const lookAtPos = useRef(new THREE.Vector3());

  useFrame((_, dt) => {
    const s = useGameStore.getState();
    const [bx, by, bz] = s.ballPos;
    const angle = s.aimAngleRad;
    const dirX = Math.sin(angle);
    const dirZ = -Math.cos(angle);

    if (s.cameraMode === 'drone') {
      targetPos.current.set(
        (bx + HOLE_POSITION.x) * 0.5 + 8,
        Math.max(by, HOLE_POSITION.y) + 16,
        (bz + HOLE_POSITION.z) * 0.5 + 14
      );
      lookAtPos.current.set(
        (bx + HOLE_POSITION.x) * 0.5,
        HOLE_POSITION.y,
        (bz + HOLE_POSITION.z) * 0.5
      );
    } else if (s.cameraMode === 'follow' && s.swingPhase === 'flight') {
      targetPos.current.set(bx - dirX * 4.5, by + 2.4, bz - dirZ * 4.5);
      lookAtPos.current.set(bx + dirX * 2, by + 0.3, bz + dirZ * 2);
    } else {
      const camDist = s.surface === 'green' ? 3.8 : 5.2;
      const camHeight = s.surface === 'green' ? 1.85 : 2.35;
      targetPos.current.set(
        bx - dirX * camDist,
        by + camHeight,
        bz - dirZ * camDist
      );
      lookAtPos.current.set(
        bx + dirX * 5.5,
        by + 0.65,
        bz + dirZ * 5.5
      );
    }

    camera.position.lerp(targetPos.current, Math.min(1, dt * 6));
    camera.lookAt(lookAtPos.current);
  });

  return null;
}

export function GolfScene() {
  return (
    <Canvas
      shadows
      camera={{ fov: 50, near: 0.1, far: 300, position: [0, 4, 70] }}
      className="w-full h-full"
    >
      <Sky sunPosition={[40, 50, -30]} turbidity={4} rayleigh={1.2} />
      <ambientLight intensity={0.75} color="#fff7ed" />
      <directionalLight
        position={[25, 38, 20]}
        intensity={1.35}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-60}
        shadow-camera-right={60}
        shadow-camera-top={80}
        shadow-camera-bottom={-80}
      />

      <CameraController />
      <GreenTerrain />
      <SlopeGrid />
      <PinFlag />
      <CharacterAndCaddie />
      <GolfBallAndSim />
      <BackgroundProps />
    </Canvas>
  );
}
