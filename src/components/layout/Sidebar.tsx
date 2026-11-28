import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  FolderKanban,
  BookOpen,
  Cpu,
  Network,
  Package,
  SlidersHorizontal,
  FileSpreadsheet,
  Settings,
  ChevronsUpDown,
  ShieldCheck,
  User,
  Plus,
  X,
} from 'lucide-react';
import { useEngineeringStore } from '../../hooks/useEngineeringStore';

interface NavItem {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
}

interface SidebarProps {
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export function Sidebar({ mobileOpen = false, onCloseMobile }: SidebarProps) {
  const { projects, activeProject, setActiveProjectId } = useEngineeringStore();
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const navigate = useNavigate();

  const coreLinks: NavItem[] = [
    { to: '/', label: 'Overview', icon: LayoutDashboard },
    { to: '/projects', label: 'Projects', icon: FolderKanban },
  ];

  const intelligenceLinks: NavItem[] = [
    {
      to: '/research-intelligence',
      label: 'Research Intelligence',
      icon: BookOpen,
      badge: activeProject.documents.length,
    },
    { to: '/system-analysis', label: 'System Analysis', icon: Cpu },
    { to: '/engineering-architecture', label: 'Architecture', icon: Network },
  ];

  const developmentLinks: NavItem[] = [
    { to: '/components-and-cost', label: 'Components & Cost', icon: Package },
    { to: '/design-refinement', label: 'Design Refinement', icon: SlidersHorizontal },
    { to: '/reports-and-export', label: 'Reports & Export', icon: FileSpreadsheet },
  ];

  const systemLinks: NavItem[] = [{ to: '/settings', label: 'Settings', icon: Settings }];

  const renderLink = (item: NavItem) => {
    const Icon = item.icon;
    return (
      <NavLink
        key={item.to}
        to={item.to}
        end={item.to === '/'}
        onClick={() => onCloseMobile?.()}
        className={({ isActive }) =>
          `flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-[4px] text-[12px] transition-colors whitespace-nowrap ${
            isActive
              ? 'bg-[#1C232B] text-[#9acbff] font-medium shadow-[inset_2px_0_0_0_#4B8DCA]'
              : 'text-[#9BA8B5] hover:bg-[#1C232B]/70 hover:text-[#E6EBF0]'
          }`
        }
      >
        <span className="flex items-center gap-2 min-w-0">
          <Icon className="w-4 h-4 shrink-0" />
          <span className="truncate">{item.label}</span>
        </span>
        {typeof item.badge === 'number' && (
          <span className="font-mono text-[10px] px-1.5 py-0.5 rounded-[2px] bg-[#52B8C5]/15 text-[#72d5e2] font-medium tabular-nums">
            {item.badge}
          </span>
        )}
      </NavLink>
    );
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-30 lg:hidden no-print"
          onClick={() => onCloseMobile?.()}
          aria-hidden="true"
        />
      )}
      <aside
        className={`fixed left-0 top-0 h-screen w-60 bg-[#0b0e12] border-r border-[#2A333D] z-40 flex flex-col justify-between select-none no-print transition-transform duration-150 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
      <div className="flex flex-col min-h-0">
        {/* Brand Header */}
        <div className="h-[52px] px-3 flex items-center justify-between bg-[#161B21] border-b border-[#2A333D] shrink-0">
          <button
            type="button"
            onClick={() => {
              navigate('/');
              onCloseMobile?.();
            }}
            className="flex items-center gap-2.5 text-left min-w-0"
          >
            <svg
              width="26"
              height="26"
              viewBox="0 0 28 28"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="shrink-0"
              aria-hidden="true"
            >
              <rect x="1" y="1" width="26" height="26" rx="3" fill="#101317" stroke="#4B8DCA" strokeWidth="1.5" />
              <path d="M7 9H15.5C17.433 9 19 10.567 19 12.5C19 14.433 17.433 16 15.5 16H7V9Z" stroke="#9acbff" strokeWidth="1.6" />
              <path d="M13 16L19.5 21M7 16V21" stroke="#52B8C5" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
            <div className="flex flex-col min-w-0">
              <span className="text-[13px] font-bold tracking-tight text-[#E6EBF0] leading-tight truncate">
                RE:BUILD
              </span>
              <span className="font-mono text-[9px] text-[#687786] tracking-wider uppercase truncate">
                ENG INTELLIGENCE
              </span>
            </div>
          </button>
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="font-mono text-[10px] px-1.5 py-0.5 rounded-[2px] bg-[#1C232B] text-[#72d5e2] border border-[#2A333D]">
              R&amp;D
            </span>
            {mobileOpen && (
              <button
                type="button"
                onClick={() => onCloseMobile?.()}
                aria-label="Close navigation menu"
                className="p-1 rounded text-[#9BA8B5] hover:text-[#E6EBF0] lg:hidden"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Active Project Selector */}
        <div className="p-2 relative">
          <button
            type="button"
            onClick={() => setSwitcherOpen((o) => !o)}
            aria-expanded={switcherOpen}
            aria-label="Switch active engineering project"
            className="w-full p-2 rounded-[4px] bg-[#161B21] hover:bg-[#1C232B] border border-[#2A333D] transition-colors flex items-center justify-between text-left"
          >
            <div className="flex flex-col min-w-0 pr-1">
              <span className="font-mono text-[9px] text-[#687786] uppercase tracking-wider">
                Active Project
              </span>
              <span className="font-mono text-[11px] text-[#E6EBF0] font-medium truncate">
                {activeProject.code}: {activeProject.facilityTag}
              </span>
            </div>
            <ChevronsUpDown className="w-3.5 h-3.5 text-[#687786] shrink-0" />
          </button>

          {switcherOpen && (
            <div className="absolute left-2 right-2 top-[58px] bg-[#1C232B] border border-[#4B8DCA] rounded-[4px] z-50 divide-y divide-[#2A333D]">
              <div className="max-h-56 overflow-y-auto divide-y divide-[#2A333D]">
                {projects.map((proj) => (
                  <button
                    key={proj.id}
                    type="button"
                    onClick={() => {
                      setActiveProjectId(proj.id);
                      setSwitcherOpen(false);
                    }}
                    className={`w-full px-2.5 py-2 text-left hover:bg-[#272a2e] transition-colors flex flex-col ${
                      proj.id === activeProject.id ? 'bg-[#4B8DCA]/15' : ''
                    }`}
                  >
                    <span className="font-mono text-[11px] font-semibold text-[#9acbff]">
                      {proj.code} · {proj.discipline}
                    </span>
                    <span className="text-[11px] text-[#E6EBF0] truncate">{proj.name}</span>
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  setSwitcherOpen(false);
                  navigate('/projects/new');
                }}
                className="w-full px-2.5 py-2 text-left text-[11px] font-medium text-[#72d5e2] hover:bg-[#272a2e] flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Initialize New Project</span>
              </button>
            </div>
          )}
        </div>

        {/* Navigation Sections */}
        <nav aria-label="Primary Sidebar Navigation" className="overflow-y-auto px-2 py-1 space-y-3">
          <div className="space-y-0.5">
            <div className="px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#687786]">
              CORE
            </div>
            {coreLinks.map(renderLink)}
          </div>

          <div className="space-y-0.5">
            <div className="px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#687786]">
              INTELLIGENCE
            </div>
            {intelligenceLinks.map(renderLink)}
          </div>

          <div className="space-y-0.5">
            <div className="px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#687786]">
              DEVELOPMENT
            </div>
            {developmentLinks.map(renderLink)}
          </div>

          <div className="space-y-0.5">
            <div className="px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#687786]">
              SYSTEM
            </div>
            {systemLinks.map(renderLink)}
          </div>
        </nav>
      </div>

      {/* Bottom Vault & User Card */}
      <div className="p-2 border-t border-[#2A333D] bg-[#0b0e12] space-y-2 shrink-0">
        <div className="p-2 rounded-[4px] bg-[#161B21] border border-[#2A333D] space-y-1">
          <div className="flex items-center justify-between font-mono text-[10px]">
            <span className="flex items-center gap-1.5 text-[#9BA8B5]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#34D399]" />
              <span>Evidence Corpus</span>
            </span>
            <span className="text-[#E6EBF0] font-medium tabular-nums">
              {activeProject.documents.length} Docs
            </span>
          </div>
          <div className="flex items-center justify-between font-mono text-[10px]">
            <span className="text-[#687786]">Active Analysis</span>
            <span className="text-[#9acbff] truncate max-w-[115px]">{activeProject.code}</span>
          </div>
        </div>

        <div className="px-1.5 py-1 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-7 h-7 rounded-full bg-[#4B8DCA] flex items-center justify-center shrink-0">
              <User className="w-4 h-4 text-[#101317]" />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-[12px] font-semibold text-[#E6EBF0] leading-tight truncate">
                Dr. K. Vance
              </span>
              <span className="font-mono text-[10px] text-[#687786] truncate">R&amp;D Lead</span>
            </div>
          </div>
        </div>
      </div>
    </aside>
    </>
  );
}
