import { soundManager } from '../../audio/soundEffects';
import { useGameStore } from '../../stores/gameStore';

export function SkillButton() {
  const skillGauge = useGameStore((s) => s.skillGauge);
  const skillActive = useGameStore((s) => s.skillActive);
  const toggleSkill = useGameStore((s) => s.toggleSkill);

  const canActivate = skillGauge >= 50 || skillActive;
  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - skillGauge / 100);

  return (
    <div className="pointer-events-auto relative flex items-center justify-center">
      <svg className="h-24 w-24 -rotate-90 drop-shadow-lg" viewBox="0 0 96 96">
        <circle
          cx="48"
          cy="48"
          r={radius}
          fill="none"
          stroke="rgba(15,23,42,0.55)"
          strokeWidth="7"
        />
        <circle
          cx="48"
          cy="48"
          r={radius}
          fill="none"
          stroke={skillActive ? '#facc15' : '#8b5cf6'}
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          className="transition-all duration-300"
        />
      </svg>

      <button
        onClick={() => {
          soundManager.playClick();
          toggleSkill();
        }}
        disabled={!canActivate}
        className={`absolute flex h-16 w-16 items-center justify-center rounded-full border-2 font-black italic tracking-wider shadow-xl transition ${
          skillActive
            ? 'border-yellow-200 bg-gradient-to-b from-amber-400 to-orange-600 text-white scale-105 animate-pulse'
            : canActivate
            ? 'border-emerald-200 bg-gradient-to-b from-emerald-500 to-teal-800 text-white hover:scale-105 active:scale-95'
            : 'border-slate-400 bg-slate-700/75 text-slate-300 cursor-not-allowed'
        }`}
      >
        <span className="text-xs drop-shadow">SKILL</span>
      </button>
    </div>
  );
}
