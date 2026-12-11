import { Camera, Grid3X3 } from 'lucide-react';
import { soundManager } from '../../audio/soundEffects';
import { CLUBS } from '../../data/clubs';
import { useGameStore } from '../../stores/gameStore';

export function BallControl() {
  const spin = useGameStore((s) => s.spin);
  const setSpin = useGameStore((s) => s.setSpin);
  const club = useGameStore((s) => s.club);
  const setClub = useGameStore((s) => s.setClub);
  const showSlopeGrid = useGameStore((s) => s.showSlopeGrid);
  const toggleSlopeGrid = useGameStore((s) => s.toggleSlopeGrid);
  const cameraMode = useGameStore((s) => s.cameraMode);
  const toggleDroneCamera = useGameStore((s) => s.toggleDroneCamera);

  const cycleClub = (dir: number) => {
    const idx = CLUBS.findIndex((c) => c.id === club.id);
    const next = (idx + dir + CLUBS.length) % CLUBS.length;
    setClub(CLUBS[next].id);
  };

  const handleBallClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    soundManager.playClick();
    setSpin(nx, ny);
  };

  return (
    <div className="pointer-events-auto flex items-end gap-2.5">
      <div className="flex flex-col gap-2">
        <button
          onClick={() => {
            soundManager.playClick();
            toggleSlopeGrid();
          }}
          className={`flex h-10 w-10 items-center justify-center rounded-full border-2 shadow-lg transition hover:scale-105 ${
            showSlopeGrid
              ? 'border-emerald-200 bg-emerald-500 text-white'
              : 'border-white/70 bg-slate-800/75 text-slate-300'
          }`}
          title="เปิด/ปิด Slope Grid"
        >
          <Grid3X3 className="h-5 w-5" />
        </button>

        <button
          onClick={() => {
            soundManager.playClick();
            toggleDroneCamera();
          }}
          className={`flex h-10 w-10 items-center justify-center rounded-full border-2 shadow-lg transition hover:scale-105 ${
            cameraMode === 'drone'
              ? 'border-amber-200 bg-amber-500 text-white'
              : 'border-white/70 bg-slate-800/75 text-white'
          }`}
          title="มุมกล้อง Drone"
        >
          <Camera className="h-5 w-5" />
        </button>
      </div>

      <div className="relative flex flex-col items-center">
        <div className="mb-1 flex items-center gap-1 rounded-full bg-slate-900/75 px-2 py-0.5 border border-white/30 shadow">
          <button
            onClick={() => {
              soundManager.playClick();
              cycleClub(-1);
            }}
            className="px-1 text-xs font-bold text-cyan-300 hover:text-white"
          >
            ◀
          </button>
          <span className="min-w-[28px] text-center text-xs font-black text-lime-300">
            {club.shortName}
          </span>
          <button
            onClick={() => {
              soundManager.playClick();
              cycleClub(1);
            }}
            className="px-1 text-xs font-bold text-cyan-300 hover:text-white"
          >
            ▶
          </button>
        </div>

        <div
          onClick={handleBallClick}
          onDoubleClick={() => setSpin(0, 0)}
          title="คลิกเพื่อปรับจุดสปิน (ดับเบิลคลิกเพื่อรีเซ็ต)"
          className="relative h-24 w-24 cursor-crosshair rounded-full border-2 border-cyan-200 bg-[radial-gradient(circle_at_35%_30%,#ffffff,#e2e8f0_60%,#94a3b8)] shadow-2xl flex items-center justify-center overflow-hidden"
        >
          <div className="pointer-events-none text-[10px] font-black tracking-widest text-sky-500/70">
            PANGYA
          </div>

          <div
            className="pointer-events-none absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-rose-500 ring-2 ring-white shadow"
            style={{
              left: `${(spin.x * 0.4 + 0.5) * 100}%`,
              top: `${(-spin.y * 0.4 + 0.5) * 100}%`,
            }}
          />
        </div>
      </div>
    </div>
  );
}
