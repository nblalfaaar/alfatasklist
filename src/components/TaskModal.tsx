import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { ReminderOffset, TagColor, Task, TaskList } from '../types/task';
import { toLocalDateString } from '../utils/dateAndAudio';

interface TaskModalProps {
  isOpen: boolean;
  editingTask: Task | null;
  defaultDate?: string;
  defaultListId: string;
  defaultOffset: ReminderOffset;
  lists: TaskList[];
  onClose: () => void;
  onSave: (payload: {
    id?: string;
    title: string;
    listId: string;
    courseOrTag: string;
    tagColor: TagColor;
    dueDate: string;
    dueTime: string;
    reminderOffsetMinutes: ReminderOffset;
    important: boolean;
    notes: string;
  }) => void;
}

const COLOR_OPTIONS: { id: TagColor; label: string; dot: string }[] = [
  { id: 'lavender', label: 'Lavender', dot: 'bg-[#A8B5FF]' },
  { id: 'mint', label: 'Mint', dot: 'bg-[#8EE2B8]' },
  { id: 'pink', label: 'Pink', dot: 'bg-[#F4A9DF]' },
  { id: 'peach', label: 'Peach', dot: 'bg-[#FBBF98]' },
];

export function TaskModal({
  isOpen,
  editingTask,
  defaultDate,
  defaultListId,
  defaultOffset,
  lists,
  onClose,
  onSave,
}: TaskModalProps) {
  const [title, setTitle] = useState('');
  const [listId, setListId] = useState(defaultListId);
  const [courseOrTag, setCourseOrTag] = useState('');
  const [tagColor, setTagColor] = useState<TagColor>('lavender');
  const [dueDate, setDueDate] = useState(defaultDate || toLocalDateString());
  const [dueTime, setDueTime] = useState('23:59');
  const [reminderOffsetMinutes, setReminderOffsetMinutes] =
    useState<ReminderOffset>(defaultOffset);
  const [important, setImportant] = useState(false);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (editingTask) {
      setTitle(editingTask.title);
      setListId(editingTask.listId);
      setCourseOrTag(editingTask.courseOrTag);
      setTagColor(editingTask.tagColor);
      setDueDate(editingTask.dueDate);
      setDueTime(editingTask.dueTime);
      setReminderOffsetMinutes(editingTask.reminderOffsetMinutes);
      setImportant(editingTask.important);
      setNotes(editingTask.notes);
    } else {
      setTitle('');
      setListId(defaultListId || lists[0]?.id || 'list-kuliah');
      setCourseOrTag('');
      setTagColor('lavender');
      setDueDate(defaultDate || toLocalDateString());
      setDueTime('23:59');
      setReminderOffsetMinutes(defaultOffset);
      setImportant(false);
      setNotes('');
    }
  }, [isOpen, editingTask, defaultDate, defaultListId, defaultOffset, lists]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSave({
      id: editingTask?.id,
      title: title.trim(),
      listId,
      courseOrTag: courseOrTag.trim().toLowerCase(),
      tagColor,
      dueDate,
      dueTime,
      reminderOffsetMinutes,
      important,
      notes: notes.trim(),
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#191A30]/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-modal-title"
    >
      <div className="w-full max-w-lg bg-[#2E2F50] rounded-[28px] p-6 sm:p-7 shadow-2xl border border-white/10 max-h-[90vh] overflow-y-auto slate-scroll">
        <div className="flex items-center justify-between gap-4 mb-5">
          <h2 id="task-modal-title" className="font-display text-xl font-bold text-[#F4A9DF]">
            {editingTask ? 'Edit Tugas' : 'Tambah Tugas Baru'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal"
            className="w-9 h-9 rounded-full bg-[#242542] hover:bg-[#3A3B63] text-[#C6CBF5] flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="task-title" className="block text-xs font-semibold text-[#C6CBF5] mb-1.5">
              Judul Tugas
            </label>
            <input
              id="task-title"
              type="text"
              required
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Kumpulkan laporan praktikum Basis Data"
              className="w-full bg-[#242542] text-white placeholder-[#7C7EA8] text-sm px-4 py-3 rounded-2xl border border-white/10 focus:outline-none focus:border-[#F4A9DF]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="task-list" className="block text-xs font-semibold text-[#C6CBF5] mb-1.5">
                Daftar
              </label>
              <select
                id="task-list"
                value={listId}
                onChange={(e) => setListId(e.target.value)}
                className="w-full bg-[#242542] text-white text-sm px-3.5 py-2.5 rounded-2xl border border-white/10 focus:outline-none focus:border-[#A8B5FF]"
              >
                {lists.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="task-course" className="block text-xs font-semibold text-[#C6CBF5] mb-1.5">
                Mata Kuliah / Kategori
              </label>
              <input
                id="task-course"
                type="text"
                value={courseOrTag}
                onChange={(e) => setCourseOrTag(e.target.value)}
                placeholder="mis. basdat, kalkulus, harian"
                className="w-full bg-[#242542] text-white placeholder-[#7C7EA8] text-sm px-3.5 py-2.5 rounded-2xl border border-white/10 focus:outline-none focus:border-[#8EE2B8]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="task-date" className="block text-xs font-semibold text-[#C6CBF5] mb-1.5">
                Tanggal Tenggat
              </label>
              <input
                id="task-date"
                type="date"
                required
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full bg-[#242542] text-white text-sm px-3.5 py-2.5 rounded-2xl border border-white/10 focus:outline-none focus:border-[#F4A9DF] tabular-nums"
              />
            </div>

            <div>
              <label htmlFor="task-time" className="block text-xs font-semibold text-[#C6CBF5] mb-1.5">
                Jam Tenggat
              </label>
              <input
                id="task-time"
                type="time"
                required
                value={dueTime}
                onChange={(e) => setDueTime(e.target.value)}
                className="w-full bg-[#242542] text-white text-sm px-3.5 py-2.5 rounded-2xl border border-white/10 focus:outline-none focus:border-[#F4A9DF] tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="task-reminder"
                className="block text-xs font-semibold text-[#C6CBF5] mb-1.5"
              >
                Notifikasi Pengingat
              </label>
              <select
                id="task-reminder"
                value={reminderOffsetMinutes === null ? 'none' : String(reminderOffsetMinutes)}
                onChange={(e) => {
                  const val = e.target.value;
                  setReminderOffsetMinutes(val === 'none' ? null : (Number(val) as ReminderOffset));
                }}
                className="w-full bg-[#242542] text-white text-sm px-3.5 py-2.5 rounded-2xl border border-white/10 focus:outline-none focus:border-[#A8B5FF]"
              >
                <option value="0">Tepat waktu tenggat</option>
                <option value="15">15 menit sebelumnya</option>
                <option value="60">1 jam sebelumnya</option>
                <option value="1440">1 hari sebelumnya</option>
                <option value="none">Tanpa pengingat</option>
              </select>
            </div>

            <div>
              <span className="block text-xs font-semibold text-[#C6CBF5] mb-1.5">
                Warna Label
              </span>
              <div className="flex items-center gap-2 pt-1.5">
                {COLOR_OPTIONS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setTagColor(c.id)}
                    aria-label={`Pilih warna ${c.label}`}
                    className={`w-8 h-8 rounded-full flex items-center justify-center cursor-pointer transition-transform ${
                      tagColor === c.id ? 'ring-2 ring-white scale-110' : 'opacity-70 hover:opacity-100'
                    }`}
                  >
                    <span className={`w-5 h-5 rounded-full ${c.dot}`} />
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <label htmlFor="task-notes" className="block text-xs font-semibold text-[#C6CBF5] mb-1.5">
              Catatan Tambahan (Opsional)
            </label>
            <textarea
              id="task-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Link pengumpulan, ruang kelas, atau detail tugas..."
              className="w-full bg-[#242542] text-white placeholder-[#7C7EA8] text-sm px-4 py-2.5 rounded-2xl border border-white/10 focus:outline-none focus:border-[#A8B5FF] resize-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-[#242542] hover:bg-[#3A3B63] text-xs font-semibold text-[#C6CBF5] cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#F4A9DF] hover:bg-[#f7bbe6] text-[#242542] text-xs font-bold cursor-pointer"
            >
              {editingTask ? 'Simpan Perubahan' : 'Simpan Tugas'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
