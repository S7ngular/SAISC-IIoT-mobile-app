import { Activity, LayoutDashboard, Sliders, Terminal } from 'lucide-react';
import type { TabId } from '../types/saisc';
import { triggerImpact } from '../utils/haptics';

interface BottomNavProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
  estopActive: boolean;
}

const NAV_ITEMS: Array<{
  id: TabId;
  label: string;
  Icon: typeof LayoutDashboard;
}> = [
  { id: 'overview', label: 'VISÃO GERAL', Icon: LayoutDashboard },
  { id: 'telemetry', label: 'TELEMETRIA', Icon: Activity },
  { id: 'actuation', label: 'ATUAÇÃO', Icon: Sliders },
  { id: 'system', label: 'SISTEMA', Icon: Terminal },
];

export function BottomNav({ activeTab, onSelectTab, estopActive }: BottomNavProps) {
  return (
    <nav
      aria-label="Navegação Principal"
      className="fixed bottom-0 left-0 right-0 z-50 bg-surface-container-lowest/95 backdrop-blur-md border-t border-outline-variant pb-safe"
    >
      <div className="max-w-lg mx-auto grid grid-cols-4">
        {NAV_ITEMS.map(({ id, label, Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => {
                if (id !== activeTab) {
                  triggerImpact('light');
                  onSelectTab(id);
                }
              }}
              className={`relative min-h-[58px] flex flex-col items-center justify-center gap-1 px-1 py-2 transition-all cursor-pointer active:scale-95 ${
                isActive
                  ? 'text-primary-container bg-surface-container-high/55 border-t-2 border-primary-container'
                  : 'text-on-surface-variant opacity-75 hover:opacity-100 hover:text-primary border-t-2 border-transparent'
              }`}
            >
              <div className="relative">
                <Icon className="w-5 h-5" strokeWidth={isActive ? 2.25 : 1.75} />
                {id === 'overview' && estopActive && (
                  <span className="absolute -top-1 -right-1.5 w-2.5 h-2.5 rounded-full bg-[#ef4444] border border-surface-container-lowest animate-pulse" />
                )}
              </div>
              <span
                className={`text-[10px] font-mono tracking-wider uppercase leading-none ${
                  isActive ? 'font-bold text-primary' : 'font-medium'
                }`}
              >
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
