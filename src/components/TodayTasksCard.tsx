import { useState } from 'react';
import {
  AlertCircle,
  Bell,
  Check,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import { TagColor, Task, TodayFilter } from '../types/task';
import {
  formatShortDueLabel,
  getDueTimestamp,
  TAG_COLOR_CLASSES,
  toLocalDateString,
} from '../utils/dateAndAudio';

interface TodayTasksCardProps {
  tasks: Task[];
  onToggleTask: (taskId: string) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (taskId: string) => void;
  onQuickAddToday: (payload: {
    title: string;
    dueDate: string;
    dueTime: string;
    tagColor: TagColor;
  }) => void;
}

export function TodayTasksCard({
  tasks,
  onToggleTask,
  onEditTask,
  onDeleteTask,
  onQuickAddToday,
}: TodayTasksCardProps) {
  const [filter, setFilter] = useState<TodayFilter>('today');
  const [quickTitle, setQuickTitle] = useState('');
  const [quickDate, setQuickDate] = useState(toLocalDateString());
  const [quickTime, setQuickTime] = useState('21:00');

  const todayStr = toLocalDateString();

  const filteredTasks = tasks
    .filter((t) => {
      if (filter === 'today') return t.dueDate === todayStr || (!t.completed && t.dueDate < todayStr);
      if (filter === 'pending') return !t.completed;
      if (filter === 'completed') return t.completed;
      return true;
    })
    .sort((a, b) => {
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      return getDueTimestamp(a.dueDate, a.dueTime) - getDueTimestamp(b.dueDate, b.dueTime);
    });

  const completedCount = filteredTasks.filter((t) => t.completed).length;
  const totalCount = filteredTasks.length;
  const progressPct = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const title = quickTitle.trim();
    if (!title) return;
    onQuickAddToday({
      title,
      dueDate: quickDate || todayStr,
      dueTime: quickTime || '21:00',
      tagColor: 'pink',
    });
    setQuickTitle('');
  };

  const filterTabs: { id: TodayFilter; label: string }[] = [
    { id: 'today', label: 'Hari Ini' },
    { id: 'all', label: 'Semua' },
    { id: 'pending', label: 'Belum' },
    { id: 'completed', label: 'Selesai' },
  ];

  return (
    <section
      aria-label="Tugas Hari Ini dan Prioritas"
      className="bg-[#2E2F50] rounded-[28px] p-6 sm:p-8 shadow-[0_20px_45px_-15px_rgba(32,33,66,0.45)] flex flex-col h-full"
    >
      {/* Card Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <h2 className="font-display text-lg sm:text-xl font-bold tracking-wide text-[#F4A9DF]">
          TODAY TASKS
        </h2>

        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#242542]">
          {filterTabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                filter === tab.id
                  ? 'bg-[#36375C] text-white'
                  : 'text-[#9A9CC2] hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Inline Quick Add Row */}
      <form onSubmit={handleSubmit} className="mb-5">
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 bg-[#242542] p-2 rounded-2xl border border-white/10">
          <input
            type="text"
            value={quickTitle}
            onChange={(e) => setQuickTitle(e.target.value)}
            placeholder="Catat tugas kuliah atau harian baru..."
            aria-label="Judul tugas hari ini"
            className="flex-1 min-w-[150px] bg-transparent text-white placeholder-[#7C7EA8] text-sm px-2.5 py-1.5 focus:outline-none"
          />
          <div className="flex items-center gap-1.5 shrink-0">
            <input
              type="date"
              value={quickDate}
              onChange={(e) => setQuickDate(e.target.value)}
              aria-label="Tanggal tugas"
              className="bg-[#2E2F50] text-[#C6CBF5] text-xs px-2.5 py-1.5 rounded-xl border border-white/10 focus:outline-none focus:border-[#F4A9DF] tabular-nums"
            />
            <input
              type="time"
              value={quickTime}
              onChange={(e) => setQuickTime(e.target.value)}
              aria-label="Jam tenggat"
              className="bg-[#2E2F50] text-[#C6CBF5] text-xs px-2 py-1.5 rounded-xl border border-white/10 focus:outline-none focus:border-[#F4A9DF] tabular-nums"
            />
            <button
              type="submit"
              aria-label="Tambah tugas"
              className="w-9 h-9 rounded-xl bg-[#F4A9DF] hover:bg-[#f7bbe6] text-[#242542] flex items-center justify-center cursor-pointer transition-colors shrink-0"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
            </button>
          </div>
        </div>
      </form>

      {/* Main checklist */}
      <div className="flex-1 space-y-1.5 max-h-[420px] overflow-y-auto slate-scroll pr-2">
        {filteredTasks.length === 0 ? (
          <div className="py-14 text-center">
            <p className="text-sm font-medium text-[#C6CBF5]">
              {filter === 'today'
                ? 'Tidak ada tugas tersisa untuk hari ini.'
                : 'Belum ada tugas di kategori ini.'}
            </p>
            <p className="text-xs text-[#8A8CB5] mt-1">
              Gunakan kolom di atas untuk mencatat tugas baru beserta tanggalnya.
            </p>
          </div>
        ) : (
          filteredTasks.map((task) => {
            const dueInfo = formatShortDueLabel(task.dueDate, task.dueTime, todayStr);
            const tagClass = TAG_COLOR_CLASSES[task.tagColor] ?? 'text-[#F4A9DF]';

            return (
              <div
                key={task.id}
                className="group flex items-start gap-3.5 py-2 px-2 rounded-xl hover:bg-[#36375C]/65 transition-colors"
              >
                <button
                  type="button"
                  onClick={() => onToggleTask(task.id)}
                  aria-label={
                    task.completed
                      ? `Tandai belum selesai: ${task.title}`
                      : `Tandai selesai: ${task.title}`
                  }
                  className="mt-1 shrink-0 min-w-[28px] min-h-[24px] flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F4A9DF] rounded-full"
                >
                  <span
                    className={`w-[22px] h-[15px] rounded-full flex items-center justify-center transition-colors ${
                      task.completed
                        ? 'bg-[#A8B5FF] text-[#2E2F50]'
                        : 'border-[1.75px] border-[#F4A9DF]/80 bg-transparent hover:border-[#F4A9DF]'
                    }`}
                  >
                    {task.completed && <Check className="w-3 h-3 stroke-[3]" />}
                  </span>
                </button>

                <div className="flex-1 min-w-0">
                  <button
                    type="button"
                    onClick={() => onEditTask(task)}
                    className="text-left w-full cursor-pointer focus-visible:outline-none"
                  >
                    <p
                      className={`text-[15px] leading-snug break-words ${
                        task.completed ? 'line-through text-[#7E80A8]' : 'text-[#F8FAFC]'
                      }`}
                    >
                      {task.title}
                    </p>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-1 text-xs tabular-nums">
                      {task.courseOrTag && (
                        <>
                          <span
                            className={`font-medium ${
                              task.completed ? 'text-[#6A6C94]' : tagClass
                            }`}
                          >
                            {task.courseOrTag}
                          </span>
                          <span aria-hidden="true" className="text-[#6A6C94]">
                            ·
                          </span>
                        </>
                      )}

                      <span
                        className={`inline-flex items-center gap-1 ${
                          task.completed
                            ? 'text-[#6A6C94]'
                            : dueInfo.status === 'overdue'
                              ? 'text-[#FCA5A5] font-medium'
                              : dueInfo.status === 'today'
                                ? 'text-[#F4A9DF]'
                                : 'text-[#9A9CC2]'
                        }`}
                      >
                        {!task.completed && dueInfo.status === 'overdue' && (
                          <AlertCircle className="w-3 h-3 shrink-0" aria-hidden="true" />
                        )}
                        {dueInfo.text}
                      </span>

                      {task.reminderOffsetMinutes !== null && !task.completed && (
                        <>
                          <span aria-hidden="true" className="text-[#6A6C94]">
                            ·
                          </span>
                          <span
                            className="inline-flex items-center gap-1 text-[#A8B5FF]"
                            title="Pengingat aktif"
                          >
                            <Bell className="w-3 h-3" aria-hidden="true" />
                            <span>Pengingat aktif</span>
                          </span>
                        </>
                      )}
                    </div>
                  </button>
                </div>

                <div className="flex items-center gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity shrink-0">
                  <button
                    type="button"
                    onClick={() => onEditTask(task)}
                    aria-label={`Edit ${task.title}`}
                    className="p-1.5 rounded-lg text-[#9A9CC2] hover:text-white hover:bg-[#242542] cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteTask(task.id)}
                    aria-label={`Hapus ${task.title}`}
                    className="p-1.5 rounded-lg text-[#9A9CC2] hover:text-[#FCA5A5] hover:bg-[#242542] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Bottom progress bar matching reference */}
      <div className="mt-6 pt-2">
        <div className="h-1.5 w-full rounded-full bg-[#43456D] overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#F4A9DF] to-[#C8A8FF] transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
        <div className="flex items-center justify-between text-[11px] font-semibold tracking-wider text-[#C6CBF5] mt-2 tabular-nums">
          <span>
            {completedCount} OF {totalCount}
          </span>
          <span>{progressPct}%</span>
        </div>
      </div>
    </section>
  );
}
