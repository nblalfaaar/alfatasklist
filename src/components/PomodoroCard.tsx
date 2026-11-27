import { Pause, Play, RotateCcw } from 'lucide-react';
import { PomodoroState } from '../types/task';

interface PomodoroCardProps {
  pomodoro: PomodoroState;
  onToggleRun: () => void;
  onReset: () => void;
  onSwitchMode: (mode: 'focus' | 'break') => void;
}

export function PomodoroCard({
  pomodoro,
  onToggleRun,
  onReset,
  onSwitchMode,
}: PomodoroCardProps) {
  const mins = String(Math.floor(pomodoro.secondsLeft / 60)).padStart(2, '0');
  const secs = String(pomodoro.secondsLeft % 60).padStart(2, '0');
  const isFocus = pomodoro.mode === 'focus';
  const totalDots = 8;
  const activeDots = pomodoro.completedSessions % (totalDots + 1);

  return (
    <section
      aria-label="Focus & Break Pomodoro Timer"
      className="bg-[#2E2F50] rounded-[28px] p-6 sm:p-7 shadow-[0_20px_45px_-15px_rgba(32,33,66,0.45)]"
    >
      <div className="flex items-center justify-between gap-3 mb-4">
        <span className="text-xs font-semibold tracking-wider text-[#A8B5FF] uppercase">
          {isFocus ? 'Sesi Fokus' : 'Waktu Istirahat'}
        </span>
        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#242542]">
          <button
            type="button"
            onClick={() => onSwitchMode('focus')}
            className={`px-3 py-1 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isFocus
                ? 'bg-[#36375C] text-[#F4A9DF]'
                : 'text-[#9A9CC2] hover:text-white'
            }`}
          >
            Fokus {pomodoro.focusMinutes}m
          </button>
          <button
            type="button"
            onClick={() => onSwitchMode('break')}
            className={`px-3 py-1 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              !isFocus
                ? 'bg-[#36375C] text-[#8EE2B8]'
                : 'text-[#9A9CC2] hover:text-white'
            }`}
          >
            Jeda {pomodoro.breakMinutes}m
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between gap-4">
        <div>
          <div
            className={`font-display text-5xl sm:text-[54px] leading-none font-bold tracking-tight tabular-nums ${
              isFocus ? 'text-[#F4A9DF]' : 'text-[#8EE2B8]'
            }`}
          >
            {mins}&rsquo;{secs}
          </div>

          {/* Real session cycle progress dots (8 rounds) */}
          <div
            className="flex items-center gap-2 mt-4"
            aria-label={`${activeDots} dari ${totalDots} sesi fokus selesai`}
          >
            {Array.from({ length: totalDots }).map((_, idx) => {
              const filled = idx < activeDots;
              return (
                <span
                  key={idx}
                  className={`w-2.5 h-2.5 rounded-full transition-colors ${
                    filled
                      ? isFocus
                        ? 'bg-[#A8B5FF]'
                        : 'bg-[#8EE2B8]'
                      : 'bg-[#484A73]'
                  }`}
                />
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onToggleRun}
            aria-label={pomodoro.isRunning ? 'Jeda timer' : 'Mulai timer'}
            className={`w-12 h-12 rounded-full flex items-center justify-center transition-transform active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
              isFocus
                ? 'bg-[#F4A9DF] text-[#2E2F50] hover:bg-[#f7bbe6]'
                : 'bg-[#8EE2B8] text-[#2E2F50] hover:bg-[#a3ebc7]'
            }`}
          >
            {pomodoro.isRunning ? (
              <Pause className="w-5 h-5 fill-current" />
            ) : (
              <Play className="w-5 h-5 fill-current ml-0.5" />
            )}
          </button>

          <button
            type="button"
            onClick={onReset}
            aria-label="Reset timer"
            title="Reset timer"
            className="w-12 h-12 rounded-full border-2 border-[#A8B5FF]/55 text-[#A8B5FF] hover:border-[#A8B5FF] hover:text-white flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
