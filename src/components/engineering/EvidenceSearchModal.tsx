import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, ArrowRight } from 'lucide-react';
import { useEngineeringStore } from '../../hooks/useEngineeringStore';
import { EpistemicBadge } from '../common/EpistemicBadge';
import type { EpistemicStatus } from '../../types/engineering';

interface SearchEntry {
  id: string;
  category: string;
  title: string;
  subtitle: string;
  route: string;
  epistemicStatus: EpistemicStatus;
}

export function EvidenceSearchModal() {
  const { activeProject, searchModalOpen, setSearchModalOpen } = useEngineeringStore();
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchModalOpen((prev) => !prev);
      }
      if (e.key === 'Escape' && searchModalOpen) {
        setSearchModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [searchModalOpen, setSearchModalOpen]);

  const entries: SearchEntry[] = useMemo(() => {
    const list: SearchEntry[] = [];
    for (const doc of activeProject.documents) {
      list.push({
        id: doc.id,
        category: 'Document',
        title: doc.name,
        subtitle: `${doc.category} · ${doc.sourceLab ?? 'Uploaded File'}`,
        route: '/research-intelligence',
        epistemicStatus: doc.epistemicStatus,
      });
    }
    for (const req of activeProject.requirements) {
      list.push({
        id: req.id,
        category: 'Requirement',
        title: `${req.id}: ${req.title}`,
        subtitle: `${req.parameterBounds} (${req.evidenceSource})`,
        route: '/research-intelligence',
        epistemicStatus: req.epistemicStatus,
      });
    }
    for (const sub of activeProject.subsystems) {
      list.push({
        id: sub.id,
        category: 'Subsystem',
        title: `[${sub.code}] ${sub.name}`,
        subtitle: sub.description,
        route: '/system-analysis',
        epistemicStatus: sub.epistemicStatus,
      });
    }
    for (const bom of activeProject.bomComponents) {
      list.push({
        id: bom.id,
        category: 'BOM Component',
        title: `${bom.name} (${bom.partNumber})`,
        subtitle: `${bom.material} · ${bom.category}`,
        route: '/components-and-cost',
        epistemicStatus: bom.epistemicStatus,
      });
    }
    return list;
  }, [activeProject]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return entries.slice(0, 8);
    return entries.filter(
      (e) =>
        e.title.toLowerCase().includes(q) ||
        e.subtitle.toLowerCase().includes(q) ||
        e.category.toLowerCase().includes(q)
    );
  }, [entries, query]);

  if (!searchModalOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Search Engineering Evidence"
      className="fixed inset-0 bg-black/70 z-50 flex items-start justify-center pt-20 px-4"
      onClick={() => setSearchModalOpen(false)}
    >
      <div
        className="w-full max-w-2xl bg-[#1C232B] border border-[#4B8DCA] rounded-[4px] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-3 py-2.5 border-b border-[#2A333D] flex items-center gap-2 bg-[#101317]">
          <Search className="w-4 h-4 text-[#4B8DCA]" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search ${activeProject.code} evidence, requirements, subsystems, BOM...`}
            className="flex-1 bg-transparent text-[13px] text-[#E6EBF0] placeholder:text-[#687786] focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setSearchModalOpen(false)}
            aria-label="Close Search"
            className="p-1 text-[#9BA8B5] hover:text-[#E6EBF0]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto divide-y divide-[#2A333D]">
          {filtered.length === 0 ? (
            <div className="p-6 text-center text-[12px] text-[#9BA8B5]">
              No matching evidence or parameters found for "{query}".
            </div>
          ) : (
            filtered.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSearchModalOpen(false);
                  navigate(item.route);
                }}
                className="w-full px-3 py-2.5 text-left hover:bg-[#161B21] flex items-center justify-between gap-3 transition-colors"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10px] text-[#72d5e2] uppercase">
                      {item.category}
                    </span>
                    <span className="text-[12px] font-medium text-[#E6EBF0] truncate">
                      {item.title}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#9BA8B5] truncate">{item.subtitle}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <EpistemicBadge status={item.epistemicStatus} compact />
                  <ArrowRight className="w-3.5 h-3.5 text-[#687786]" />
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
