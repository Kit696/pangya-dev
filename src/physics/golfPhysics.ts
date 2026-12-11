import * as THREE from 'three';
import { ClubSpec } from '../data/clubs';
import {
  CUP_RADIUS,
  HOLE_POSITION,
  getSurfaceNormal,
  getSurfaceProperties,
  getSurfaceType,
  getTerrainHeight,
} from './courseTerrain';

export interface ShotParams {
  club: ClubSpec;
  powerRatio: number;
  accuracyOffset: number;
  isPangya: boolean;
  aimAngleRad: number;
  spin: { x: number; y: number };
  wind: { speed: number; angleRad: number };
  skillActive: boolean;
}

export interface BallSimState {
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  isMoving: boolean;
  isAirborne: boolean;
  cupped: boolean;
  outOfBounds: boolean;
  trail: THREE.Vector3[];
}

export function computeInitialVelocity(params: ShotParams): THREE.Vector3 {
  const { club, powerRatio, accuracyOffset, isPangya, aimAngleRad, skillActive } = params;

  const hookSliceAngle = isPangya ? 0 : accuracyOffset * (club.isPutter ? 0.035 : 0.12);
  const finalAngle = aimAngleRad + hookSliceAngle;

  const dirX = Math.sin(finalAngle);
  const dirZ = -Math.cos(finalAngle);

  const pangyaBonus = isPangya ? (skillActive ? 1.1 : 1.04) : 1.0;

  if (club.isPutter) {
    const targetDist = club.maxDistance * Math.max(0.05, powerRatio) * (isPangya ? 1.02 : 0.96);
    const speed = Math.sqrt(2 * 0.65 * targetDist);
    return new THREE.Vector3(dirX * speed, 0, dirZ * speed);
  }

  const g = 9.81;
  const isTomahawk = skillActive && isPangya;
  const effectiveLoft = isTomahawk ? Math.min(62, club.loftDeg + 14) : club.loftDeg;
  const loftRad = THREE.MathUtils.degToRad(effectiveLoft);
  const idealSpeed = Math.sqrt((club.maxDistance * 0.82 * g) / Math.max(0.25, Math.sin(2 * loftRad)));
  const launchSpeed = idealSpeed * Math.max(0.15, powerRatio) * pangyaBonus;

  const horizontalSpeed = launchSpeed * Math.cos(loftRad);
  const verticalSpeed = launchSpeed * Math.sin(loftRad);

  return new THREE.Vector3(dirX * horizontalSpeed, verticalSpeed, dirZ * horizontalSpeed);
}

export function computeTrajectoryPreview(
  startPos: [number, number, number],
  club: ClubSpec,
  aimAngleRad: number,
  spin: { x: number; y: number },
  skillActive: boolean
): [number, number, number][] {
  const pts: [number, number, number][] = [];
  if (club.isPutter) {
    const previewDist = Math.min(10, club.maxDistance * 0.65);
    for (let i = 0; i <= 14; i++) {
      const d = (i / 14) * previewDist;
      const px = startPos[0] + Math.sin(aimAngleRad) * d;
      const pz = startPos[2] - Math.cos(aimAngleRad) * d;
      pts.push([px, getTerrainHeight(px, pz) + 0.05, pz]);
    }
    return pts;
  }

  const vel = computeInitialVelocity({
    club,
    powerRatio: 0.8,
    accuracyOffset: 0,
    isPangya: true,
    aimAngleRad,
    spin,
    wind: { speed: 0, angleRad: 0 },
    skillActive,
  });
  const pos = new THREE.Vector3(startPos[0], startPos[1], startPos[2]);
  const dt = 0.09;
  const g = 9.81;

  pts.push([pos.x, pos.y, pos.z]);
  for (let step = 0; step < 36; step++) {
    const forward = new THREE.Vector3(vel.x, 0, vel.z);
    if (forward.lengthSq() > 0.1) {
      forward.normalize();
      const right = new THREE.Vector3(-forward.z, 0, forward.x);
      vel.addScaledVector(right, spin.x * club.spinFactor * 3.2 * dt);
    }
    vel.x -= vel.x * 0.045 * dt;
    vel.z -= vel.z * 0.045 * dt;
    vel.y -= g * dt;
    pos.addScaledVector(vel, dt);
    const ty = getTerrainHeight(pos.x, pos.z);
    pts.push([pos.x, Math.max(pos.y, ty + 0.05), pos.z]);
    if (pos.y <= ty + 0.06 && step > 2) break;
  }
  return pts;
}

