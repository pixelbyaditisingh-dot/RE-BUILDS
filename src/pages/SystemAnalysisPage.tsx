import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  GitFork,
  Microscope,
  AlertTriangle,
  Lightbulb,
  ArrowRight,
  Check,
  FileDown,
  Network,
  Bot,
} from 'lucide-react';
import { useEngineeringStore } from '../hooks/useEngineeringStore';
import { EpistemicBadge } from '../components/common/EpistemicBadge';
import { ActuatorCrossSection } from '../components/engineering/ActuatorCrossSection';

type SubCategory = 'All' | 'Mech' | 'Elec' | 'Sens';

export function SystemAnalysisPage() {
  const {
    activeProject,
    toggleRedesignOption,
    setCopilotOpen,
    sendCopilotPrompt,
    triggerExportBundle,
  } = useEngineeringStore();
  const navigate = useNavigate();

  const [catFilter, setCatFilter] = useState<SubCategory>('All');
  const [selectedSubId, setSelectedSubId] = useState<string>(
    activeProject.subsystems[0]?.id ?? ''
  );

  const filteredSubs = useMemo(() => {
    if (catFilter === 'All') return activeProject.subsystems;
    return activeProject.subsystems.filter((s) => s.category === catFilter);
  }, [activeProject.subsystems, catFilter]);

  const selectedSub =
    filteredSubs.find((s) => s.id === selectedSubId) ??
    filteredSubs[0] ??
    activeProject.subsystems[0];

  const handleSimulateFix = () => {
    setCopilotOpen(true);
    sendCopilotPrompt(
      `Simulate thermal and fatigue mitigation for ${selectedSub?.code ?? 'SUB-01'} (${selectedSub?.name ?? ''})`,
      'System Analysis'
    );
  };

  return (
    <div className="flex flex-col w-full">
      {/* Top Station Control Ribbon */}
      <section className="bg-[#0b0e12] border-b border-[#2A333D] px-4 py-2.5 flex flex-col xl:flex-row xl:items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 font-mono text-[10px]">
            <span className="px-1.5 py-0.5 rounded-[2px] bg-[#4B8DCA]/20 text-[#9acbff] font-semibold">
              SYSTEM ANALYSIS
            </span>
            <span className="text-[#687786]">|</span>
            <span className="text-[#9BA8B5] truncate">
              {activeProject.code} · {activeProject.discipline}
            </span>
          </div>
          <h1 className="text-[16px] font-semibold text-[#E6EBF0] tracking-tight mt-0.5 truncate">
            Subsystem Decomposition &amp; Technical Evidence Tracing
          </h1>
        </div>

        <div className="flex items-center flex-wrap gap-2">
          <div className="flex items-center gap-1.5 px-2.5 py-1 bg-[#161B21] border border-[#2A333D] rounded-[4px] font-mono text-[11px]">
            <span className="text-[#9BA8B5]">Evidence:</span>
            <span className="text-[#9acbff] font-medium">
              {activeProject.documents.length} Documents
            </span>
          </div>
          <EpistemicBadge status="PENDING VALIDATION" />
          <button
            type="button"
            onClick={() => navigate('/research-intelligence')}
            className="h-7 px-2.5 rounded-[4px] bg-[#1C232B] hover:bg-[#272a2e] border border-[#2A333D] font-mono text-[11px] text-[#E6EBF0] flex items-center gap-1"
          >
            <Microscope className="w-3.5 h-3.5 text-[#9acbff]" />
            <span>Gap Analysis</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('/engineering-architecture')}
            className="h-7 px-2.5 rounded-[4px] bg-[#4B8DCA] hover:bg-[#5CA0DE] text-[#101317] font-mono text-[11px] font-semibold flex items-center gap-1"
          >
            <GitFork className="w-3.5 h-3.5" />
            <span>Explore Variants</span>
          </button>
        </div>
      </section>

      {/* Main 3-Column Engineering Canvas */}
      <div className="p-3 grid grid-cols-1 lg:grid-cols-12 gap-3 items-start">
        {/* LEFT COLUMN (3 cols): Kinematic Tree & BOM Nodes */}
        <div className="lg:col-span-3 space-y-2.5">
          <div className="bg-[#161B21] border border-[#2A333D] rounded-[4px] p-2.5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] uppercase tracking-wider text-[#9BA8B5] font-semibold">
                Subsystem Tree &amp; BOM
              </span>
              <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-[#1C232B] text-[#9BA8B5]">
                {activeProject.subsystems.length} NODES
              </span>
            </div>

            <div className="grid grid-cols-4 gap-1">
              {(['All', 'Mech', 'Elec', 'Sens'] as SubCategory[]).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCatFilter(cat)}
                  className={`py-1 rounded-[3px] font-mono text-[10px] font-semibold transition-colors ${
                    catFilter === cat
                      ? 'bg-[#4B8DCA] text-[#101317]'
                      : 'bg-[#1C232B] text-[#9BA8B5] hover:text-[#E6EBF0]'
                  }`}
                >
                  {cat === 'All' ? `All (${activeProject.subsystems.length})` : cat}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            {filteredSubs.map((sub) => {
              const isSelected = selectedSub?.id === sub.id;
              return (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => setSelectedSubId(sub.id)}
                  className={`w-full text-left rounded-[4px] p-2.5 border transition-colors ${
                    isSelected
                      ? 'bg-[#1C232B] border-[#4B8DCA] shadow-[inset_2px_0_0_0_#4B8DCA]'
                      : 'bg-[#161B21] border-[#2A333D] hover:bg-[#1C232B]/70'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span
                      className={`font-mono text-[12px] font-bold truncate ${
                        isSelected ? 'text-[#9acbff]' : 'text-[#E6EBF0]'
                      }`}
                    >
                      [{sub.code}] {sub.name}
                    </span>
                    <EpistemicBadge status={sub.epistemicStatus} compact />
                  </div>
                  <p className="text-[12px] text-[#9BA8B5] leading-snug mb-2">{sub.description}</p>

                  {sub.bottleneckNote && (
                    <div className="mb-2 px-2 py-1 rounded bg-[#101317] border border-[#2A333D] font-mono text-[10px] text-[#72d5e2]">
                      {sub.bottleneckNote}
                    </div>
                  )}

                  <div className="grid grid-cols-3 gap-1 bg-[#101317] border border-[#2A333D] rounded p-1.5 mb-2 font-mono">
                    <div>
                      <div className="text-[9px] text-[#687786]">PARTS</div>
                      <div className="text-[11px] text-[#E6EBF0] font-semibold tabular-nums">
                        {sub.partsCount} units
                      </div>
                    </div>
                    <div>
                      <div className="text-[9px] text-[#687786]">MASS</div>
                      <div className="text-[11px] text-[#E6EBF0] font-semibold tabular-nums">
                        {sub.massKg.toFixed(2)} kg
                      </div>
                    </div>
                    <div>
                      <div className="text-[9px] text-[#687786] truncate">{sub.keyMetricLabel}</div>
                      <div className="text-[11px] text-[#34D399] font-bold tabular-nums">
                        {sub.keyMetricValue}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1">
                    {sub.standards.map((std) => (
                      <span
                        key={std}
                        className="font-mono text-[10px] px-1.5 py-0.5 rounded-[2px] bg-[#101317] text-[#9BA8B5] border border-[#2A333D]"
                      >
                        {std}
                      </span>
                    ))}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* CENTER COLUMN (6 cols): Axial Cross-Section + Reverse-Engineered Specs Table */}
        <div className="lg:col-span-6 space-y-3">
          <ActuatorCrossSection
            selectedSubsystemCode={selectedSub?.code}
            onInspectGeometry={() => navigate('/engineering-architecture')}
          />

          <section className="bg-[#161B21] border border-[#2A333D] rounded-[4px] p-3 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#2A333D]">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#9BA8B5]">
                Extracted Specifications &amp; Provenance Split
              </span>
              <div className="flex items-center gap-3 font-mono text-[10px]">
                <span className="text-[#34D399]">Verified (Dyno/CAD)</span>
                <span className="text-[#72d5e2]">Inferred / Estimated</span>
              </div>
            </div>

            <div className="overflow-x-auto bg-[#101317] border border-[#2A333D] rounded-[4px]">
              <table className="w-full text-left text-[12px]">
                <thead className="bg-[#1C232B] border-b border-[#2A333D] font-mono text-[10px] uppercase text-[#9BA8B5]">
                  <tr>
                    <th className="py-2 px-2.5">Engineering Parameter</th>
                    <th className="py-2 px-2.5 text-right">Value</th>
                    <th className="py-2 px-2.5 text-right">Tolerance</th>
                    <th className="py-2 px-2.5 text-center">Confidence</th>
                    <th className="py-2 px-2.5">Provenance</th>
                    <th className="py-2 px-2.5">Source</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#2A333D] font-mono text-[11px]">
                  {activeProject.systemParameters.map((sp) => (
                    <tr
                      key={sp.id}
                      className={`hover:bg-[#1C232B]/70 transition-colors ${
                        selectedSub && sp.subsystemCode === selectedSub.code
                          ? 'bg-[#4B8DCA]/10'
                          : ''
                      }`}
                    >
                      <td className="py-2 px-2.5 font-sans font-semibold text-[#E6EBF0]">
                        {sp.parameter}
                      </td>
                      <td className="py-2 px-2.5 text-right font-bold text-[#34D399] tabular-nums whitespace-nowrap">
                        {sp.value} <span className="text-[10px] text-[#9BA8B5] font-normal">{sp.unit}</span>
                      </td>
                      <td className="py-2 px-2.5 text-right text-[#9BA8B5] tabular-nums whitespace-nowrap">
                        {sp.tolerance}
                      </td>
                      <td className="py-2 px-2.5 text-center font-bold tabular-nums text-[#72d5e2]">
                        {sp.confidencePct}%
                      </td>
                      <td className="py-2 px-2.5">
                        <EpistemicBadge status={sp.epistemicStatus} compact />
                      </td>
                      <td className="py-2 px-2.5 text-[#9BA8B5] truncate max-w-[140px]">
                        {sp.evidenceSource}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        {/* RIGHT COLUMN (3 cols): Advisory, Missing Gaps, AI Redesign Vectors, Actions */}
        <div className="lg:col-span-3 space-y-3">
          {/* Advisory Panel */}
          <section className="bg-[#161B21] border border-[#2A333D] rounded-[4px] p-3 space-y-2.5">
            <div className="flex items-center justify-between pb-2 border-b border-[#2A333D]">
              <div className="flex items-center gap-1.5">
                <Bot className="w-4 h-4 text-[#9acbff]" />
                <span className="font-mono text-[10px] font-bold uppercase text-[#9acbff]">
                  Engineering Advisory
                </span>
              </div>
              <EpistemicBadge status="AI-PROPOSED" compact />
            </div>

            <div className="p-2 rounded bg-[#101317] border border-[#2A333D] space-y-1">
              <div className="font-mono text-[10px] text-[#72d5e2] font-bold">
                SELECTED: [{selectedSub?.code}] {selectedSub?.name}
              </div>
              <p className="text-[12px] text-[#E6EBF0] leading-snug">
                {selectedSub?.bottleneckNote ||
                  'Subsystem operating within nominal parametric bounds; verify against environmental duty profile.'}
              </p>
            </div>

            <button
              type="button"
              onClick={handleSimulateFix}
              className="w-full h-8 rounded-[4px] bg-[#4B8DCA]/20 hover:bg-[#4B8DCA]/30 border border-[#4B8DCA]/40 text-[#9acbff] font-mono text-[11px] font-semibold transition-colors"
            >
              Open Copilot Trade-Off Simulation
            </button>
          </section>

          {/* Constraints & Missing Gaps */}
          <section className="bg-[#161B21] border border-[#2A333D] rounded-[4px] p-3 space-y-2.5">
            <div className="flex items-center justify-between pb-2 border-b border-[#2A333D]">
              <div className="flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-[#FBBF24]" />
                <span className="font-mono text-[10px] font-bold uppercase text-[#9BA8B5]">
                  Constraints &amp; Missing Data
                </span>
              </div>
              <span className="font-mono text-[10px] text-[#72d5e2]">
                {activeProject.technicalGaps.length} FLAGS
              </span>
            </div>

            <div className="space-y-2">
              <div className="p-2.5 rounded bg-[#101317] border border-[#2A333D] space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] font-bold text-[#72d5e2]">
                    MISSING TEST DATA
                  </span>
                  <EpistemicBadge status="ASSUMPTION" compact />
                </div>
                <p className="text-[12px] text-[#E6EBF0] leading-snug">
                  {activeProject.technicalGaps[0]?.title ??
                    'Cold-start boundary test curve pending upload.'}
                </p>
              </div>
            </div>
          </section>

          {/* AI Redesign Vectors */}
          <section className="bg-[#161B21] border border-[#2A333D] rounded-[4px] p-3 space-y-2.5">
            <div className="flex items-center justify-between pb-2 border-b border-[#2A333D]">
              <div className="flex items-center gap-1.5">
                <Lightbulb className="w-4 h-4 text-[#34D399]" />
                <span className="font-mono text-[10px] font-bold uppercase text-[#9BA8B5]">
                  Proposed Redesign Options
                </span>
              </div>
              <EpistemicBadge status="AI-PROPOSED" compact />
            </div>

            <div className="space-y-2">
              {activeProject.redesignOptions.map((opt) => (
                <div
                  key={opt.id}
                  className="p-2.5 rounded bg-[#101317] border border-[#2A333D] space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-bold text-[#E6EBF0]">
                      {opt.code}: {opt.title}
                    </span>
                    <span className="font-mono text-[10px] font-bold text-[#34D399]">
                      {opt.benefitBadge}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#9BA8B5] leading-snug">{opt.description}</p>
                  <div className="flex items-center justify-between pt-1 font-mono text-[10px]">
                    <span className="text-[#9BA8B5]">
                      {opt.metricLabel}: <strong className="text-[#E6EBF0]">{opt.metricValue}</strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleRedesignOption(activeProject.id, opt.id)}
                      className={`font-semibold flex items-center gap-1 ${
                        opt.applied ? 'text-[#34D399]' : 'text-[#9acbff] hover:underline'
                      }`}
                    >
                      {opt.applied ? (
                        <>
                          <Check className="w-3 h-3" />
                          <span>Applied</span>
                        </>
                      ) : (
                        <>
                          <span>Stage Option</span>
                          <ArrowRight className="w-3 h-3" />
                        </>
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Bottom Promotion Actions */}
          <div className="bg-[#161B21] border border-[#2A333D] rounded-[4px] p-2.5 space-y-2">
            <button
              type="button"
              onClick={() => navigate('/engineering-architecture')}
              className="w-full h-8 rounded-[4px] bg-[#4B8DCA] hover:bg-[#5CA0DE] text-[#101317] font-mono text-[11px] font-semibold flex items-center justify-center gap-1.5 transition-colors"
            >
              <Network className="w-3.5 h-3.5" />
              <span>Promote to Engineering Architecture</span>
            </button>
            <button
              type="button"
              onClick={() => triggerExportBundle('Subsystem Analysis Dossier (.PDF)')}
              className="w-full h-8 rounded-[4px] bg-[#1C232B] hover:bg-[#272a2e] border border-[#2A333D] text-[#E6EBF0] font-mono text-[11px] flex items-center justify-center gap-1.5 transition-colors"
            >
              <FileDown className="w-3.5 h-3.5 text-[#9BA8B5]" />
              <span>Export Subsystem Dossier</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
