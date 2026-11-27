import { useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Pencil, Plus, Trash2 } from 'lucide-react';
import { Task, TaskList } from '../types/task';
import {
  formatMonthYear,
  TAG_COLOR_CLASSES,
  TAG_DOT_BG_CLASSES,
  toLocalDateString,
} from '../utils/dateAndAudio';

interface CalendarViewProps {
  tasks: Task[];
  lists: TaskList[];
  onToggleTask: (taskId: string) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (taskId: string) => void;
  onAddTaskForDate: (dateStr: string) => void;
}

const WEEKDAYS_ID = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

export function CalendarView({
  tasks,
  lists,
  onToggleTask,
  onEditTask,
  onDeleteTask,
  onAddTaskForDate,
}: CalendarViewProps) {
  const todayStr = toLocalDateString();
  const [selectedDate, setSelectedDate] = useState<string>(todayStr);
  const [cursor, setCursor] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });

  const firstDayOfMonth = new Date(cursor.year, cursor.month, 1);
  // Convert Sunday=0..Saturday=6 into Monday=0..Sunday=6
  const startOffset = (firstDayOfMonth.getDay() + 6) % 7;
  const daysInMonth = new Date(cursor.year, cursor.month + 1, 0).getDate();

  const cells: (string | null)[] = [];
  for (let i = 0; i < startOffset; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) {
    const mm = String(cursor.month + 1).padStart(2, '0');
    const dd = String(d).padStart(2, '0');
    cells.push(`${cursor.year}-${mm}-${dd}`);
  }
  while (cells.length % 7 !== 0) cells.push(null);

  const tasksByDate = new Map<string, Task[]>();
  for (const task of tasks) {
    if (!task.dueDate) continue;
    const arr = tasksByDate.get(task.dueDate) ?? [];
    arr.push(task);
    tasksByDate.set(task.dueDate, arr);
  }

  const selectedTasks = (tasksByDate.get(selectedDate) ?? []).slice().sort((a, b) => {
    if (a.completed !== b.completed) return a.completed ? 1 : -1;
    return (a.dueTime || '23:59').localeCompare(b.dueTime || '23:59');
  });

  const handlePrevMonth = () => {
    setCursor((prev) =>
      prev.month === 0 ? { year: prev.year - 1, month: 11 } : { year: prev.year, month: prev.month - 1 }
    );
  };

  const handleNextMonth = () => {
    setCursor((prev) =>
      prev.month === 11 ? { year: prev.year + 1, month: 0 } : { year: prev.year, month: prev.month + 1 }
    );
  };

  const handleJumpToday = () => {
    const now = new Date();
    setCursor({ year: now.getFullYear(), month: now.getMonth() });
    setSelectedDate(todayStr);
  };

  const formattedSelectedHeading = (() => {
    const [y, m, d] = selectedDate.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    return dt.toLocaleDateString('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  })();

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      {/* Monthly Grid Card */}
      <section
        aria-label="Kalender Bulanan Tugas"
        className="lg:col-span-7 bg-[#2E2F50] rounded-[28px] p-6 sm:p-8 shadow-[0_20px_45px_-15px_rgba(32,33,66,0.45)] flex flex-col"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <h2 className="font-display text-xl sm:text-2xl font-bold text-[#F4A9DF]">
            {formatMonthYear(cursor.year, cursor.month)}
          </h2>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleJumpToday}
              className="px-3 py-1.5 rounded-xl bg-[#242542] hover:bg-[#3A3B63] text-xs font-semibold text-[#C6CBF5] cursor-pointer transition-colors"
            >
              Hari Ini
            </button>
            <button
              type="button"
              onClick={handlePrevMonth}
              aria-label="Bulan sebelumnya"
              className="w-9 h-9 rounded-xl bg-[#242542] hover:bg-[#3A3B63] text-white flex items-center justify-center cursor-pointer transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleNextMonth}
              aria-label="Bulan berikutnya"
              className="w-9 h-9 rounded-xl bg-[#242542] hover:bg-[#3A3B63] text-white flex items-center justify-center cursor-pointer transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-2 mb-2">
          {WEEKDAYS_ID.map((day) => (
            <div
              key={day}
              className="text-center text-xs font-semibold text-[#9A9CC2] py-1"
            >
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-2 flex-1">
          {cells.map((dateStr, idx) => {
            if (!dateStr) {
              return <div key={`empty-${idx}`} className="min-h-[54px] sm:min-h-[68px]" />;
            }
            const dayNum = Number(dateStr.split('-')[2]);
            const dayTasks = tasksByDate.get(dateStr) ?? [];
            const pendingCount = dayTasks.filter((t) => !t.completed).length;
            const isSelected = dateStr === selectedDate;
            const isToday = dateStr === todayStr;

            return (
              <button
                key={dateStr}
                type="button"
                onClick={() => setSelectedDate(dateStr)}
                className={`min-h-[54px] sm:min-h-[68px] rounded-2xl p-2 flex flex-col items-start justify-between transition-colors cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F4A9DF] ${
                  isSelected
                    ? 'bg-[#3C3E68] ring-2 ring-[#F4A9DF]'
                    : isToday
                      ? 'bg-[#242542] ring-1 ring-[#A8B5FF]/60 hover:bg-[#36375C]'
                      : 'bg-[#242542]/65 hover:bg-[#36375C]'
                }`}
              >
                <span
                  className={`text-xs sm:text-sm font-semibold tabular-nums ${
                    isToday
                      ? 'text-[#F4A9DF]'
                      : isSelected
                        ? 'text-white'
                        : 'text-[#D6DAFA]'
                  }`}
                >
                  {dayNum}
                </span>

                {dayTasks.length > 0 && (
                  <div className="w-full flex items-center justify-between gap-1 mt-1">
                    <div className="flex items-center gap-1 overflow-hidden">
                      {dayTasks.slice(0, 3).map((t) => (
                        <span
                          key={t.id}
                          className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                            t.completed
                              ? 'bg-[#6A6C94]'
                              : TAG_DOT_BG_CLASSES[t.tagColor] ?? 'bg-[#F4A9DF]'
                          }`}
                        />
                      ))}
                    </div>
                    {pendingCount > 0 && (
                      <span className="text-[10px] font-bold text-[#C6CBF5] tabular-nums">
                        {pendingCount}
                      </span>
                    )}
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* Selected Date Agenda Panel */}
      <section
        aria-label="Agenda Tanggal Terpilih"
        className="lg:col-span-5 bg-[#2E2F50] rounded-[28px] p-6 sm:p-8 shadow-[0_20px_45px_-15px_rgba(32,33,66,0.45)] flex flex-col"
      >
        <div className="flex items-start justify-between gap-3 mb-5">
          <div>
            <p className="text-xs font-semibold text-[#A8B5FF]">Agenda Tanggal</p>
            <h3 className="font-display text-lg sm:text-xl font-bold text-white mt-0.5 capitalize">
              {formattedSelectedHeading}
            </h3>
          </div>
          <button
            type="button"
            onClick={() => onAddTaskForDate(selectedDate)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F4A9DF] hover:bg-[#f7bbe6] text-[#242542] text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>Tambah</span>
          </button>
        </div>

        <div className="flex-1 space-y-2 max-h-[420px] overflow-y-auto slate-scroll pr-1">
          {selectedTasks.length === 0 ? (
            <div className="py-16 text-center">
              <p className="text-sm font-medium text-[#C6CBF5]">
                Belum ada tenggat tugas pada tanggal ini.
              </p>
              <button
                type="button"
                onClick={() => onAddTaskForDate(selectedDate)}
                className="mt-3 px-4 py-2 rounded-xl bg-[#242542] hover:bg-[#3A3B63] text-xs font-semibold text-[#F4A9DF] cursor-pointer transition-colors"
              >
                + Catat Tugas untuk Tanggal Ini
              </button>
            </div>
          ) : (
            selectedTasks.map((task) => {
              const listName = lists.find((l) => l.id === task.listId)?.name ?? 'Tugas';
              const tagColorClass = TAG_COLOR_CLASSES[task.tagColor] ?? 'text-[#A8B5FF]';
              return (
                <div
                  key={task.id}
                  className="group flex items-start gap-3 p-3 rounded-2xl bg-[#242542]/80 hover:bg-[#36375C] transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => onToggleTask(task.id)}
                    aria-label={
                      task.completed ? `Tandai belum selesai: ${task.title}` : `Tandai selesai: ${task.title}`
                    }
                    className="mt-0.5 shrink-0 min-w-[26px] min-h-[24px] flex items-center justify-center cursor-pointer"
                  >
                    <span
                      className={`w-[22px] h-[15px] rounded-full flex items-center justify-center transition-colors ${
                        task.completed
                          ? 'bg-[#A8B5FF] text-[#2E2F50]'
                          : 'border-[1.75px] border-[#F4A9DF]/85'
                      }`}
                    >
                      {task.completed && <Check className="w-3 h-3 stroke-[3]" />}
                    </span>
                  </button>

                  <div className="flex-1 min-w-0">
                    <p
                      className={`text-sm leading-snug ${
                        task.completed ? 'line-through text-[#7E80A8]' : 'text-white'
                      }`}
                    >
                      {task.title}
                    </p>
                    <div className="flex flex-wrap items-center gap-2 text-xs mt-1 tabular-nums text-[#9A9CC2]">
                      {task.courseOrTag && (
                        <>
                          <span className={`font-semibold ${tagColorClass}`}>{task.courseOrTag}</span>
                          <span aria-hidden="true">·</span>
                        </>
                      )}
                      <span>Pukul {task.dueTime || '23:59'}</span>
                      <span aria-hidden="true">·</span>
                      <span>{listName}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => onEditTask(task)}
                      aria-label={`Edit ${task.title}`}
                      className="p-1.5 rounded-lg text-[#9A9CC2] hover:text-white cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteTask(task.id)}
                      aria-label={`Hapus ${task.title}`}
                      className="p-1.5 rounded-lg text-[#9A9CC2] hover:text-[#FCA5A5] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
}
