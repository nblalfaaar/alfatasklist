import { BellRing, Check, Clock, X } from 'lucide-react';
import { ActiveAlert } from '../types/task';

interface AlertToastStackProps {
  alerts: ActiveAlert[];
  onDismiss: (alertId: string) => void;
  onSnooze: (alertId: string, taskId: string | null) => void;
  onCompleteTask: (alertId: string, taskId: string | null) => void;
}

export function AlertToastStack({
  alerts,
  onDismiss,
  onSnooze,
  onCompleteTask,
}: AlertToastStackProps) {
  if (alerts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 right-4 z-50 w-[calc(100vw-2rem)] max-w-sm space-y-3"
    >
      {alerts.map((alert) => (
        <div
          key={alert.id}
          className="bg-[#242542] border border-[#F4A9DF]/45 rounded-2xl p-4 shadow-2xl text-white"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-[#F4A9DF]/15 text-[#F4A9DF] flex items-center justify-center shrink-0 mt-0.5">
                <BellRing className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#F4A9DF]">
                  {alert.kind === 'pomodoro'
                    ? 'Pomodoro Selesai'
                    : alert.kind === 'test'
                      ? 'Tes Pengingat Web'
                      : 'Pengingat Tugas'}
                </p>
                <p className="text-sm font-semibold text-white mt-0.5 break-words">
                  {alert.title}
                </p>
                <p className="text-xs text-[#9A9CC2] mt-0.5 tabular-nums">
                  {alert.subtitle} · {alert.dueLabel}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onDismiss(alert.id)}
              aria-label="Tutup pengingat"
              className="p-1 rounded-lg text-[#9A9CC2] hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {alert.taskId && (
            <div className="flex items-center gap-2 mt-3 pt-3 border-t border-white/10">
              <button
                type="button"
                onClick={() => onCompleteTask(alert.id, alert.taskId)}
                className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-[#8EE2B8] hover:bg-[#a3ebc7] text-[#242542] text-xs font-bold cursor-pointer transition-colors"
              >
                <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>Selesai</span>
              </button>
              <button
                type="button"
                onClick={() => onSnooze(alert.id, alert.taskId)}
                className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-[#2E2F50] hover:bg-[#3A3B63] text-[#C6CBF5] text-xs font-semibold cursor-pointer transition-colors"
              >
                <Clock className="w-3.5 h-3.5" />
                <span>Tunda 15m</span>
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
