import { Link } from 'react-router-dom';
import {
  Search,
  Download,
  Bell,
  HelpCircle,
  PanelRightOpen,
  PanelRightClose,
  User,
  Menu,
} from 'lucide-react';
import { useEngineeringStore } from '../../hooks/useEngineeringStore';

interface TopBarProps {
  sectionTitle: string;
  onOpenMobileMenu?: () => void;
}

export function TopBar({ sectionTitle, onOpenMobileMenu }: TopBarProps) {
  const {
    activeProject,
    copilotOpen,
    setCopilotOpen,
    setSearchModalOpen,
    setHelpModalOpen,
    notificationsOpen,
    setNotificationsOpen,
    activities,
    triggerExportBundle,
  } = useEngineeringStore();

  return (
    <header className="fixed top-0 left-0 lg:left-60 right-0 h-[52px] bg-[#0b0e12]/95 backdrop-blur-md border-b border-[#2A333D] z-30 px-3 sm:px-4 flex items-center justify-between gap-2 sm:gap-4 no-print">
      {/* Left: Mobile Menu + Breadcrumb & Pre-decisional Notice */}
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        {onOpenMobileMenu && (
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="lg:hidden w-8 h-8 rounded-[4px] bg-[#161B21] border border-[#2A333D] flex items-center justify-center text-[#E6EBF0] shrink-0"
          >
            <Menu className="w-4 h-4" />
          </button>
        )}
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 font-mono text-[11px] text-[#687786] truncate">
          <Link to="/projects" className="hover:text-[#E6EBF0] transition-colors whitespace-nowrap hidden sm:inline">
            PROJECTS
          </Link>
          <span className="hidden sm:inline">/</span>
          <Link
            to={`/analysis/${activeProject.id}`}
            className="text-[#E6EBF0] hover:text-[#9acbff] transition-colors truncate max-w-[110px] sm:max-w-[180px]"
          >
            {activeProject.code}: {activeProject.name.toUpperCase()}
          </Link>
          <span>/</span>
          <span className="text-[#9acbff] font-medium uppercase whitespace-nowrap">{sectionTitle}</span>
        </nav>

        <div className="hidden xl:flex items-center gap-2 px-2.5 py-1 rounded-[4px] bg-[#161B21] border border-[#2A333D] shrink-0">
          <span className="font-mono text-[10px] font-semibold text-[#72d5e2] tracking-wider uppercase whitespace-nowrap">
            PRE-DECISIONAL R&amp;D — ENGINEERING REVIEW REQUIRED
          </span>
        </div>
      </div>

      {/* Right: Search, Export, Notifications, Help, Copilot, Profile */}
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 relative">
        <button
          type="button"
          onClick={() => setSearchModalOpen(true)}
          aria-label="Search evidence"
          className="h-8 px-2 sm:px-2.5 rounded-[4px] bg-[#161B21] hover:bg-[#1C232B] border border-[#2A333D] flex items-center gap-2 text-[#9BA8B5] hover:text-[#E6EBF0] transition-colors"
        >
          <Search className="w-3.5 h-3.5" />
          <span className="font-mono text-[11px] hidden md:inline whitespace-nowrap">Search Evidence...</span>
          <kbd className="hidden sm:inline px-1 py-0.5 rounded-[2px] bg-[#1C232B] font-mono text-[10px] text-[#687786] border border-[#2A333D]">
            ⌘K
          </kbd>
        </button>

        <button
          type="button"
          onClick={() => triggerExportBundle()}
          className="h-8 px-3 rounded-[4px] bg-[#4B8DCA] hover:bg-[#5CA0DE] text-[#101317] font-semibold text-[12px] flex items-center gap-1.5 transition-colors whitespace-nowrap"
        >
          <Download className="w-3.5 h-3.5" />
          <span className="hidden lg:inline">Export Bundle</span>
        </button>

        <button
          type="button"
          onClick={() => setCopilotOpen((o) => !o)}
          aria-label={copilotOpen ? 'Close AI Copilot Panel' : 'Open AI Copilot Panel'}
          className={`h-8 px-2.5 rounded-[4px] border font-mono text-[11px] flex items-center gap-1.5 transition-colors whitespace-nowrap ${
            copilotOpen
              ? 'bg-[#52B8C5]/20 border-[#52B8C5] text-[#72d5e2]'
              : 'bg-[#161B21] border-[#2A333D] text-[#9BA8B5] hover:text-[#E6EBF0]'
          }`}
        >
          {copilotOpen ? <PanelRightClose className="w-3.5 h-3.5" /> : <PanelRightOpen className="w-3.5 h-3.5" />}
          <span className="hidden sm:inline">Copilot</span>
        </button>

        <button
          type="button"
          onClick={() => setNotificationsOpen((n) => !n)}
          aria-label="Notifications"
          className="w-8 h-8 rounded-[4px] bg-[#161B21] hover:bg-[#1C232B] border border-[#2A333D] flex items-center justify-center text-[#9BA8B5] hover:text-[#E6EBF0] transition-colors relative"
        >
          <Bell className="w-4 h-4" />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-[#4B8DCA]" />
        </button>

        <button
          type="button"
          onClick={() => setHelpModalOpen(true)}
          aria-label="Epistemic Classification Help"
          className="w-8 h-8 rounded-[4px] bg-[#161B21] hover:bg-[#1C232B] border border-[#2A333D] flex items-center justify-center text-[#9BA8B5] hover:text-[#E6EBF0] transition-colors"
        >
          <HelpCircle className="w-4 h-4" />
        </button>

        <Link
          to="/settings"
          aria-label="User Profile and Workspace Settings"
          className="w-8 h-8 rounded-full bg-[#4B8DCA] flex items-center justify-center text-[#101317] hover:bg-[#5CA0DE] transition-colors"
        >
          <User className="w-4 h-4" />
        </Link>

        {/* Notifications Popover */}
        {notificationsOpen && (
          <div className="absolute right-0 top-[44px] w-80 bg-[#1C232B] border border-[#2A333D] rounded-[4px] p-3 z-50 space-y-2">
            <div className="flex items-center justify-between pb-1.5 border-b border-[#2A333D]">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#9BA8B5]">
                Engineering Activity Feed
              </span>
              <button
                type="button"
                onClick={() => setNotificationsOpen(false)}
                className="font-mono text-[10px] text-[#9acbff] hover:underline"
              >
                Close
              </button>
            </div>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {activities.slice(0, 5).map((act) => (
                <div key={act.id} className="p-2 rounded bg-[#101317] border border-[#2A333D] space-y-1">
                  <div className="flex items-center justify-between font-mono text-[10px]">
                    <span className="text-[#9acbff] font-semibold">{act.projectCode}</span>
                    <span className="text-[#687786]">{act.timestamp}</span>
                  </div>
                  <p className="text-[11px] text-[#E6EBF0] leading-snug">{act.action}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
