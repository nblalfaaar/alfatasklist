import { PomodoroState, ReminderSettings, Task, TaskList } from '../types/task';
import { addDaysToDateString, toLocalDateString } from './dateAndAudio';

const STORAGE_KEYS = {
  TASKS: 'minimal_tasklist_tasks_v1',
  LISTS: 'minimal_tasklist_lists_v1',
  SETTINGS: 'minimal_tasklist_settings_v1',
  POMODORO: 'minimal_tasklist_pomodoro_v1',
};

export function createInitialLists(): TaskList[] {
  return [
    { id: 'list-kuliah', name: 'TUGAS KULIAH', accentColor: 'lavender', isDefault: true },
    { id: 'list-skripsi', name: 'RISET & PROYEK', accentColor: 'mint' },
    { id: 'list-harian', name: 'AKTIVITAS HARIAN', accentColor: 'pink' },
  ];
}

export function createInitialTasks(): Task[] {
  const today = toLocalDateString();
  const tomorrow = addDaysToDateString(today, 1);
  const inTwoDays = addDaysToDateString(today, 2);
  const inFourDays = addDaysToDateString(today, 4);

  const now = Date.now();
  return [
    // Today / daily tasks (right tall card & today view)
    {
      id: 't-1',
      title: 'Rapikan catatan kuliah Algoritma minggu ke-9',
      listId: 'list-harian',
      courseOrTag: 'algoritma',
      tagColor: 'lavender',
      dueDate: today,
      dueTime: '17:00',
      reminderOffsetMinutes: 15,
      completed: false,
      notified: false,
      snoozedUntil: null,
      important: true,
      notes: 'Fokus bagian dynamic programming & memoization.',
      createdAt: now - 800000,
    },
    {
      id: 't-2',
      title: 'Review slide presentasi Basis Data Relasional',
      listId: 'list-kuliah',
      courseOrTag: 'basdat',
      tagColor: 'mint',
      dueDate: today,
      dueTime: '19:30',
      reminderOffsetMinutes: 15,
      completed: false,
      notified: false,
      snoozedUntil: null,
      important: true,
      notes: 'Pastikan diagram ERD versi terbaru sudah masuk.',
      createdAt: now - 700000,
    },
    {
      id: 't-3',
      title: 'Minum vitamin & isi ulang botol air belajar',
      listId: 'list-harian',
      courseOrTag: 'rutin',
      tagColor: 'pink',
      dueDate: today,
      dueTime: '12:00',
      reminderOffsetMinutes: null,
      completed: true,
      notified: true,
      snoozedUntil: null,
      important: false,
      notes: '',
      createdAt: now - 600000,
    },
    {
      id: 't-4',
      title: 'Kirim draf proposal tugas akhir ke dosen pembimbing',
      listId: 'list-skripsi',
      courseOrTag: 'skripsi',
      tagColor: 'peach',
      dueDate: today,
      dueTime: '21:00',
      reminderOffsetMinutes: 60,
      completed: false,
      notified: false,
      snoozedUntil: null,
      important: true,
      notes: 'Lampirkan 5 referensi jurnal terbaru.',
      createdAt: now - 500000,
    },
    {
      id: 't-5',
      title: 'Selesaikan kuis online Jaringan Komputer Bab 4',
      listId: 'list-kuliah',
      courseOrTag: 'jarkom',
      tagColor: 'lavender',
      dueDate: today,
      dueTime: '23:59',
      reminderOffsetMinutes: 60,
      completed: false,
      notified: false,
      snoozedUntil: null,
      important: true,
      notes: 'Batas pengumpulan lewat portal LMS.',
      createdAt: now - 400000,
    },
    {
      id: 't-6',
      title: 'Persiapkan file aset wireframe untuk kelompok UI/UX',
      listId: 'list-kuliah',
      courseOrTag: 'ui/ux',
      tagColor: 'mint',
      dueDate: today,
      dueTime: '14:00',
      reminderOffsetMinutes: 15,
      completed: true,
      notified: true,
      snoozedUntil: null,
      important: false,
      notes: '',
      createdAt: now - 350000,
    },
    {
      id: 't-7',
      title: 'Beli buku tulis grid & spidol warna baru',
      listId: 'list-harian',
      courseOrTag: 'pribadi',
      tagColor: 'pink',
      dueDate: today,
      dueTime: '18:00',
      reminderOffsetMinutes: null,
      completed: false,
      notified: false,
      snoozedUntil: null,
      important: false,
      notes: '',
      createdAt: now - 300000,
    },
    // College list & upcoming deadlines
    {
      id: 't-8',
      title: 'Implementasi REST API otentikasi JWT di Express',
      listId: 'list-kuliah',
      courseOrTag: 'webdev',
      tagColor: 'lavender',
      dueDate: tomorrow,
      dueTime: '20:00',
      reminderOffsetMinutes: 60,
      completed: false,
      notified: false,
      snoozedUntil: null,
      important: true,
      notes: 'Push ke repositori GitHub sebelum pukul 20.00.',
      createdAt: now - 250000,
    },
    {
      id: 't-9',
      title: 'Ringkasan paper Machine Learning: Attention Mechanism',
      listId: 'list-kuliah',
      courseOrTag: 'ai/ml',
      tagColor: 'mint',
      dueDate: inTwoDays,
      dueTime: '16:00',
      reminderOffsetMinutes: 1440,
      completed: false,
      notified: false,
      snoozedUntil: null,
      important: false,
      notes: 'Minimal 2 halaman PDF format IEEE.',
      createdAt: now - 200000,
    },
    {
      id: 't-10',
      title: 'Latihan soal UTS Kalkulus II (Integral Lipat)',
      listId: 'list-kuliah',
      courseOrTag: 'kalkulus',
      tagColor: 'peach',
      dueDate: inFourDays,
      dueTime: '10:00',
      reminderOffsetMinutes: 60,
      completed: true,
      notified: true,
      snoozedUntil: null,
      important: false,
      notes: '',
      createdAt: now - 150000,
    },
    {
      id: 't-11',
      title: 'Wawancara user testing prototipe aplikasi kampus',
      listId: 'list-skripsi',
      courseOrTag: 'riset',
      tagColor: 'mint',
      dueDate: tomorrow,
      dueTime: '13:30',
      reminderOffsetMinutes: 15,
      completed: false,
      notified: false,
      snoozedUntil: null,
      important: true,
      notes: 'Siapkan panduan skenario dan rekaman layar.',
      createdAt: now - 100000,
    },
  ];
}

