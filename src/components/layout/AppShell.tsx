import React, { useState } from 'react';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';
import { CopilotPanel } from '../assistant/CopilotPanel';
import { EvidenceSearchModal } from '../engineering/EvidenceSearchModal';
import { HelpModal } from '../engineering/HelpModal';
import { useEngineeringStore } from '../../hooks/useEngineeringStore';
import { CheckCircle2 } from 'lucide-react';

interface AppShellProps {
  sectionTitle: string;
  children: React.ReactNode;
}

export function AppShell({ sectionTitle, children }: AppShellProps) {
  const { copilotOpen, exportToast } = useEngineeringStore();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#101317] text-[#E6EBF0] flex overflow-x-hidden">
      <Sidebar
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
      />
      <div
        className={`flex-1 lg:pl-60 min-w-0 flex flex-col transition-all duration-150 ${
          copilotOpen ? 'lg:pr-96' : ''
        }`}
      >
        <TopBar
          sectionTitle={sectionTitle}
          onOpenMobileMenu={() => setMobileSidebarOpen(true)}
        />
        <main className="pt-[52px] flex-1 min-w-0 flex flex-col">{children}</main>
      </div>
      <CopilotPanel sectionTitle={sectionTitle} />
      <EvidenceSearchModal />
      <HelpModal />

      {exportToast && (
        <div
          role="status"
          className="fixed bottom-4 right-4 z-50 px-3.5 py-2.5 rounded-[4px] bg-[#1C232B] border border-[#34D399]/50 text-[#E6EBF0] font-mono text-[11px] flex items-center gap-2"
        >
          <CheckCircle2 className="w-4 h-4 text-[#34D399]" />
          <span>{exportToast}</span>
        </div>
      )}
    </div>
  );
}
