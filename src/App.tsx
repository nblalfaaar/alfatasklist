/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Bell, CheckCircle2 } from 'lucide-react';
import { AlertToastStack } from './components/AlertToastStack';
import { CalendarView } from './components/CalendarView';
import { CommandPalette } from './components/CommandPalette';
import { ListsCard } from './components/ListsCard';
import { PomodoroCard } from './components/PomodoroCard';
import { RemindersView } from './components/RemindersView';
import { TaskModal } from './components/TaskModal';
import { TodayTasksCard } from './components/TodayTasksCard';
import { TopBar } from './components/TopBar';
import {
  ActiveAlert,
  AppView,
  PomodoroState,
  ReminderOffset,
  ReminderSettings,
  TagColor,
  Task,
  TaskList,
} from './types/task';
import {
  formatShortDueLabel,
  getDueTimestamp,
  getReminderTimestamp,
  playChimeSound,
  toLocalDateString,
} from './utils/dateAndAudio';
import {
  createInitialLists,
  createInitialTasks,
  loadLists,
  loadPomodoro,
  loadSettings,
  loadTasks,
  saveLists,
  savePomodoro,
  saveSettings,
  saveTasks,
} from './utils/storage';

export default function App() {
  const [tasks, setTasks] = useState<Task[]>(() => loadTasks());
  const [lists, setLists] = useState<TaskList[]>(() => loadLists());
  const [activeListId, setActiveListId] = useState<string>(() => loadLists()[0]?.id ?? 'list-kuliah');
  const [settings, setSettings] = useState<ReminderSettings>(() => loadSettings());
  const [pomodoro, setPomodoro] = useState<PomodoroState>(() => loadPomodoro());

  const [activeView, setActiveView] = useState<AppView>('tasks');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [modalDefaultDate, setModalDefaultDate] = useState<string | undefined>(undefined);
  const [isCommandOpen, setIsCommandOpen] = useState(false);
  const [alerts, setAlerts] = useState<ActiveAlert[]>([]);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const [notificationPermission, setNotificationPermission] = useState<
    NotificationPermission | 'unsupported'
  >(() => {
    if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
    return Notification.permission;
  });

  // Sync to localStorage
  useEffect(() => saveTasks(tasks), [tasks]);
  useEffect(() => saveLists(lists), [lists]);
  useEffect(() => saveSettings(settings), [settings]);
  useEffect(() => savePomodoro(pomodoro), [pomodoro]);

  // Keep latest settings & permission accessible inside intervals
  const settingsRef = useRef(settings);
  settingsRef.current = settings;
  const permissionRef = useRef(notificationPermission);
  permissionRef.current = notificationPermission;

  const fireBrowserNotification = useCallback((title: string, body: string) => {
    if (
      typeof window !== 'undefined' &&
      'Notification' in window &&
      permissionRef.current === 'granted' &&
      settingsRef.current.browserNotificationEnabled
    ) {
      try {
        new Notification(title, {
          body,
          tag: `${title}-${body}`.slice(0, 48),
        });
      } catch {
        // Ignore environment notification errors
      }
    }
  }, []);

  const pushAlert = useCallback(
    (alert: Omit<ActiveAlert, 'id' | 'triggeredAt'>, soundKind: 'reminder' | 'pomodoro' = 'reminder') => {
      const id = `alert-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setAlerts((prev) => [{ ...alert, id, triggeredAt: Date.now() }, ...prev].slice(0, 4));
      if (settingsRef.current.soundEnabled) {
        playChimeSound(soundKind);
      }
      fireBrowserNotification(alert.title, `${alert.subtitle} · ${alert.dueLabel}`);
    },
    [fireBrowserNotification]
  );

  // Pomodoro countdown tick
  useEffect(() => {
    if (!pomodoro.isRunning) return;
    const timer = window.setInterval(() => {
      setPomodoro((prev) => {
        if (!prev.isRunning) return prev;
        if (prev.secondsLeft > 1) {
          return { ...prev, secondsLeft: prev.secondsLeft - 1 };
        }
        // Completed cycle
        const nextMode = prev.mode === 'focus' ? 'break' : 'focus';
        const nextSeconds =
          nextMode === 'focus' ? prev.focusMinutes * 60 : prev.breakMinutes * 60;
        const nextSessions =
          prev.mode === 'focus' ? prev.completedSessions + 1 : prev.completedSessions;

        pushAlert(
          {
            taskId: null,
            title:
              prev.mode === 'focus'
                ? 'Sesi Fokus 25 Menit Selesai'
                : 'Waktu Istirahat Selesai',
            subtitle:
              prev.mode === 'focus'
                ? 'Waktunya istirahat sejenak 5 menit.'
                : 'Siap memulai sesi fokus berikutnya?',
            dueLabel: 'Pomodoro Timer',
            kind: 'pomodoro',
          },
          'pomodoro'
        );

        return {
          ...prev,
          mode: nextMode,
          secondsLeft: nextSeconds,
          isRunning: false,
          completedSessions: nextSessions,
        };
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [pomodoro.isRunning, pushAlert]);

  // Proactive Reminder Scheduler (checks every 10s)
  useEffect(() => {
    const checkReminders = () => {
      const now = Date.now();
      const todayStr = toLocalDateString();

      setTasks((prev) => {
        let changed = false;
        const nextTasks = prev.map((task) => {
          if (task.completed) return task;

          // Check snoozed alarm first
          if (task.snoozedUntil !== null && task.snoozedUntil <= now) {
            changed = true;
            const dueInfo = formatShortDueLabel(task.dueDate, task.dueTime, todayStr);
            pushAlert({
              taskId: task.id,
              title: task.title,
              subtitle: task.courseOrTag || 'Tugas',
              dueLabel: dueInfo.text,
              kind: 'task',
            });
            return { ...task, notified: true, snoozedUntil: null };
          }

          // Check scheduled offset alarm (only trigger if within last 24h so old seed tasks don't spam)
          if (!task.notified && task.reminderOffsetMinutes !== null) {
            const reminderMs = getReminderTimestamp(
              task.dueDate,
              task.dueTime,
              task.reminderOffsetMinutes
            );
            const dueMs = getDueTimestamp(task.dueDate, task.dueTime);
            if (reminderMs !== null && reminderMs <= now && now - dueMs < 12 * 60 * 60 * 1000) {
              changed = true;
              const dueInfo = formatShortDueLabel(task.dueDate, task.dueTime, todayStr);
              pushAlert({
                taskId: task.id,
                title: task.title,
                subtitle: task.courseOrTag || 'Pengingat Tugas',
                dueLabel: dueInfo.text,
                kind: 'task',
              });
              return { ...task, notified: true };
            }
          }

          return task;
        });

        return changed ? nextTasks : prev;
      });
    };

    checkReminders();
    const interval = window.setInterval(checkReminders, 10000);
    return () => window.clearInterval(interval);
  }, [pushAlert]);

  // Keyboard shortcuts (Ctrl/Cmd + K for Commands, Escape to close overlays)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsCommandOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setIsCommandOpen(false);
        setIsModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const showTransientStatus = (msg: string) => {
    setStatusMessage(msg);
    window.setTimeout(() => {
      setStatusMessage((curr) => (curr === msg ? null : curr));
    }, 3500);
  };

  // Task handlers
  const handleToggleTask = (taskId: string) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? {
              ...t,
              completed: !t.completed,
              snoozedUntil: null,
            }
          : t
      )
    );
  };

  const handleDeleteTask = (taskId: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
  };

  const handleSaveTaskModal = (payload: {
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
  }) => {
    if (payload.id) {
      setTasks((prev) =>
        prev.map((t) =>
          t.id === payload.id
            ? {
                ...t,
                ...payload,
                notified: false,
                snoozedUntil: null,
              }
            : t
        )
      );
      showTransientStatus('Perubahan tugas tersimpan.');
    } else {
      const newTask: Task = {
        id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: payload.title,
        listId: payload.listId,
        courseOrTag: payload.courseOrTag,
        tagColor: payload.tagColor,
        dueDate: payload.dueDate,
        dueTime: payload.dueTime,
        reminderOffsetMinutes: payload.reminderOffsetMinutes,
        completed: false,
        notified: false,
        snoozedUntil: null,
        important: payload.important,
        notes: payload.notes,
        createdAt: Date.now(),
      };
      setTasks((prev) => [newTask, ...prev]);
      showTransientStatus('Tugas baru ditambahkan.');
    }
  };

  const handleQuickAddToList = (payload: {
    title: string;
    listId: string;
    dueDate: string;
    dueTime: string;
    courseOrTag: string;
    tagColor: TagColor;
  }) => {
    const newTask: Task = {
      id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: payload.title,
      listId: payload.listId,
      courseOrTag: payload.courseOrTag,
      tagColor: payload.tagColor,
      dueDate: payload.dueDate,
      dueTime: payload.dueTime,
      reminderOffsetMinutes: settings.defaultOffsetMinutes,
      completed: false,
      notified: false,
      snoozedUntil: null,
      important: false,
      notes: '',
      createdAt: Date.now(),
    };
    setTasks((prev) => [newTask, ...prev]);
  };

  const handleQuickAddToday = (payload: {
    title: string;
    dueDate: string;
    dueTime: string;
    tagColor: TagColor;
  }) => {
    const defaultDailyList =
      lists.find((l) => l.id === 'list-harian')?.id ?? lists[0]?.id ?? 'list-kuliah';
    const newTask: Task = {
      id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: payload.title,
      listId: defaultDailyList,
      courseOrTag: 'harian',
      tagColor: payload.tagColor,
      dueDate: payload.dueDate,
      dueTime: payload.dueTime,
      reminderOffsetMinutes: settings.defaultOffsetMinutes,
      completed: false,
      notified: false,
      snoozedUntil: null,
      important: false,
      notes: '',
      createdAt: Date.now(),
    };
    setTasks((prev) => [newTask, ...prev]);
  };

  // List handlers
  const handleCreateList = (name: string, accentColor: TagColor) => {
    const newList: TaskList = {
      id: `list-${Date.now()}`,
      name,
      accentColor,
    };
    setLists((prev) => [...prev, newList]);
    setActiveListId(newList.id);
  };

  const handleDeleteList = (listId: string) => {
    const fallbackId = lists.find((l) => l.id !== listId)?.id ?? 'list-kuliah';
    setLists((prev) => prev.filter((l) => l.id !== listId));
    setTasks((prev) =>
      prev.map((t) => (t.listId === listId ? { ...t, listId: fallbackId } : t))
    );
    if (activeListId === listId) setActiveListId(fallbackId);
  };

  // Notification & backup handlers
  const handleRequestPermission = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setNotificationPermission('unsupported');
      return;
    }
    try {
      const result = await Notification.requestPermission();
      setNotificationPermission(result);
      if (result === 'granted') {
        showTransientStatus('Izin notifikasi browser aktif.');
      }
    } catch {
      // ignore
    }
  };

  const handleTestNotification = () => {
    pushAlert({
      taskId: null,
      title: 'Pengingat Tugas Aktif!',
      subtitle: 'Notifikasi suara & banner web berjalan lancar',
      dueLabel: 'Tes Sekarang',
      kind: 'test',
    });
  };

  const handleExportBackup = () => {
    const data = JSON.stringify({ lists, tasks, settings, exportedAt: new Date().toISOString() }, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `minimal-tasklist-backup-${toLocalDateString()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showTransientStatus('Cadangan JSON berhasil diunduh.');
  };

  const handleImportBackup = async (file: File) => {
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (Array.isArray(parsed.tasks) && Array.isArray(parsed.lists)) {
        setLists(parsed.lists);
        setTasks(parsed.tasks);
        if (parsed.settings) setSettings((s) => ({ ...s, ...parsed.settings }));
        if (parsed.lists[0]?.id) setActiveListId(parsed.lists[0].id);
        showTransientStatus('Data tugas berhasil dipulihkan dari JSON.');
      } else {
        showTransientStatus('Format file JSON tidak dikenali.');
      }
    } catch {
      showTransientStatus('Gagal membaca file JSON.');
    }
  };

  const handleResetSampleData = () => {
    const initialLists = createInitialLists();
    const initialTasks = createInitialTasks();
    setLists(initialLists);
    setTasks(initialTasks);
    setActiveListId(initialLists[0].id);
    showTransientStatus('Contoh tugas kuliah & harian dipulihkan.');
  };

  // Alert banner actions
  const handleDismissAlert = (alertId: string) => {
    setAlerts((prev) => prev.filter((a) => a.id !== alertId));
  };

  const handleSnoozeAlert = (alertId: string, taskId: string | null) => {
    if (taskId) {
      const snoozeTime = Date.now() + 15 * 60 * 1000;
      setTasks((prev) =>
        prev.map((t) => (t.id === taskId ? { ...t, snoozedUntil: snoozeTime } : t))
      );
      showTransientStatus('Pengingat ditunda 15 menit.');
    }
    handleDismissAlert(alertId);
  };

  const handleCompleteFromAlert = (alertId: string, taskId: string | null) => {
    if (taskId) {
      setTasks((prev) =>
        prev.map((t) =>
          t.id === taskId ? { ...t, completed: true, snoozedUntil: null } : t
        )
      );
      showTransientStatus('Tugas ditandai selesai.');
    }
    handleDismissAlert(alertId);
  };

  // Compute upcoming / today due summary
  const upcomingDueCount = useMemo(() => {
    const todayStr = toLocalDateString();
    return tasks.filter((t) => !t.completed && t.dueDate <= todayStr).length;
  }, [tasks]);

  return (
    <div className="min-h-screen flex flex-col relative overflow-x-hidden">
      {/* Subtle atmospheric decorative shapes matching the soft rounded background in the reference */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden -z-10"
      >
        <div className="absolute -top-32 -left-24 w-[420px] h-[420px] rounded-full bg-white/15 blur-3xl" />
        <div className="absolute top-1/4 -right-28 w-[460px] h-[460px] rounded-full bg-[#E8C5FF]/30 blur-3xl" />
      </div>

      <TopBar
        activeView={activeView}
        onChangeView={setActiveView}
        onOpenNewTask={() => {
          setEditingTask(null);
          setModalDefaultDate(undefined);
          setIsModalOpen(true);
        }}
        onOpenCommands={() => setIsCommandOpen(true)}
        upcomingDueCount={upcomingDueCount}
      />

      <main className="flex-1 w-full max-w-[1160px] mx-auto px-4 sm:px-6 pt-3 pb-12">
        {/* Quiet contextual notification permission prompt or transient status */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          {statusMessage ? (
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#2E2F50] bg-white/75 backdrop-blur-sm px-3.5 py-1.5 rounded-full">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#16A34A]" />
              <span>{statusMessage}</span>
            </div>
          ) : (
            <div className="text-xs sm:text-sm font-medium text-[#2E2F50]/85">
              <span>Progres tersimpan otomatis</span>
              <span aria-hidden="true" className="mx-2">
                ·
              </span>
              <span className="tabular-nums">
                {tasks.filter((t) => !t.completed).length} tugas aktif
              </span>
            </div>
          )}

          {notificationPermission === 'default' && (
            <button
              type="button"
              onClick={handleRequestPermission}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2E2F50] hover:text-[#191A30] underline underline-offset-4 cursor-pointer"
            >
              <Bell className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Aktifkan Notifikasi Browser</span>
            </button>
          )}
        </div>

        {/* Outer soft translucent bento frame matching the reference layout */}
        <div className="rounded-[34px] border border-white/30 bg-white/12 p-4 sm:p-6 backdrop-blur-[2px]">
          {activeView === 'tasks' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              {/* Left Column: Pomodoro Timer + Infinite Lists */}
              <div className="lg:col-span-5 flex flex-col gap-6">
                <PomodoroCard
                  pomodoro={pomodoro}
                  onToggleRun={() =>
                    setPomodoro((prev) => ({ ...prev, isRunning: !prev.isRunning }))
                  }
                  onReset={() =>
                    setPomodoro((prev) => ({
                      ...prev,
                      isRunning: false,
                      secondsLeft:
                        prev.mode === 'focus'
                          ? prev.focusMinutes * 60
                          : prev.breakMinutes * 60,
                    }))
                  }
                  onSwitchMode={(mode) =>
                    setPomodoro((prev) => ({
                      ...prev,
                      mode,
                      isRunning: false,
                      secondsLeft:
                        mode === 'focus' ? prev.focusMinutes * 60 : prev.breakMinutes * 60,
                    }))
                  }
                />

                <div className="flex-1">
                  <ListsCard
                    lists={lists}
                    activeListId={activeListId}
                    onSelectList={setActiveListId}
                    onCreateList={handleCreateList}
                    onDeleteList={handleDeleteList}
                    tasks={tasks}
                    onToggleTask={handleToggleTask}
                    onEditTask={(task) => {
                      setEditingTask(task);
                      setModalDefaultDate(undefined);
                      setIsModalOpen(true);
                    }}
                    onDeleteTask={handleDeleteTask}
                    onQuickAddTask={handleQuickAddToList}
                  />
                </div>
              </div>

              {/* Right Tall Column: Today Tasks */}
              <div className="lg:col-span-7">
                <TodayTasksCard
                  tasks={tasks}
                  onToggleTask={handleToggleTask}
                  onEditTask={(task) => {
                    setEditingTask(task);
                    setModalDefaultDate(undefined);
                    setIsModalOpen(true);
                  }}
                  onDeleteTask={handleDeleteTask}
                  onQuickAddToday={handleQuickAddToday}
                />
              </div>
            </div>
          )}

          {activeView === 'calendar' && (
            <CalendarView
              tasks={tasks}
              lists={lists}
              onToggleTask={handleToggleTask}
              onEditTask={(task) => {
                setEditingTask(task);
                setModalDefaultDate(undefined);
                setIsModalOpen(true);
              }}
              onDeleteTask={handleDeleteTask}
              onAddTaskForDate={(dateStr) => {
                setEditingTask(null);
                setModalDefaultDate(dateStr);
                setIsModalOpen(true);
              }}
            />
          )}

          {activeView === 'reminders' && (
            <RemindersView
              tasks={tasks}
              settings={settings}
              notificationPermission={notificationPermission}
              onRequestPermission={handleRequestPermission}
              onTestNotification={handleTestNotification}
              onUpdateSettings={(next) => setSettings((prev) => ({ ...prev, ...next }))}
              onEditTask={(task) => {
                setEditingTask(task);
                setModalDefaultDate(undefined);
                setIsModalOpen(true);
              }}
              onToggleTask={handleToggleTask}
              onExportBackup={handleExportBackup}
              onImportBackup={handleImportBackup}
              onResetSampleData={handleResetSampleData}
            />
          )}
        </div>
      </main>

      <TaskModal
        isOpen={isModalOpen}
        editingTask={editingTask}
        defaultDate={modalDefaultDate}
        defaultListId={activeListId}
        defaultOffset={settings.defaultOffsetMinutes}
        lists={lists}
        onClose={() => {
          setIsModalOpen(false);
          setEditingTask(null);
        }}
        onSave={handleSaveTaskModal}
      />

      <CommandPalette
        isOpen={isCommandOpen}
        tasks={tasks}
        onClose={() => setIsCommandOpen(false)}
        onNavigate={setActiveView}
        onOpenNewTask={() => {
          setEditingTask(null);
          setModalDefaultDate(undefined);
          setIsModalOpen(true);
        }}
        onTogglePomodoro={() =>
          setPomodoro((prev) => ({ ...prev, isRunning: !prev.isRunning }))
        }
        onEditTask={(task) => {
          setEditingTask(task);
          setModalDefaultDate(undefined);
          setIsModalOpen(true);
        }}
        onToggleTask={handleToggleTask}
      />

      <AlertToastStack
        alerts={alerts}
        onDismiss={handleDismissAlert}
        onSnooze={handleSnoozeAlert}
        onCompleteTask={handleCompleteFromAlert}
      />
    </div>
  );
}
