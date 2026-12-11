import * as THREE from 'three';
import { create } from 'zustand';
import { CLUBS, ClubSpec, selectBestClub } from '../data/clubs';
import {
  HOLE_POSITION,
  SurfaceType,
  TEE_POSITION,
  getSurfaceType,
  getTerrainHeight,
} from '../physics/courseTerrain';

export type SwingPhase = 'idle' | 'power' | 'impact' | 'animating' | 'flight';
export type CameraMode = 'address' | 'drone' | 'follow';

interface GameState {
  ballPos: [number, number, number];
  lastSafePos: [number, number, number];
  surface: SurfaceType;
  strokes: number;
  ptScore: number;
  maxPtScore: number;
  cupped: boolean;
  trail: [number, number, number][];

  club: ClubSpec;
  aimAngleRad: number;
  spin: { x: number; y: number };
  wind: { speed: number; angleRad: number };

  swingPhase: SwingPhase;
  gaugePower: number;
  gaugeImpact: number;
  lastShotPangya: boolean;
  lastShotMessage: string | null;

  skillGauge: number;
  skillActive: boolean;
  showSlopeGrid: boolean;
  cameraMode: CameraMode;
  isPaused: boolean;
  showInfo: boolean;
  isMuted: boolean;

  setAimAngle: (angle: number) => void;
  rotateAim: (delta: number) => void;
  setClub: (clubId: string) => void;
  setSpin: (x: number, y: number) => void;
  toggleSlopeGrid: () => void;
  toggleDroneCamera: () => void;
  setCameraMode: (mode: CameraMode) => void;
  toggleSkill: () => void;
  togglePause: () => void;
  toggleInfo: () => void;
  toggleMute: () => void;

  handleSwingClick: () => void;
  tickGauge: (dt: number) => void;
  finishSwingAnim: () => void;
  updateBallPosition: (pos: THREE.Vector3, trail: THREE.Vector3[]) => void;
  onBallStopped: (pos: THREE.Vector3, cupped: boolean, ob: boolean) => void;

  resetHole: () => void;
  jumpToGreenPutt: () => void;
}

function initialAimToHole(from: [number, number, number]): number {
  const dx = HOLE_POSITION.x - from[0];
  const dz = HOLE_POSITION.z - from[2];
  return Math.atan2(dx, -dz);
}

const START_POS: [number, number, number] = [TEE_POSITION.x, TEE_POSITION.y + 0.06, TEE_POSITION.z];