export function stepBallPhysics(
  state: BallSimState,
  params: ShotParams,
  dt: number
): void {
  if (!state.isMoving || state.cupped) return;

  const g = 9.81;
  const subSteps = 4;
  const subDt = Math.min(dt, 0.05) / subSteps;

  for (let i = 0; i < subSteps; i++) {
    const pos = state.position;
    const vel = state.velocity;

    const terrainY = getTerrainHeight(pos.x, pos.z);
    const surface = getSurfaceType(pos.x, pos.z);
    const props = getSurfaceProperties(surface);

    if (surface === 'ob') {
      state.outOfBounds = true;
      state.isMoving = false;
      return;
    }

    const ballRadius = 0.06;
    const groundY = terrainY + ballRadius;

    if (pos.y > groundY + 0.02 || vel.y > 0.2) {
      state.isAirborne = true;
      const windX = Math.sin(params.wind.angleRad) * params.wind.speed * params.club.windFactor * 0.38;
      const windZ = -Math.cos(params.wind.angleRad) * params.wind.speed * params.club.windFactor * 0.38;

      const drag = 0.045;
      vel.x += (windX - vel.x * drag) * subDt;
      vel.z += (windZ - vel.z * drag) * subDt;
      vel.y -= g * subDt;

      const forward = new THREE.Vector3(vel.x, 0, vel.z);
      if (forward.lengthSq() > 0.1) {
        forward.normalize();
        const right = new THREE.Vector3(-forward.z, 0, forward.x);
        const sideForce = params.spin.x * params.club.spinFactor * 3.2;
        vel.addScaledVector(right, sideForce * subDt);
      }

      pos.addScaledVector(vel, subDt);

      const newTerrainY = getTerrainHeight(pos.x, pos.z);
      if (pos.y <= newTerrainY + ballRadius) {
        pos.y = newTerrainY + ballRadius;
        const normal = getSurfaceNormal(pos.x, pos.z);

        if (params.skillActive && params.isPangya && !params.club.isPutter) {
          vel.x *= 0.22;
          vel.z *= 0.22;
          vel.y = 0;
          state.isAirborne = false;
        } else if (Math.abs(params.spin.y) > 0.05 && vel.y < -1.5) {
          const horiz = new THREE.Vector3(vel.x, 0, vel.z).normalize();
          vel.addScaledVector(horiz, params.spin.y * 3.5);
        }

        const vn = vel.dot(normal);
        if (vn < 0) {
          const bounce = props.restitution;
          vel.addScaledVector(normal, -(1 + bounce) * vn);
          vel.x *= props.friction;
          vel.z *= props.friction;
        }
        if (Math.abs(vel.y) < 0.85) {
          vel.y = 0;
          state.isAirborne = false;
        }
      }
    } else {
      state.isAirborne = false;
      pos.y = groundY;
      vel.y = 0;

      const normal = getSurfaceNormal(pos.x, pos.z);
      const slopeAccelX = normal.x * g * 0.85;
      const slopeAccelZ = normal.z * g * 0.85;

      vel.x += slopeAccelX * subDt;
      vel.z += slopeAccelZ * subDt;

      const speed = Math.hypot(vel.x, vel.z);
      if (speed > 0.001) {
        const decel = props.rollingDrag * subDt;
        const newSpeed = Math.max(0, speed - decel);
        const scale = newSpeed / speed;
        vel.x *= scale;
        vel.z *= scale;
      }

      pos.x += vel.x * subDt;
      pos.z += vel.z * subDt;
      pos.y = getTerrainHeight(pos.x, pos.z) + ballRadius;

      const distToHole = Math.hypot(pos.x - HOLE_POSITION.x, pos.z - HOLE_POSITION.z);
      const currentSpeed = Math.hypot(vel.x, vel.z);
      if (distToHole <= CUP_RADIUS && currentSpeed < 6.5) {
        pos.x = HOLE_POSITION.x;
        pos.z = HOLE_POSITION.z;
        pos.y = HOLE_POSITION.y - 0.08;
        vel.set(0, 0, 0);
        state.cupped = true;
        state.isMoving = false;
        return;
      }

      const slopeMag = Math.hypot(normal.x, normal.z);
      if (currentSpeed < 0.06 && slopeMag < 0.08) {
        vel.set(0, 0, 0);
        state.isMoving = false;
        return;
      }
    }
  }

  const last = state.trail[state.trail.length - 1];
  if (!last || last.distanceToSquared(state.position) > 0.15) {
    state.trail.push(state.position.clone());
    if (state.trail.length > 160) state.trail.shift();
  }
}
