import { useEffect } from 'react';
import { soundManager } from '../../audio/soundEffects';
import { CLUBS } from '../../data/clubs';
import { useGameStore } from '../../stores/gameStore';
import { BallControl } from './BallControl';
import { PangyaGauge } from './PangyaGauge';
import { SkillButton } from './SkillButton';
import { TopLeftBar } from './TopLeftBar';
import { WindWidget } from './WindWidget';

export function GameHUD() {
  const swingPhase = useGameStore((s) => s.swingPhase);
  const lastShotMessage = useGameStore((s) => s.lastShotMessage);
  const cupped = useGameStore((s) => s.cupped);
  const strokes = useGameStore((s) => s.strokes);
  const ptScore = useGameStore((s) => s.ptScore);
  const isPaused = useGameStore((s) => s.isPaused);
  const showInfo = useGameStore((s) => s.showInfo);

  const rotateAim = useGameStore((s) => s.rotateAim);
  const handleSwingClick = useGameStore((s) => s.handleSwingClick);
  const resetHole = useGameStore((s) => s.resetHole);
  const jumpToGreenPutt = useGameStore((s) => s.jumpToGreenPutt);
  const togglePause = useGameStore((s) => s.togglePause);
  const toggleInfo = useGameStore((s) => s.toggleInfo);
  const setClub = useGameStore((s) => s.setClub);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const s = useGameStore.getState();
      if (e.code === 'Space') {
        e.preventDefault();
        soundManager.playClick();
        handleSwingClick();
      } else if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        if (s.swingPhase === 'idle') rotateAim(-0.04);
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        if (s.swingPhase === 'idle') rotateAim(0.04);
      } else if (e.code === 'ArrowUp' || e.code === 'KeyW') {
        if (s.swingPhase === 'idle') {
          const idx = CLUBS.findIndex((c) => c.id === s.club.id);
          setClub(CLUBS[(idx - 1 + CLUBS.length) % CLUBS.length].id);
        }
      } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        if (s.swingPhase === 'idle') {
          const idx = CLUBS.findIndex((c) => c.id === s.club.id);
          setClub(CLUBS[(idx + 1) % CLUBS.length].id);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleSwingClick, rotateAim, setClub]);

  return (
    <div className="pointer-events-none fixed inset-0 z-10 flex flex-col justify-between p-4">
      <div className="flex items-start justify-between">
        <TopLeftBar />
        <WindWidget />
      </div>

      {lastShotMessage && !cupped && (
        <div className="pointer-events-none self-center">
          <div
            className={`rounded-2xl px-6 py-2 text-2xl font-black italic tracking-wider shadow-2xl border-2 animate-bounce ${
              lastShotMessage.includes('PANGYA')
                ? 'border-yellow-200 bg-gradient-to-r from-orange-500 via-rose-500 to-amber-500 text-white'
                : lastShotMessage.includes('MISS') || lastShotMessage.includes('OUT')
                ? 'border-rose-200 bg-slate-900/85 text-rose-400'
                : 'border-cyan-200 bg-sky-600/85 text-white'
            }`}
          >
            {lastShotMessage}
          </div>
        </div>
      )}

      {swingPhase === 'idle' && !cupped && (
        <div className="pointer-events-none flex items-center justify-between px-2">
          <button
            onClick={() => rotateAim(-0.05)}
            className="pointer-events-auto flex h-11 w-11 items-center justify-center rounded-full bg-black/40 text-lg font-black text-white border border-white/30 hover:bg-black/60 active:scale-95 transition"
            title="เล็งซ้าย (A / ←)"
          >
            ◀
          </button>
          <button
            onClick={() => rotateAim(0.05)}
            className="pointer-events-auto flex h-11 w-11 items-center justify-center rounded-full bg-black/40 text-lg font-black text-white border border-white/30 hover:bg-black/60 active:scale-95 transition"
            title="เล็งขวา (D / →)"
          >
            ▶
          </button>
        </div>
      )}

      <div className="flex items-end justify-between gap-2">
        <SkillButton />
        <PangyaGauge />
        <BallControl />
      </div>

      {cupped && (
        <div className="pointer-events-auto fixed inset-0 z-30 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="w-[340px] rounded-2xl border-2 border-yellow-300 bg-gradient-to-b from-sky-900 to-slate-900 p-6 text-center text-white shadow-2xl">
            <div className="text-3xl font-black italic text-yellow-300 drop-shadow">
              CUP IN! ⛳
            </div>
            <p className="mt-2 text-sm text-sky-100">
              จบหลุมด้วยจำนวน <span className="font-bold text-amber-300">{strokes}</span> สโตรก
            </p>
            <p className="mt-1 text-sm text-emerald-300 font-bold">
              คะแนน PT รวม: {ptScore}
            </p>
            <div className="mt-5 flex flex-col gap-2">
              <button
                onClick={() => {
                  soundManager.playClick();
                  resetHole();
                }}
                className="rounded-xl bg-gradient-to-r from-emerald-400 to-teal-500 py-2.5 font-extrabold text-slate-900 shadow hover:brightness-110 transition"
              >
                เล่นใหม่ตั้งแต่ Tee Shot
              </button>
              <button
                onClick={() => {
                  soundManager.playClick();
                  jumpToGreenPutt();
                }}
                className="rounded-xl bg-white/15 py-2 text-sm font-bold text-white hover:bg-white/25 transition"
              >
                ซ้อมพัตต์บนกรีน (4.04m)
              </button>
            </div>
          </div>
        </div>
      )}

      {showInfo && (
        <div className="pointer-events-auto fixed inset-0 z-30 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="w-[380px] rounded-2xl border-2 border-cyan-300 bg-slate-900/95 p-5 text-white shadow-2xl">
            <h2 className="text-lg font-black text-cyan-300">วิธีเล่น Pangya 3D</h2>
            <ul className="mt-3 space-y-1.5 text-xs text-slate-200">
              <li>• <b>เล็งทิศทาง:</b> กดปุ่ม ◀ / ▶ หรือคีย์ A / D</li>
              <li>• <b>ตีลูก (3-Click):</b> กด <b>SPACE</b> หรือคลิกที่แถบพลังด้านล่าง 3 จังหวะ (เริ่ม → ความแรง → จุด PANGYA!)</li>
              <li>• <b>ปรับสปิน:</b> คลิกบนลูกกอล์ฟมุมล่างขวา (ดับเบิลคลิกเพื่อรีเซ็ต)</li>
              <li>• <b>เปลี่ยนไม้ / กล้อง / Grid:</b> ใช้ปุ่มมุมล่างขวา หรือ ↑ / ↓</li>
            </ul>
            <div className="mt-4 flex gap-2">
              <button
                onClick={() => {
                  soundManager.playClick();
                  jumpToGreenPutt();
                  toggleInfo();
                }}
                className="flex-1 rounded-lg bg-emerald-500 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400"
              >
                วาร์ปไปซ้อมพัตต์ (4.04m)
              </button>
              <button
                onClick={() => {
                  soundManager.playClick();
                  toggleInfo();
                }}
                className="flex-1 rounded-lg bg-slate-700 py-2 text-xs font-bold text-white hover:bg-slate-600"
              >
                ปิดหน้าต่าง
              </button>
            </div>
          </div>
        </div>
      )}

      {isPaused && (
        <div className="pointer-events-auto fixed inset-0 z-30 flex items-center justify-center bg-black/55 backdrop-blur-sm">
          <div className="w-[300px] rounded-2xl border-2 border-white/40 bg-slate-900/95 p-5 text-center text-white shadow-2xl">
            <h2 className="text-xl font-black text-white">PAUSED</h2>
            <div className="mt-4 flex flex-col gap-2">
              <button
                onClick={() => {
                  soundManager.playClick();
                  togglePause();
                }}
                className="rounded-xl bg-sky-500 py-2 font-bold text-white hover:bg-sky-400"
              >
                เล่นต่อ
              </button>
              <button
                onClick={() => {
                  soundManager.playClick();
                  jumpToGreenPutt();
                  togglePause();
                }}
                className="rounded-xl bg-emerald-500 py-2 text-sm font-bold text-slate-950 hover:bg-emerald-400"
              >
                วาร์ปไปจุดพัตต์บนกรีน (4.04m)
              </button>
              <button
                onClick={() => {
                  soundManager.playClick();
                  resetHole();
                  togglePause();
                }}
                className="rounded-xl bg-rose-500/85 py-2 text-sm font-bold text-white hover:bg-rose-500"
              >
                เริ่มหลุมใหม่
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
