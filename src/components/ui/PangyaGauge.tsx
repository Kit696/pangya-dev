import { soundManager } from '../../audio/soundEffects';
import { HOLE_POSITION } from '../../physics/courseTerrain';
import { useGameStore } from '../../stores/gameStore';

export function PangyaGauge() {
  const swingPhase = useGameStore((s) => s.swingPhase);
  const gaugePower = useGameStore((s) => s.gaugePower);
  const gaugeImpact = useGameStore((s) => s.gaugeImpact);
  const club = useGameStore((s) => s.club);
  const ballPos = useGameStore((s) => s.ballPos);
  const skillActive = useGameStore((s) => s.skillActive);
  const handleSwingClick = useGameStore((s) => s.handleSwingClick);

  const distToPin = Math.hypot(HOLE_POSITION.x - ballPos[0], HOLE_POSITION.z - ballPos[2]);
  const recommendedRatio = Math.min(0.95, Math.max(0.1, distToPin / club.maxDistance));

  const powerFillPct = gaugePower * 85;
  const needleLeftPct =
    swingPhase === 'idle'
      ? 92.5
      : swingPhase === 'power'
      ? gaugePower * 85
      : 92.5 - gaugeImpact * 7.5;

  const actionLabel =
    swingPhase === 'idle'
      ? 'คลิกหรือกด SPACE เพื่อเริ่มตี'
      : swingPhase === 'power'
      ? 'คลิกกำหนดความแรง!'
      : swingPhase === 'impact'
      ? 'คลิกให้ตรง PANGYA!'
      : 'กำลังตี...';

  return (
    <div className="pointer-events-auto flex flex-col items-center gap-1.5 w-[min(560px,78vw)]">
      <div className="rounded-full bg-black/55 px-3 py-0.5 text-[11px] font-bold text-white border border-white/20 backdrop-blur-sm">
        {actionLabel}
      </div>

      <div
        onClick={() => {
          soundManager.playClick();
          handleSwingClick();
        }}
        className="relative h-9 w-full cursor-pointer rounded-xl border-2 border-cyan-200 bg-slate-900/75 shadow-2xl overflow-visible select-none"
      >
        <div
          className="absolute -top-6 z-20 -translate-x-1/2 flex flex-col items-center pointer-events-none"
          style={{ left: `${recommendedRatio * 85}%` }}
        >
          <div className="flex h-5 w-5 items-center justify-center rounded-full bg-white shadow border border-slate-300">
            <span className="text-[10px]">🚩</span>
          </div>
          <div className="h-2 w-0.5 bg-white" />
        </div>

        <div
          className="absolute -top-11 z-20 -translate-x-1/2 flex flex-col items-center pointer-events-none"
          style={{ left: '92.5%' }}
        >
          <div className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-600 border-2 border-white shadow text-[11px]">
            🎩
          </div>
          <div className="-mt-1 rounded-full bg-white px-2 py-0.5 text-[10px] font-black tracking-tight text-purple-800 shadow border border-purple-400">
            PANGYA
          </div>
        </div>

        <div className="relative h-full w-full overflow-hidden rounded-[10px] flex">
          <div className="relative h-full w-[85%] bg-emerald-950/60 border-r-2 border-white/50">
            <div
              className="h-full bg-gradient-to-r from-cyan-400 to-sky-300 transition-none"
              style={{ width: `${(powerFillPct / 85) * 100}%` }}
            />
            <div className="absolute inset-0 flex">
              {Array.from({ length: 10 }).map((_, idx) => (
                <div
                  key={idx}
                  className="flex-1 border-r border-white/25 flex items-center justify-center"
                >
                  <div className="h-1 w-1 rounded-full bg-white/60" />
                </div>
              ))}
            </div>
          </div>

          <div className="relative h-full w-[15%] bg-gradient-to-r from-orange-500 via-rose-500 to-orange-500 flex items-center justify-center">
            <div
              className={`h-full ${
                skillActive ? 'w-[34%]' : 'w-[22%]'
              } bg-yellow-300/90 shadow-[0_0_8px_#fde047]`}
            />
          </div>
        </div>

        <div
          className="absolute top-0 bottom-0 z-30 w-1.5 -translate-x-1/2 rounded-full bg-yellow-300 ring-2 ring-slate-900 shadow-[0_0_8px_#fde047]"
          style={{ left: `${Math.max(0, Math.min(100, needleLeftPct))}%` }}
        />
      </div>

      <div className="flex w-full justify-between px-1 text-[11px] font-extrabold text-white drop-shadow">
        <span>{club.maxDistance}m</span>
        <span>{(club.maxDistance * 0.5).toFixed(1)}m</span>
        <span className="text-yellow-300">{club.shortName}</span>
      </div>
    </div>
  );
}
