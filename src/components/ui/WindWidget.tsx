import { Info, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { soundManager } from '../../audio/soundEffects';
import { useGameStore } from '../../stores/gameStore';

export function WindWidget() {
  const wind = useGameStore((s) => s.wind);
  const aimAngleRad = useGameStore((s) => s.aimAngleRad);
  const isPaused = useGameStore((s) => s.isPaused);
  const isMuted = useGameStore((s) => s.isMuted);
  const togglePause = useGameStore((s) => s.togglePause);
  const toggleInfo = useGameStore((s) => s.toggleInfo);
  const toggleMute = useGameStore((s) => s.toggleMute);

  const relDeg = ((wind.angleRad - aimAngleRad) * 180) / Math.PI;

  return (
    <div className="pointer-events-auto flex flex-col items-end gap-2">
      <div className="flex items-center gap-2">
        <button
          onClick={() => {
            toggleMute();
          }}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-800/75 text-white shadow-lg border-2 border-white/80 hover:scale-105 active:scale-95 transition"
          title={isMuted ? 'เปิดเสียง' : 'ปิดเสียง'}
        >
          {isMuted ? <VolumeX className="h-5 w-5 text-rose-300" /> : <Volume2 className="h-5 w-5 text-emerald-300" />}
        </button>

        <button
          onClick={() => {
            soundManager.playClick();
            toggleInfo();
          }}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-b from-sky-400 to-blue-600 text-white shadow-lg border-2 border-white hover:scale-105 active:scale-95 transition"
          title="วิธีเล่น / Info"
        >
          <Info className="h-5 w-5" />
        </button>

        <div className="flex flex-col items-center rounded-xl bg-slate-900/55 px-3 py-1.5 backdrop-blur-sm border border-white/25 shadow-lg">
          <div
            className="flex h-9 w-9 items-center justify-center transition-transform duration-300"
            style={{ transform: `rotate(${relDeg}deg)` }}
          >
            <svg viewBox="0 0 36 36" className="h-8 w-8 drop-shadow">
              <polygon
                points="18,3 28,29 18,23 8,29"
                fill="#fb923c"
                stroke="#fff7ed"
                strokeWidth="2"
              />
            </svg>
          </div>
          <span className="text-xs font-extrabold text-amber-200 drop-shadow">
            {wind.speed.toFixed(1)}m/s
          </span>
        </div>

        <button
          onClick={() => {
            soundManager.playClick();
            togglePause();
          }}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-700/80 text-white shadow-lg border-2 border-white/80 hover:scale-105 active:scale-95 transition"
          title="หยุดชั่วคราว / Pause"
        >
          {isPaused ? <Play className="h-5 w-5" /> : <Pause className="h-5 w-5" />}
        </button>
      </div>
    </div>
  );
}
