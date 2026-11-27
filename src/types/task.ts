export type TagColor = 'mint' | 'lavender' | 'pink' | 'peach';

export type ReminderOffset = 0 | 15 | 60 | 1440 | null;

export type AppView = 'tasks' | 'calendar' | 'reminders';

export type TodayFilter = 'today' | 'all' | 'pending' | 'completed';

export interface TaskList {
  id: string;
  name: string;
  accentColor: TagColor;
  isDefault?: boolean;
}

export interface Task {
  id: string;
  title: string;
  listId: string;
  courseOrTag: string;
  tagColor: TagColor;
  dueDate: string; // YYYY-MM-DD
  dueTime: string; // HH:mm
  reminderOffsetMinutes: ReminderOffset;
  completed: boolean;
  notified: boolean;
  snoozedUntil: number | null;
  important: boolean;
  notes: string;
  createdAt: number;
}

export interface PomodoroState {
  mode: 'focus' | 'break';
  secondsLeft: number;
  isRunning: boolean;
  completedSessions: number;
  focusMinutes: number;
  breakMinutes: number;
}

export interface ReminderSettings {
  browserNotificationEnabled: boolean;
  soundEnabled: boolean;
  defaultOffsetMinutes: ReminderOffset;
}

export interface ActiveAlert {
  id: string;
  taskId: string | null;
  title: string;
  subtitle: string;
  dueLabel: string;
  triggeredAt: number;
  kind: 'task' | 'pomodoro' | 'test';
}