export const DEFAULT_SETTINGS: ReminderSettings = {
  browserNotificationEnabled: true,
  soundEnabled: true,
  defaultOffsetMinutes: 15,
};

export const DEFAULT_POMODORO: PomodoroState = {
  mode: 'focus',
  secondsLeft: 25 * 60,
  isRunning: false,
  completedSessions: 3,
  focusMinutes: 25,
  breakMinutes: 5,
};

export function loadLists(): TaskList[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.LISTS);
    if (!raw) return createInitialLists();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : createInitialLists();
  } catch {
    return createInitialLists();
  }
}

export function saveLists(lists: TaskList[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.LISTS, JSON.stringify(lists));
  } catch {
    // ignore storage quota errors
  }
}

export function loadTasks(): Task[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.TASKS);
    if (!raw) return createInitialTasks();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : createInitialTasks();
  } catch {
    return createInitialTasks();
  }
}

export function saveTasks(tasks: Task[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(tasks));
  } catch {
    // ignore storage quota errors
  }
}

export function loadSettings(): ReminderSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: ReminderSettings): void {
  try {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  } catch {
    // ignore
  }
}

export function loadPomodoro(): PomodoroState {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.POMODORO);
    if (!raw) return DEFAULT_POMODORO;
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_POMODORO, ...parsed, isRunning: false };
  } catch {
    return DEFAULT_POMODORO;
  }
}

export function savePomodoro(pomo: PomodoroState): void {
  try {
    localStorage.setItem(STORAGE_KEYS.POMODORO, JSON.stringify(pomo));
  } catch {
    // ignore
  }
}
