import { Plus } from 'lucide-react';
import { AppView } from '../types/task';

interface TopBarProps {
  activeView: AppView;
  onChangeView: (view: AppView) => void;
  onOpenNewTask: () => void;
  onOpenCommands: () => void;
  upcomingDueCount: number;
}

export function TopBar({
  activeView,
  onChangeView,
  onOpenNewTask,
  onOpenCommands,
  upcomingDueCount,
}: TopBarProps) {
  const navItems: { id: AppView; label: string }[] = [
    { id: 'tasks', label: 'Tugas' },
    { id: 'calendar', label: 'Kalender' },
    { id: 'reminders', label: upcomingDueCount > 0 ? `Pengingat (${upcomingDueCount})` : 'Pengingat' },
  ];

  return (
    <header className="w-full max-w-[1160px] mx-auto px-4 sm:px-6 pt-5 pb-3">
      <div className="flex flex-wrap items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => onChangeView('tasks')}
          className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#1E1F3B] hover:opacity-85 transition-opacity whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2E2F50] rounded-lg"
        >
          alfa tasklist
        </button>

        {/* Zone 2: Clean single-line text nav links */}
        <nav
          aria-label="Navigasi utama"
          className="order-3 sm:order-2 w-full sm:w-auto flex items-center justify-start sm:justify-center gap-6 text-sm font-semibold overflow-x-auto pb-1 sm:pb-0"
        >
          {navItems.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeView(item.id)}
                className={`relative py-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2E2F50] rounded ${
                  isActive
                    ? 'text-[#1E1F3B]'
                    : 'text-[#2E2F50]/75 hover:text-[#1E1F3B]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 right-0 bottom-0.5 h-0.5 bg-[#2E2F50] rounded-full"
                  />
                )}
              </button>
            );
          })}
          <button
            type="button"
            onClick={onOpenCommands}
            className="py-2 text-[#2E2F50]/75 hover:text-[#1E1F3B] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2E2F50] rounded"
            title="Buka palet perintah cepat (Ctrl+K)"
          >
            Commands
          </button>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="order-2 sm:order-3 shrink-0">
          <button
            type="button"
            onClick={onOpenNewTask}
            className="inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-full bg-[#2E2F50] hover:bg-[#383960] text-white text-sm font-semibold shadow-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <Plus className="w-4 h-4 text-[#F4A9DF]" aria-hidden="true" />
            <span>Tambah Tugas</span>
          </button>
        </div>
      </div>
    </header>
  );
}
