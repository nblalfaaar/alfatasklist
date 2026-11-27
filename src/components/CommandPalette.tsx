import { useState } from 'react';
import { Bell, Calendar, CheckCircle2, Play, Plus, Search, X } from 'lucide-react';
import { AppView, Task } from '../types/task';
import { formatShortDueLabel, toLocalDateString } from '../utils/dateAndAudio';

interface CommandPaletteProps {
  isOpen: boolean;
  tasks: Task[];
  onClose: () => void;
  onNavigate: (view: AppView) => void;
  onOpenNewTask: () => void;
  onTogglePomodoro: () => void;
  onEditTask: (task: Task) => void;
  onToggleTask: (taskId: string) => void;
}

export function CommandPalette({
  isOpen,
  tasks,
  onClose,
  onNavigate,
  onOpenNewTask,
  onTogglePomodoro,
  onEditTask,
  onToggleTask,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');

  if (!isOpen) return null;

  const q = query.trim().toLowerCase();
  const todayStr = toLocalDateString();
  const matchingTasks = tasks
    .filter(
      (t) =>
        !q ||
        t.title.toLowerCase().includes(q) ||
        t.courseOrTag.toLowerCase().includes(q) ||
        t.dueDate.includes(q)
    )
    .slice(0, 6);

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 p-4 bg-[#191A30]/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Palet Perintah Cepat"
    >
      <div className="w-full max-w-xl bg-[#2E2F50] rounded-[26px] shadow-2xl border border-white/10 overflow-hidden">
        <div className="flex items-center gap-3 px-5 py-4 border-b border-white/10">
          <Search className="w-4 h-4 text-[#A8B5FF] shrink-0" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari tugas, mata kuliah, atau jalankan perintah..."
            className="flex-1 bg-transparent text-white placeholder-[#7C7EA8] text-sm focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup palet perintah"
            className="p-1.5 rounded-lg text-[#9A9CC2] hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-3 max-h-[60vh] overflow-y-auto slate-scroll space-y-4">
          <div>
            <p className="px-2.5 mb-1.5 text-[11px] font-semibold text-[#9A9CC2]">Aksi Cepat</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenNewTask();
                }}
                className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-[#242542] hover:bg-[#3A3B63] text-xs font-semibold text-white text-left cursor-pointer"
              >
                <Plus className="w-4 h-4 text-[#F4A9DF]" />
                <span>Tambah Tugas Baru</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onTogglePomodoro();
                  onClose();
                }}
                className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-[#242542] hover:bg-[#3A3B63] text-xs font-semibold text-white text-left cursor-pointer"
              >
                <Play className="w-4 h-4 text-[#8EE2B8]" />
                <span>Mulai / Jeda Pomodoro</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onNavigate('calendar');
                  onClose();
                }}
                className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-[#242542] hover:bg-[#3A3B63] text-xs font-semibold text-white text-left cursor-pointer"
              >
                <Calendar className="w-4 h-4 text-[#A8B5FF]" />
                <span>Buka Kalender Tenggat</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onNavigate('reminders');
                  onClose();
                }}
                className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-[#242542] hover:bg-[#3A3B63] text-xs font-semibold text-white text-left cursor-pointer"
              >
                <Bell className="w-4 h-4 text-[#FBBF98]" />
                <span>Pusat Pengingat & Cadangan</span>
              </button>
            </div>
          </div>

          <div>
            <p className="px-2.5 mb-1.5 text-[11px] font-semibold text-[#9A9CC2]">
              {q ? 'Hasil Pencarian Tugas' : 'Tugas Terdekat'}
            </p>
            {matchingTasks.length === 0 ? (
              <p className="px-2.5 py-4 text-xs text-[#7C7EA8]">Tidak ada tugas yang cocok.</p>
            ) : (
              <div className="space-y-1">
                {matchingTasks.map((task) => {
                  const dueInfo = formatShortDueLabel(task.dueDate, task.dueTime, todayStr);
                  return (
                    <div
                      key={task.id}
                      className="flex items-center justify-between gap-3 px-3 py-2 rounded-xl hover:bg-[#36375C] transition-colors"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          onEditTask(task);
                          onClose();
                        }}
                        className="flex-1 text-left min-w-0 cursor-pointer"
                      >
                        <p
                          className={`text-xs font-medium truncate ${
                            task.completed ? 'line-through text-[#7E80A8]' : 'text-white'
                          }`}
                        >
                          {task.courseOrTag ? `${task.courseOrTag} · ` : ''}
                          {task.title}
                        </p>
                        <p className="text-[11px] text-[#9A9CC2] tabular-nums">{dueInfo.text}</p>
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleTask(task.id)}
                        className="p-1.5 rounded-lg text-[#A8B5FF] hover:bg-[#242542] cursor-pointer"
                        title={task.completed ? 'Tandai belum selesai' : 'Tandai selesai'}
                      >
                        <CheckCircle2 className="w-4 h-4" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
