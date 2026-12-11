import { useGameStore } from '../../stores/gameStore';

const AVATARS = [
  { name: 'Lucia', bg: 'from-slate-700 to-slate-900', hair: '#1e293b', border: 'border-sky-300' },
  { name: 'Kooh', bg: 'from-purple-300 to-indigo-400', hair: '#c084fc', border: 'border-pink-300' },
  { name: 'Hana', bg: 'from-sky-300 to-blue-500', hair: '#2563eb', border: 'border-cyan-300', active: true },
];

export function TopLeftBar() {
  const ptScore = useGameStore((s) => s.ptScore);
  const maxPtScore = useGameStore((s) => s.maxPtScore);
  const strokes = useGameStore((s) => s.strokes);
  const surface = useGameStore((s) => s.surface);

  return (
    <div className="pointer-events-none flex flex-col gap-2.5">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1">
          {[1, 2, 3, 5].map((num, idx) => (
            <div
              key={num}
              className={`flex h-6 w-6 items-center justify-center rounded text-xs font-extrabold shadow ${
                idx === 0
                  ? 'bg-emerald-400 text-slate-900 ring-2 ring-white'
                  : 'bg-teal-500/80 text-white'
              }`}
            >
              {num}
            </div>
          ))}
        </div>

        <div className="flex items-center gap-1.5 rounded-full bg-slate-900/55 px-3 py-0.5 backdrop-blur-sm border border-white/25">
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-cyan-400 text-[10px] font-black text-slate-900">
            PT
          </span>
          <span className="text-sm font-extrabold tracking-wide text-white drop-shadow">
            {ptScore}/{maxPtScore}
          </span>
        </div>

        <div className="rounded-full bg-black/45 px-2.5 py-0.5 text-xs font-bold text-amber-200 border border-white/15">
          Stroke: {strokes} | {surface.toUpperCase()}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        {AVATARS.map((av) => (
          <div
            key={av.name}
            className={`relative h-12 w-12 overflow-hidden rounded-lg border-2 ${av.border} bg-gradient-to-b ${av.bg} shadow-md ${
              av.active ? 'ring-2 ring-yellow-300 scale-105' : 'opacity-90'
            }`}
          >
            <svg viewBox="0 0 48 48" className="h-full w-full">
              <circle cx="24" cy="22" r="11" fill="#fde0c8" />
              <path d="M11 22 C11 10, 37 10, 37 22 L38 42 L10 42 Z" fill={av.hair} opacity="0.9" />
              <circle cx="24" cy="23" r="9.5" fill="#fde0c8" />
              <path d="M13 20 Q24 10 35 20 Q32 13 24 13 Q16 13 13 20 Z" fill={av.hair} />
              <circle cx="20" cy="24" r="1.6" fill="#1e293b" />
              <circle cx="28" cy="24" r="1.6" fill="#1e293b" />
              <path d="M22 28 Q24 30 26 28" stroke="#e11d48" strokeWidth="1.2" fill="none" />
            </svg>
          </div>
        ))}
      </div>
    </div>
  );
}