export const useGameStore = create<GameState>((set, get) => ({
  ballPos: START_POS,
  lastSafePos: START_POS,
  surface: 'tee',
  strokes: 0,
  ptScore: 1790,
  maxPtScore: 8000,
  cupped: false,
  trail: [],

  club: CLUBS[0],
  aimAngleRad: initialAimToHole(START_POS),
  spin: { x: 0, y: 0 },
  wind: { speed: 3.2, angleRad: 0.7 },

  swingPhase: 'idle',
  gaugePower: 0,
  gaugeImpact: 0,
  lastShotPangya: false,
  lastShotMessage: null,

  skillGauge: 85,
  skillActive: false,
  showSlopeGrid: true,
  cameraMode: 'address',
  isPaused: false,
  showInfo: false,
  isMuted: false,

  setAimAngle: (angle) => set({ aimAngleRad: angle }),
  rotateAim: (delta) => set((s) => ({ aimAngleRad: s.aimAngleRad + delta })),
  setClub: (clubId) => {
    const found = CLUBS.find((c) => c.id === clubId);
    if (found) set({ club: found });
  },
  setSpin: (x, y) =>
    set({
      spin: {
        x: THREE.MathUtils.clamp(x, -1, 1),
        y: THREE.MathUtils.clamp(y, -1, 1),
      },
    }),
  toggleSlopeGrid: () => set((s) => ({ showSlopeGrid: !s.showSlopeGrid })),
  toggleDroneCamera: () =>
    set((s) => ({
      cameraMode: s.cameraMode === 'drone' ? 'address' : 'drone',
    })),
  setCameraMode: (mode) => set({ cameraMode: mode }),
  toggleSkill: () =>
    set((s) => {
      if (s.skillGauge < 50 && !s.skillActive) return s;
      return { skillActive: !s.skillActive };
    }),
  togglePause: () => set((s) => ({ isPaused: !s.isPaused })),
  toggleInfo: () => set((s) => ({ showInfo: !s.showInfo })),
  toggleMute: () => set((s) => ({ isMuted: !s.isMuted })),

  handleSwingClick: () => {
    const { swingPhase, cupped, isPaused } = get();
    if (cupped || isPaused) return;

    if (swingPhase === 'idle') {
      set({
        swingPhase: 'power',
        gaugePower: 0,
        gaugeImpact: 0,
        lastShotMessage: null,
        cameraMode: 'address',
      });
    } else if (swingPhase === 'power') {
      set({
        swingPhase: 'impact',
        gaugeImpact: 1.0,
      });
    } else if (swingPhase === 'impact') {
      const { gaugeImpact, skillActive, club } = get();
      const isPangya = Math.abs(gaugeImpact) <= (skillActive ? 0.18 : 0.115);
      const msg = isPangya
        ? skillActive && !club.isPutter
          ? 'TOMAHAWK PANGYA!'
          : 'PANGYA!'
        : Math.abs(gaugeImpact) <= 0.28
        ? 'NICE SHOT!'
        : 'MISS!';

      set((s) => ({
        swingPhase: 'animating',
        lastShotPangya: isPangya,
        lastShotMessage: msg,
        strokes: s.strokes + 1,
        ptScore: Math.min(s.maxPtScore, s.ptScore + (isPangya ? 250 : 80)),
        skillGauge: isPangya ? Math.min(100, s.skillGauge + 25) : s.skillGauge,
      }));
    }
  },

  tickGauge: (dt) => {
    const { swingPhase, gaugePower, gaugeImpact } = get();
    if (swingPhase === 'power') {
      const next = gaugePower + dt * 0.72;
      if (next >= 1.0) {
        set({ gaugePower: 1.0, swingPhase: 'impact', gaugeImpact: 1.0 });
      } else {
        set({ gaugePower: next });
      }
    } else if (swingPhase === 'impact') {
      const next = gaugeImpact - dt * 1.05;
      if (next <= -1.0) {
        set((s) => ({
          gaugeImpact: -1.0,
          swingPhase: 'animating',
          lastShotPangya: false,
          lastShotMessage: 'MISS!',
          strokes: s.strokes + 1,
        }));
      } else {
        set({ gaugeImpact: next });
      }
    }
  },

  finishSwingAnim: () => {
    set({ swingPhase: 'flight', cameraMode: 'follow' });
  },

  updateBallPosition: (pos, trail) => {
    set({
      ballPos: [pos.x, pos.y, pos.z],
      trail: trail.map((p) => [p.x, p.y, p.z]),
    });
  },

  onBallStopped: (pos, cupped, ob) => {
    if (cupped) {
      set((s) => ({
        ballPos: [pos.x, pos.y, pos.z],
        cupped: true,
        swingPhase: 'idle',
        cameraMode: 'address',
        skillActive: false,
        lastShotMessage: 'CUP IN!',
        ptScore: Math.min(s.maxPtScore, s.ptScore + 500),
      }));
      return;
    }

    if (ob) {
      const safe = get().lastSafePos;
      const surface = getSurfaceType(safe[0], safe[2]);
      const dist = Math.hypot(HOLE_POSITION.x - safe[0], HOLE_POSITION.z - safe[2]);
      set((s) => ({
        ballPos: safe,
        surface,
        strokes: s.strokes + 1,
        swingPhase: 'idle',
        cameraMode: 'address',
        skillActive: false,
        lastShotMessage: 'OUT OF BOUNDS (+1)',
        aimAngleRad: initialAimToHole(safe),
        club: selectBestClub(dist, surface),
      }));
      return;
    }

    const nextPos: [number, number, number] = [pos.x, pos.y, pos.z];
    const surface = getSurfaceType(pos.x, pos.z);
    const dist = Math.hypot(HOLE_POSITION.x - pos.x, HOLE_POSITION.z - pos.z);
    set((s) => ({
      ballPos: nextPos,
      lastSafePos: nextPos,
      surface,
      swingPhase: 'idle',
      cameraMode: 'address',
      skillActive: s.skillActive ? false : s.skillActive,
      skillGauge: s.skillActive ? Math.max(0, s.skillGauge - 50) : s.skillGauge,
      aimAngleRad: initialAimToHole(nextPos),
      club: selectBestClub(dist, surface),
      wind: {
        speed: Number((1.5 + Math.random() * 4.5).toFixed(1)),
        angleRad: s.wind.angleRad + (Math.random() - 0.5) * 0.6,
      },
    }));
  },

  resetHole: () => {
    set({
      ballPos: START_POS,
      lastSafePos: START_POS,
      surface: 'tee',
      strokes: 0,
      cupped: false,
      trail: [],
      club: CLUBS[0],
      aimAngleRad: initialAimToHole(START_POS),
      spin: { x: 0, y: 0 },
      swingPhase: 'idle',
      gaugePower: 0,
      gaugeImpact: 0,
      lastShotPangya: false,
      lastShotMessage: null,
      skillActive: false,
      cameraMode: 'address',
    });
  },

  jumpToGreenPutt: () => {
    const px = -0.3;
    const pz = -45.97;
    const py = getTerrainHeight(px, pz) + 0.06;
    const greenPos: [number, number, number] = [px, py, pz];
    set({
      ballPos: greenPos,
      lastSafePos: greenPos,
      surface: 'green',
      cupped: false,
      trail: [],
      club: CLUBS.find((c) => c.id === 'PT')!,
      aimAngleRad: initialAimToHole(greenPos),
      spin: { x: 0, y: 0 },
      swingPhase: 'idle',
      gaugePower: 0,
      gaugeImpact: 0,
      lastShotMessage: null,
      cameraMode: 'address',
    });
  },
}));
