import { useRef } from 'react';
import {
  Bell,
  BellRing,
  Download,
  RotateCcw,
  Upload,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ReminderOffset, ReminderSettings, Task } from '../types/task';
import {
  formatCountdown,
  formatReminderOffset,
  formatShortDueLabel,
  getDueTimestamp,
  TAG_COLOR_CLASSES,
  toLocalDateString,
} from '../utils/dateAndAudio';

interface RemindersViewProps {
  tasks: Task[];
  settings: ReminderSettings;
  notificationPermission: NotificationPermission | 'unsupported';
  onRequestPermission: () => void;
  onTestNotification: () => void;
  onUpdateSettings: (next: Partial<ReminderSettings>) => void;
  onEditTask: (task: Task) => void;
  onToggleTask: (taskId: string) => void;
  onExportBackup: () => void;
  onImportBackup: (file: File) => void;
  onResetSampleData: () => void;
}

export function RemindersView({
  tasks,
  settings,
  notificationPermission,
  onRequestPermission,
  onTestNotification,
  onUpdateSettings,
  onEditTask,
  onToggleTask,
  onExportBackup,
  onImportBackup,
  onResetSampleData,
}: RemindersViewProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const todayStr = toLocalDateString();

  const activeDeadlines = tasks
    .filter((t) => !t.completed)
    .slice()
    .sort((a, b) => getDueTimestamp(a.dueDate, a.dueTime) - getDueTimestamp(b.dueDate, b.dueTime));

  const permissionStatusText =
    notificationPermission === 'granted'
      ? 'Diizinkan oleh browser'
      : notificationPermission === 'denied'
        ? 'Diblokir di pengaturan browser'
        : notificationPermission === 'unsupported'
          ? 'Browser tidak mendukung Web Notification'
          : 'Belum diaktifkan';

  const offsetOptions: { value: ReminderOffset; label: string }[] = [
    { value: 0, label: 'Tepat waktu' },
    { value: 15, label: '15 menit sebelum' },
    { value: 60, label: '1 jam sebelum' },
    { value: 1440, label: '1 hari sebelum' },
    { value: null, label: 'Nonaktif' },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: Notification & Backup Controls */}
      <div className="lg:col-span-5 space-y-6">
        <section
          aria-label="Pengaturan Notifikasi Web"
          className="bg-[#2E2F50] rounded-[28px] p-6 sm:p-7 shadow-[0_20px_45px_-15px_rgba(32,33,66,0.45)]"
        >
          <div className="flex items-center gap-2.5 mb-2">
            <BellRing className="w-5 h-5 text-[#F4A9DF]" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold text-[#F4A9DF]">
              Notifikasi Pengingat Web
            </h2>
          </div>
          <p className="text-xs text-[#C6CBF5] leading-relaxed mb-5">
            Pengingat muncul otomatis melalui notifikasi browser, suara lonceng lembut, dan kartu
            peringatan di layar saat tenggat tugas mendekat.
          </p>

          <div className="space-y-3">
            {/* Permission status block */}
            <div className="p-3.5 rounded-2xl bg-[#242542] flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-white">Notifikasi Sistem / Browser</p>
                <p
                  className={`text-[11.5px] mt-0.5 ${
                    notificationPermission === 'granted'
                      ? 'text-[#8EE2B8]'
                      : notificationPermission === 'denied'
                        ? 'text-[#FCA5A5]'
                        : 'text-[#A8B5FF]'
                  }`}
                >
                  {permissionStatusText}
                </p>
              </div>
              {notificationPermission !== 'granted' &&
                notificationPermission !== 'unsupported' && (
                  <button
                    type="button"
                    onClick={onRequestPermission}
                    className="px-3.5 py-2 rounded-xl bg-[#A8B5FF] hover:bg-[#bbc5ff] text-[#242542] text-xs font-bold cursor-pointer transition-colors whitespace-nowrap shrink-0"
                  >
                    Aktifkan Izin
                  </button>
                )}
            </div>

            {/* Sound Toggle */}
            <div className="p-3.5 rounded-2xl bg-[#242542] flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                {settings.soundEnabled ? (
                  <Volume2 className="w-4 h-4 text-[#8EE2B8]" aria-hidden="true" />
                ) : (
                  <VolumeX className="w-4 h-4 text-[#9A9CC2]" aria-hidden="true" />
                )}
                <div>
                  <p className="text-xs font-semibold text-white">Suara Lonceng Pengingat</p>
                  <p className="text-[11px] text-[#9A9CC2]">
                    {settings.soundEnabled ? 'Aktif saat waktu tugas tiba' : 'Senyap'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onUpdateSettings({ soundEnabled: !settings.soundEnabled })}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
                  settings.soundEnabled
                    ? 'bg-[#8EE2B8] text-[#242542]'
                    : 'bg-[#36375C] text-[#C6CBF5]'
                }`}
              >
                {settings.soundEnabled ? 'Aktif' : 'Nonaktif'}
              </button>
            </div>

            {/* Default Lead Time */}
            <div className="p-3.5 rounded-2xl bg-[#242542]">
              <label
                htmlFor="default-reminder-offset"
                className="block text-xs font-semibold text-white mb-2"
              >
                Waktu Pengingat Default untuk Tugas Baru
              </label>
              <select
                id="default-reminder-offset"
                value={settings.defaultOffsetMinutes === null ? 'none' : String(settings.defaultOffsetMinutes)}
                onChange={(e) => {
                  const val = e.target.value;
                  onUpdateSettings({
                    defaultOffsetMinutes: val === 'none' ? null : (Number(val) as ReminderOffset),
                  });
                }}
                className="w-full bg-[#2E2F50] text-white text-xs font-medium px-3 py-2.5 rounded-xl border border-white/10 focus:outline-none focus:border-[#F4A9DF]"
              >
                {offsetOptions.map((opt) => (
                  <option key={String(opt.value)} value={opt.value === null ? 'none' : String(opt.value)}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={onTestNotification}
              className="w-full py-2.5 px-4 rounded-xl bg-[#F4A9DF] hover:bg-[#f7bbe6] text-[#242542] text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <Bell className="w-4 h-4" />
              <span>Tes Notifikasi & Suara Sekarang</span>
            </button>
          </div>
        </section>

        {/* Data Backup & Saves Progress Card */}
        <section
          aria-label="Cadangan Data Lokal"
          className="bg-[#2E2F50] rounded-[28px] p-6 sm:p-7 shadow-[0_20px_45px_-15px_rgba(32,33,66,0.45)]"
        >
          <h3 className="font-display text-base font-bold text-[#A8B5FF] mb-1">
            Penyimpanan & Cadangan Data
          </h3>
          <p className="text-xs text-[#9A9CC2] mb-4">
            Semua tugas tersimpan otomatis di browser ini. Anda dapat mengunduh cadangan JSON kapan
            saja.
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onExportBackup}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#242542] hover:bg-[#3A3B63] text-xs font-semibold text-white cursor-pointer transition-colors"
            >
              <Download className="w-3.5 h-3.5 text-[#8EE2B8]" />
              <span>Ekspor JSON</span>
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#242542] hover:bg-[#3A3B63] text-xs font-semibold text-white cursor-pointer transition-colors"
            >
              <Upload className="w-3.5 h-3.5 text-[#A8B5FF]" />
              <span>Impor JSON</span>
            </button>
            <button
              type="button"
              onClick={onResetSampleData}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#242542] hover:bg-[#3A3B63] text-xs font-semibold text-[#FCA5A5] cursor-pointer transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Contoh</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onImportBackup(file);
                e.target.value = '';
              }}
            />
          </div>
        </section>
      </div>

      {/* Right: Chronological Upcoming Deadlines */}
      <section
        aria-label="Linimasa Tenggat Mendatang"
        className="lg:col-span-7 bg-[#2E2F50] rounded-[28px] p-6 sm:p-8 shadow-[0_20px_45px_-15px_rgba(32,33,66,0.45)]"
      >
        <div className="flex items-center justify-between gap-3 mb-5">
          <h2 className="font-display text-lg sm:text-xl font-bold text-[#F4A9DF]">
            Linimasa Tenggat & Pengingat
          </h2>
          <span className="text-xs font-semibold text-[#C6CBF5] tabular-nums">
            {activeDeadlines.length} tugas aktif
          </span>
        </div>

        <div className="space-y-2.5 max-h-[500px] overflow-y-auto slate-scroll pr-1">
          {activeDeadlines.length === 0 ? (
            <div className="py-16 text-center">
              <p className="text-sm text-[#C6CBF5]">Semua tugas sudah selesai.</p>
            </div>
          ) : (
            activeDeadlines.map((task) => {
              const dueInfo = formatShortDueLabel(task.dueDate, task.dueTime, todayStr);
              const countdown = formatCountdown(task.dueDate, task.dueTime);
              const tagClass = TAG_COLOR_CLASSES[task.tagColor] ?? 'text-[#A8B5FF]';

              return (
                <div
                  key={task.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-[#242542]/80 hover:bg-[#36375C] transition-colors"
                >
                  <div className="min-w-0">
                    <button
                      type="button"
                      onClick={() => onEditTask(task)}
                      className="text-left cursor-pointer focus-visible:outline-none"
                    >
                      <p className="text-sm font-semibold text-white">{task.title}</p>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs mt-1 tabular-nums text-[#9A9CC2]">
                        {task.courseOrTag && (
                          <>
                            <span className={`font-semibold ${tagClass}`}>{task.courseOrTag}</span>
                            <span aria-hidden="true">·</span>
                          </>
                        )}
                        <span
                          className={
                            dueInfo.status === 'overdue' ? 'text-[#FCA5A5] font-medium' : ''
                          }
                        >
                          {dueInfo.text}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>Pengingat: {formatReminderOffset(task.reminderOffsetMinutes)}</span>
                      </div>
                    </button>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0">
                    <span
                      className={`text-xs font-semibold tabular-nums ${
                        dueInfo.status === 'overdue'
                          ? 'text-[#FCA5A5]'
                          : dueInfo.status === 'today'
                            ? 'text-[#F4A9DF]'
                            : 'text-[#8EE2B8]'
                      }`}
                    >
                      {countdown}
                    </span>
                    <button
                      type="button"
                      onClick={() => onToggleTask(task.id)}
                      className="px-3 py-1.5 rounded-xl bg-[#2E2F50] hover:bg-[#A8B5FF] hover:text-[#242542] text-xs font-semibold text-[#C6CBF5] cursor-pointer transition-colors whitespace-nowrap"
                    >
                      Selesai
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
