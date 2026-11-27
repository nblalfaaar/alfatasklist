import { ReminderOffset, TagColor } from '../types/task';

export function toLocalDateString(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addDaysToDateString(dateStr: string, days: number): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d + days);
  return toLocalDateString(dt);
}

export function getDueTimestamp(dueDate: string, dueTime: string): number {
  if (!dueDate) return Number.MAX_SAFE_INTEGER;
  const [y, m, d] = dueDate.split('-').map(Number);
  const [hh, mm] = (dueTime || '23:59').split(':').map(Number);
  return new Date(y, m - 1, d, hh, mm, 0, 0).getTime();
}

export function getReminderTimestamp(
  dueDate: string,
  dueTime: string,
  offsetMinutes: ReminderOffset
): number | null {
  if (offsetMinutes === null || !dueDate) return null;
  const dueMs = getDueTimestamp(dueDate, dueTime);
  return dueMs - offsetMinutes * 60 * 1000;
}

const MONTH_SHORT_ID = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
];

const MONTH_LONG_ID = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

const DAY_SHORT_ID = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

export function formatMonthYear(year: number, monthIndex: number): string {
  return `${MONTH_LONG_ID[monthIndex]} ${year}`;
}

export function formatShortDueLabel(
  dueDate: string,
  dueTime: string,
  todayStr: string = toLocalDateString()
): { text: string; status: 'overdue' | 'today' | 'upcoming' } {
  if (!dueDate) return { text: 'Tanpa tanggal', status: 'upcoming' };
  const tomorrowStr = addDaysToDateString(todayStr, 1);
  const yesterdayStr = addDaysToDateString(todayStr, -1);
  const nowMs = Date.now();
  const dueMs = getDueTimestamp(dueDate, dueTime);
  const isOverdue = dueMs < nowMs;

  let dayPart = '';
  if (dueDate === todayStr) {
    dayPart = 'Hari Ini';
  } else if (dueDate === tomorrowStr) {
    dayPart = 'Besok';
  } else if (dueDate === yesterdayStr) {
    dayPart = 'Kemarin';
  } else {
    const [y, m, d] = dueDate.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    dayPart = `${DAY_SHORT_ID[dt.getDay()]}, ${d} ${MONTH_SHORT_ID[m - 1]}`;
  }

  const timePart = dueTime ? ` · ${dueTime}` : '';
  if (isOverdue) {
    return { text: `Terlewat · ${dayPart}${timePart}`, status: 'overdue' };
  }
  if (dueDate === todayStr) {
    return { text: `${dayPart}${timePart}`, status: 'today' };
  }
  return { text: `${dayPart}${timePart}`, status: 'upcoming' };
}

export function formatCountdown(dueDate: string, dueTime: string): string {
  const diffMs = getDueTimestamp(dueDate, dueTime) - Date.now();
  const absMins = Math.round(Math.abs(diffMs) / 60000);
  if (diffMs < 0) {
    if (absMins < 60) return `Terlewat ${absMins} mnt`;
    const hrs = Math.round(absMins / 60);
    if (hrs < 24) return `Terlewat ${hrs} jam`;
    const days = Math.round(hrs / 24);
    return `Terlewat ${days} hari`;
  }
  if (absMins < 1) return 'Jatuh tempo sekarang';
  if (absMins < 60) return `${absMins} menit lagi`;
  const hrs = Math.floor(absMins / 60);
  const remMins = absMins % 60;
  if (hrs < 24) return remMins > 0 ? `${hrs} jam ${remMins} mnt lagi` : `${hrs} jam lagi`;
  const days = Math.round(hrs / 24);
  return `${days} hari lagi`;
}

export function formatReminderOffset(offset: ReminderOffset): string {
  if (offset === null) return 'Tanpa pengingat';
  if (offset === 0) return 'Tepat waktu';
  if (offset === 15) return '15 menit sebelum';
  if (offset === 60) return '1 jam sebelum';
  if (offset === 1440) return '1 hari sebelum';
  return `${offset} menit sebelum`;
}

export const TAG_COLOR_CLASSES: Record<TagColor, string> = {
  mint: 'text-[#8EE2B8]',
  lavender: 'text-[#A8B5FF]',
  pink: 'text-[#F4A9DF]',
  peach: 'text-[#FBBF98]',
};

export const TAG_DOT_BG_CLASSES: Record<TagColor, string> = {
  mint: 'bg-[#8EE2B8]',
  lavender: 'bg-[#A8B5FF]',
  pink: 'bg-[#F4A9DF]',
  peach: 'bg-[#FBBF98]',
};

/**
 * Plays a gentle two-note harmonic chime using the browser Web Audio API
 * (zero external MP3 dependencies).
 */
export function playChimeSound(variant: 'reminder' | 'pomodoro' = 'reminder'): void {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const notes = variant === 'pomodoro' ? [523.25, 659.25, 783.99] : [587.33, 880.0];

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.14);

      gain.gain.setValueAtTime(0.0001, now + idx * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.14, now + idx * 0.14 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.14 + 0.55);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.14);
      osc.stop(now + idx * 0.14 + 0.6);
    });
  } catch {
    // Ignore autoplay restrictions before user gesture
  }
}
