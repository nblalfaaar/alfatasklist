import { useState } from 'react';
import { Check, MoreVertical, Pencil, Plus, Trash2, X } from 'lucide-react';
import { TagColor, Task, TaskList } from '../types/task';
import {
  formatShortDueLabel,
  TAG_COLOR_CLASSES,
  toLocalDateString,
} from '../utils/dateAndAudio';

interface ListsCardProps {
  lists: TaskList[];
  activeListId: string;
  onSelectList: (listId: string) => void;
  onCreateList: (name: string, accentColor: TagColor) => void;
  onDeleteList: (listId: string) => void;
  tasks: Task[];
  onToggleTask: (taskId: string) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (taskId: string) => void;
  onQuickAddTask: (payload: {
    title: string;
    listId: string;
    dueDate: string;
    dueTime: string;
    courseOrTag: string;
    tagColor: TagColor;
  }) => void;
}

export function ListsCard({
  lists,
  activeListId,
  onSelectList,
  onCreateList,
  onDeleteList,
  tasks,
  onToggleTask,
  onEditTask,
  onDeleteTask,
  onQuickAddTask,
}: ListsCardProps) {
  const [showListMenu, setShowListMenu] = useState(false);
  const [newListName, setNewListName] = useState('');
  const [quickTitle, setQuickTitle] = useState('');
  const [quickCourse, setQuickCourse] = useState('');
  const [quickDate, setQuickDate] = useState(toLocalDateString());

  const activeList = lists.find((l) => l.id === activeListId) ?? lists[0];
  const listTasks = tasks.filter((t) => t.listId === activeList?.id);
  const completedCount = listTasks.filter((t) => t.completed).length;
  const totalCount = listTasks.length;
  const progressPct = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);
  const todayStr = toLocalDateString();

  const handleCreateListSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newListName.trim();
    if (!trimmed) return;
    const colors: TagColor[] = ['lavender', 'mint', 'pink', 'peach'];
    const color = colors[lists.length % colors.length];
    onCreateList(trimmed.toUpperCase(), color);
    setNewListName('');
    setShowListMenu(false);
  };

  const handleQuickAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const title = quickTitle.trim();
    if (!title || !activeList) return;
    onQuickAddTask({
      title,
      listId: activeList.id,
      dueDate: quickDate || todayStr,
      dueTime: '23:59',
      courseOrTag: quickCourse.trim().toLowerCase() || 'kuliah',
      tagColor: activeList.accentColor,
    });
    setQuickTitle('');
    setQuickCourse('');
  };

  return (
    <section
      aria-label="Daftar Tugas Kustom dan Mata Kuliah"
      className="bg-[#2E2F50] rounded-[28px] p-6 sm:p-7 shadow-[0_20px_45px_-15px_rgba(32,33,66,0.45)] flex flex-col"
    >
      {/* Header row matching CHAT TO-DO in reference */}
      <div className="flex items-center justify-between gap-3 mb-4 relative">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => setShowListMenu((prev) => !prev)}
            aria-label="Pilih atau kelola daftar"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-[#9A9CC2] hover:text-white hover:bg-[#3A3B63] transition-colors cursor-pointer"
          >
            <MoreVertical className="w-4 h-4" />
          </button>
          <h2 className="font-display text-base sm:text-lg font-bold tracking-wide text-[#A8B5FF] truncate">
            {activeList?.name ?? 'DAFTAR TUGAS'}
          </h2>
        </div>

        <button
          type="button"
          onClick={() => setShowListMenu((prev) => !prev)}
          className="px-2.5 py-1 rounded-lg bg-[#242542] hover:bg-[#3A3B63] text-xs font-semibold text-[#C6CBF5] transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums"
          title="Ganti daftar atau buat daftar baru"
        >
          {lists.length > 1 ? `+${lists.length - 1} daftar` : '+ daftar'}
        </button>

        {showListMenu && (
          <div className="absolute left-0 right-0 top-11 z-20 bg-[#242542] border border-white/10 rounded-2xl p-3 shadow-xl">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-[#9A9CC2]">Daftar Tersimpan</span>
              <button
                type="button"
                onClick={() => setShowListMenu(false)}
                className="p-1 text-[#9A9CC2] hover:text-white cursor-pointer"
                aria-label="Tutup menu daftar"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="space-y-1 max-h-40 overflow-y-auto slate-scroll mb-3">
              {lists.map((list) => {
                const isSelected = list.id === activeList?.id;
                const count = tasks.filter((t) => t.listId === list.id && !t.completed).length;
                return (
                  <div
                    key={list.id}
                    className={`flex items-center justify-between gap-2 rounded-xl px-2.5 py-1.5 ${
                      isSelected ? 'bg-[#36375C]' : 'hover:bg-[#2E2F50]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onSelectList(list.id);
                        setShowListMenu(false);
                      }}
                      className="flex-1 text-left text-xs font-semibold text-white truncate cursor-pointer"
                    >
                      {list.name}
                    </button>
                    <span className="text-[11px] text-[#9A9CC2] tabular-nums">{count}</span>
                    {!list.isDefault && lists.length > 1 && (
                      <button
                        type="button"
                        onClick={() => onDeleteList(list.id)}
                        aria-label={`Hapus daftar ${list.name}`}
                        className="p-1 text-[#9A9CC2] hover:text-[#FCA5A5] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
            <form onSubmit={handleCreateListSubmit} className="flex items-center gap-2">
              <input
                type="text"
                value={newListName}
                onChange={(e) => setNewListName(e.target.value)}
                placeholder="Nama daftar baru..."
                className="flex-1 min-w-0 bg-[#2E2F50] text-white placeholder-[#7C7EA8] text-xs px-3 py-2 rounded-xl border border-white/10 focus:outline-none focus:border-[#A8B5FF]"
              />
              <button
                type="submit"
                className="px-3 py-2 rounded-xl bg-[#A8B5FF] text-[#242542] text-xs font-bold hover:opacity-90 cursor-pointer whitespace-nowrap shrink-0"
              >
                Buat
              </button>
            </form>
          </div>
        )}
      </div>

      {/* Task items */}
      <div className="space-y-1.5 max-h-[270px] overflow-y-auto slate-scroll pr-2">
        {listTasks.length === 0 ? (
          <div className="py-8 text-center">
            <p className="text-sm text-[#9A9CC2]">Belum ada tugas di daftar ini.</p>
            <p className="text-xs text-[#7C7EA8] mt-1">
              Tambahkan tugas kuliah atau aktivitas di bawah.
            </p>
          </div>
        ) : (
          listTasks.map((task) => {
            const dueInfo = formatShortDueLabel(task.dueDate, task.dueTime, todayStr);
            const tagColorClass = TAG_COLOR_CLASSES[task.tagColor] ?? 'text-[#8EE2B8]';
            return (
              <div
                key={task.id}
                className="group flex items-start gap-3 py-1.5 px-1.5 rounded-xl hover:bg-[#36375C]/65 transition-colors"
              >
                <button
                  type="button"
                  onClick={() => onToggleTask(task.id)}
                  aria-label={
                    task.completed
                      ? `Tandai belum selesai: ${task.title}`
                      : `Tandai selesai: ${task.title}`
                  }
                  className="mt-1 shrink-0 min-w-[26px] min-h-[24px] flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A8B5FF] rounded-full"
                >
                  <span
                    className={`w-[22px] h-[15px] rounded-full flex items-center justify-center transition-colors ${
                      task.completed
                        ? 'bg-[#A8B5FF] text-[#2E2F50]'
                        : 'border-[1.75px] border-[#A8B5FF]/85 bg-transparent hover:border-[#F4A9DF]'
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
                      className={`text-[14px] leading-snug break-words ${
                        task.completed
                          ? 'line-through text-[#7E80A8]'
                          : 'text-[#F8FAFC] group-hover:text-white'
                      }`}
                    >
                      {task.courseOrTag && (
                        <span
                          className={`font-semibold mr-2 ${
                            task.completed ? 'text-[#7E80A8]' : tagColorClass
                          }`}
                        >
                          {task.courseOrTag}
                        </span>
                      )}
                      <span>{task.title}</span>
                    </p>
                    <p
                      className={`text-[11.5px] mt-0.5 tabular-nums ${
                        task.completed
                          ? 'text-[#6A6C94]'
                          : dueInfo.status === 'overdue'
                            ? 'text-[#FCA5A5]'
                            : 'text-[#9A9CC2]'
                      }`}
                    >
                      {dueInfo.text}
                    </p>
                  </button>
                </div>

                <div className="flex items-center gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity shrink-0">
                  <button
                    type="button"
                    onClick={() => onEditTask(task)}
                    aria-label={`Edit tugas ${task.title}`}
                    className="p-1.5 rounded-lg text-[#9A9CC2] hover:text-white hover:bg-[#242542] cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteTask(task.id)}
                    aria-label={`Hapus tugas ${task.title}`}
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

      {/* Inline Quick Add */}
      <form onSubmit={handleQuickAdd} className="mt-4 pt-3 border-t border-white/10">
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
          <input
            type="text"
            value={quickCourse}
            onChange={(e) => setQuickCourse(e.target.value)}
            placeholder="Matkul"
            aria-label="Nama mata kuliah atau tag singkat"
            className="w-20 bg-[#242542] text-[#8EE2B8] placeholder-[#7C7EA8] text-xs font-medium px-2.5 py-2 rounded-xl border border-white/10 focus:outline-none focus:border-[#A8B5FF]"
          />
          <input
            type="text"
            value={quickTitle}
            onChange={(e) => setQuickTitle(e.target.value)}
            placeholder="Tambah tugas ke daftar ini..."
            aria-label="Judul tugas baru"
            className="flex-1 min-w-[130px] bg-[#242542] text-white placeholder-[#7C7EA8] text-xs px-3 py-2 rounded-xl border border-white/10 focus:outline-none focus:border-[#A8B5FF]"
          />
          <input
            type="date"
            value={quickDate}
            onChange={(e) => setQuickDate(e.target.value)}
            aria-label="Tanggal tenggat"
            className="bg-[#242542] text-[#C6CBF5] text-xs px-2 py-2 rounded-xl border border-white/10 focus:outline-none focus:border-[#A8B5FF] tabular-nums"
          />
          <button
            type="submit"
            aria-label="Tambahkan tugas cepat"
            className="w-9 h-9 rounded-xl bg-[#A8B5FF] hover:bg-[#bbc5ff] text-[#242542] flex items-center justify-center shrink-0 cursor-pointer transition-colors"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
          </button>
        </div>
      </form>

      {/* Bottom progress bar matching reference */}
      <div className="mt-5">
        <div className="h-1.5 w-full rounded-full bg-[#43456D] overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#F4A9DF] to-[#A8B5FF] transition-all duration-300"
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
