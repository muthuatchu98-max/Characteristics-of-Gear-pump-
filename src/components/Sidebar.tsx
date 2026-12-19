import React from 'react';
import {
  LayoutDashboard,
  BookOpen,
  Target,
  Sigma,
  Cpu,
  ListChecks,
  PlayCircle,
  Table2,
  Calculator,
  LineChart,
  CheckCircle2,
  HelpCircle,
  History,
  FileText,
  Library,
  Info,
  X,
} from 'lucide-react';
import { NavSectionId } from '../types/lab';

interface NavItem {
  id: NavSectionId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface NavGroup {
  title: string;
  items: NavItem[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    title: 'Overview',
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { id: 'introduction', label: 'Introduction', icon: BookOpen },
      { id: 'objectives', label: 'Objectives', icon: Target },
    ],
  },
  {
    title: 'Theory & Rig',
    items: [
      { id: 'theory', label: 'Theory', icon: Sigma },
      { id: 'apparatus', label: 'Apparatus', icon: Cpu },
      { id: 'procedure', label: 'Procedure', icon: ListChecks },
    ],
  },
  {
    title: 'Experiment',
    items: [
      { id: 'simulation', label: 'Simulation', icon: PlayCircle },
      { id: 'observations', label: 'Observations', icon: Table2 },
      { id: 'calculations', label: 'Calculations', icon: Calculator },
      { id: 'graphs', label: 'Graphs', icon: LineChart },
    ],
  },
  {
    title: 'Analysis & Report',
    items: [
      { id: 'results', label: 'Results', icon: CheckCircle2 },
      { id: 'viva', label: 'Viva Voce', icon: HelpCircle },
      { id: 'history', label: 'History', icon: History },
      { id: 'report', label: 'Lab Report', icon: FileText },
      { id: 'resources', label: 'Resources & Safety', icon: Library },
      { id: 'about', label: 'About Lab', icon: Info },
    ],
  },
];

interface SidebarProps {
  activeSection: NavSectionId;
  onSelect: (id: NavSectionId) => void;
  trialCount: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeSection,
  onSelect,
  trialCount,
  mobileOpen,
  onCloseMobile,
}) => {
  const handleSelect = (id: NavSectionId) => {
    onSelect(id);
    onCloseMobile();
  };

  const navContent = (
    <div className="flex flex-col h-full bg-navy-900 text-slate-200 select-none">
      {/* Brand header */}
      <div className="px-5 py-5 border-b border-white/10 flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-xs font-medium text-teal-400 tracking-wide">
            Civil Engineering Dept.
          </p>
          <h1 className="text-[15px] font-bold text-white leading-snug mt-0.5">
            Hydraulics Virtual Lab
          </h1>
          <p className="text-[11px] text-slate-400 mt-1">
            Gear Pump Characteristics
          </p>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
          aria-label="Close navigation menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation groups */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5" aria-label="Laboratory sections">
        {NAV_GROUPS.map((group) => (
          <div key={group.title}>
            <div className="px-2.5 pb-1.5 text-[11px] font-semibold text-slate-400 tracking-wide">
              {group.title}
            </div>
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = activeSection === item.id;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => handleSelect(item.id)}
                      className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-[13px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                        active
                          ? 'bg-teal-600/20 text-white ring-1 ring-teal-500/40'
                          : 'text-slate-300 hover:text-white hover:bg-white/5'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0 truncate">
                        <Icon
                          className={`w-4 h-4 shrink-0 ${
                            active ? 'text-teal-400' : 'text-slate-400'
                          }`}
                        />
                        <span className="truncate">{item.label}</span>
                      </span>
                      {item.id === 'observations' && trialCount > 0 && (
                        <span className="font-mono text-[11px] text-teal-300 tabular-nums">
                          {trialCount}
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Quiet footer info */}
      <div className="px-5 py-3.5 border-t border-white/10 text-[11px] text-slate-400">
        Recorded trials: <span className="font-mono text-white tabular-nums">{trialCount}</span>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 h-screen sticky top-0 no-print">
        {navContent}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden no-print">
          <div
            className="absolute inset-0 bg-slate-950/60 backdrop-blur-[1px]"
            onClick={onCloseMobile}
          />
          <aside className="relative w-72 max-w-[85vw] h-full shadow-2xl">{navContent}</aside>
        </div>
      )}
    </>
  );
};
