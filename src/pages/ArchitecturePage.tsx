import { useMemo, useState } from 'react';
import {
  Zap,
  RotateCw,
  Radio,
  Settings,
  Wrench,
  Lock,
  ArrowRight,
  AlertTriangle,
  SlidersHorizontal,
  Play,
  RotateCcw,
} from 'lucide-react';
import { useEngineeringStore } from '../hooks/useEngineeringStore';
import { EpistemicBadge } from '../components/common/EpistemicBadge';
import { MermaidDiagram } from '../components/common/MermaidDiagram';
import { TradeoffRadarChart } from '../components/charts/TradeoffRadarChart';
import { computeBoundaryRefinement } from '../utils/engineeringMath';
import { formatCurrency } from '../utils/formatting';
import type { ArchitectureBlock } from '../types/engineering';

function BlockIcon({ name }: { name: ArchitectureBlock['iconName'] }) {
  switch (name) {
    case 'bolt':
      return <Zap className="w-3.5 h-3.5 text-[#72d5e2]" />;
    case 'rotate':
      return <RotateCw className="w-3.5 h-3.5 text-[#72d5e2]" />;
    case 'sensors':
      return <Radio className="w-3.5 h-3.5 text-[#72d5e2]" />;
    case 'precision':
      return <Wrench className="w-3.5 h-3.5 text-[#72d5e2]" />;
    case 'lock':
      return <Lock className="w-3.5 h-3.5 text-[#72d5e2]" />;
    default:
      return <Settings className="w-3.5 h-3.5 text-[#72d5e2]" />;
  }
}

export function ArchitecturePage() {
  const { activeProject, triggerExportBundle } = useEngineeringStore();
  const variants = activeProject.variants;

  const [selectedVariantId, setSelectedVariantId] = useState<'A' | 'B' | 'C'>(
    variants[0]?.id ?? 'A'
  );
  const [diagramView, setDiagramView] = useState<'blocks' | 'mermaid'>('blocks');
  const [materialFilter, setMaterialFilter] = useState<string>('All');

  // Interactive Design Boundary Refinement sliders
  const [targetRpm, setTargetRpm] = useState<number>(334);
  const [ambientTempC, setAmbientTempC] = useState<number>(65);
  const [dutyCyclePct, setDutyCyclePct] = useState<number>(25);
  const [solvedSnapshot, setSolvedSnapshot] = useState(() =>
    computeBoundaryRefinement({
      targetRpm: 334,
      ambientTempC: 65,
      dutyCyclePct: 25,
      baseTorqueNm: 120,
      baseEfficiencyPct: 91.8,
    })
  );

  const activeVariant =
    variants.find((v) => v.id === selectedVariantId) ?? variants[0];

  const currency = activeProject.constraints.currency;
  const decimals = currency === 'INR' ? 0 : 2;

  const filteredBomMaterials = useMemo(() => {
    if (materialFilter === 'All') return activeProject.bomComponents.slice(0, 6);
    return activeProject.bomComponents.filter((c) =>
      c.material.toLowerCase().includes(materialFilter.toLowerCase())
    );
  }, [activeProject.bomComponents, materialFilter]);

  const handleResolve = () => {
    setSolvedSnapshot(
      computeBoundaryRefinement({
        targetRpm,
        ambientTempC,
        dutyCyclePct,
        baseTorqueNm: 120,
        baseEfficiencyPct: activeVariant?.efficiencyPct ?? 91.8,
      })
    );
  };

  const handleResetBounds = () => {
    setTargetRpm(334);
    setAmbientTempC(65);
    setDutyCyclePct(25);
    setSolvedSnapshot(
      computeBoundaryRefinement({
        targetRpm: 334,
        ambientTempC: 65,
        dutyCyclePct: 25,
        baseTorqueNm: 120,
        baseEfficiencyPct: activeVariant?.efficiencyPct ?? 91.8,
      })
    );
  };

  return (
    <div className="flex flex-col w-full">
      {/* Top Variant Comparison Ribbon */}
      <section className="bg-[#0b0e12] border-b border-[#2A333D] px-4 py-3 space-y-3">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap font-mono text-[10px]">
              <span className="px-2 py-0.5 rounded-[2px] bg-[#4B8DCA]/20 text-[#9acbff] font-bold border border-[#4B8DCA]/30">
                ARCHITECTURE &amp; TRADE-OFFS
              </span>
              <span className="text-[#9BA8B5]">{activeProject.summaryStats.trlLevel}</span>
              <EpistemicBadge status="ESTIMATE" compact />
            </div>
            <h1 className="text-[16px] font-semibold text-[#E6EBF0] truncate">
              {activeProject.code}: {activeProject.name}
            </h1>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <div className="flex items-center rounded-[4px] bg-[#161B21] p-0.5 border border-[#2A333D]">
              {variants.map((variant) => {
                const isSelected = variant.id === activeVariant?.id;
                return (
                  <button
                    key={variant.id}
                    type="button"
                    onClick={() => setSelectedVariantId(variant.id)}
                    className={`px-3 py-1.5 rounded-[3px] text-[12px] font-medium transition-colors whitespace-nowrap ${
                      isSelected
                        ? 'bg-[#4B8DCA] text-[#101317] font-semibold'
                        : 'text-[#9BA8B5] hover:text-[#E6EBF0]'
                    }`}
                  >
                    {variant.name}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleResetBounds}
              className="h-8 px-3 rounded-[4px] bg-[#1C232B] hover:bg-[#272a2e] border border-[#2A333D] font-mono text-[11px] text-[#E6EBF0] flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Bounds</span>
            </button>
          </div>
        </div>

        {/* 4 Variant KPI Summary Cards */}
        {activeVariant && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 bg-[#161B21] p-2.5 rounded-[4px] border border-[#2A333D]">
            <div className="bg-[#101317] border border-[#2A333D] rounded-[4px] p-2.5">
              <div className="flex items-center justify-between font-mono text-[10px]">
                <span className="text-[#9BA8B5] uppercase">Dry Mass</span>
                <span className="text-[#34D399]">{activeVariant.massDeltaNote}</span>
              </div>
              <div className="mt-1 flex items-baseline justify-between">
                <span className="font-mono text-[20px] font-bold text-[#E6EBF0] tabular-nums">
                  {activeVariant.dryMassKg.toFixed(2)} <span className="text-[11px] text-[#9BA8B5]">kg</span>
                </span>
                <EpistemicBadge status="EVIDENCE" compact />
              </div>
            </div>

            <div className="bg-[#101317] border border-[#2A333D] rounded-[4px] p-2.5">
              <div className="flex items-center justify-between font-mono text-[10px]">
                <span className="text-[#9BA8B5] uppercase">Gravimetric Power</span>
                <span className="text-[#72d5e2]">{activeVariant.powerDeltaNote}</span>
              </div>
              <div className="mt-1 flex items-baseline justify-between">
                <span className="font-mono text-[20px] font-bold text-[#72d5e2] tabular-nums">
                  {activeVariant.gravimetricPowerKwKg.toFixed(2)}{' '}
                  <span className="text-[11px] text-[#9BA8B5]">kW/kg</span>
                </span>
                <EpistemicBadge status="INFERENCE" compact />
              </div>
            </div>

            <div className="bg-[#101317] border border-[#2A333D] rounded-[4px] p-2.5">
              <div className="flex items-center justify-between font-mono text-[10px]">
                <span className="text-[#9BA8B5] uppercase">Unit BOM Est.</span>
                <span className="text-[#34D399]">{activeVariant.costTargetNote}</span>
              </div>
              <div className="mt-1 flex items-baseline justify-between">
                <span className="font-mono text-[20px] font-bold text-[#E6EBF0] tabular-nums">
                  {formatCurrency(activeVariant.unitBomCost, currency, decimals)}
                </span>
                <EpistemicBadge status="ESTIMATE" compact />
              </div>
            </div>

            <div className="bg-[#101317] border border-[#2A333D] rounded-[4px] p-2.5">
              <div className="flex items-center justify-between font-mono text-[10px]">
                <span className="text-[#9BA8B5] uppercase">Composite Risk</span>
                <span className="text-[#34D399]">{activeVariant.riskTierLabel}</span>
              </div>
              <div className="mt-1 flex items-baseline justify-between">
                <span className="font-mono text-[20px] font-bold text-[#E6EBF0] tabular-nums">
                  {activeVariant.compositeRiskRpn.toFixed(1)}{' '}
                  <span className="text-[11px] text-[#9BA8B5]">RPN</span>
                </span>
                <EpistemicBadge status="ASSUMPTION" compact />
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Main Split: 8 Cols Left (Topology + Materials) / 4 Cols Right (Radar + FMEA + Refinement) */}
      <div className="p-3 grid grid-cols-1 lg:grid-cols-12 gap-3 items-start">
        <div className="lg:col-span-8 space-y-3 min-w-0">
          {/* System Block Diagram & Mermaid Topology */}
          {activeVariant && (
            <section className="bg-[#161B21] border border-[#2A333D] rounded-[4px] p-3 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#2A333D]">
                <div className="flex items-center gap-2">
                  <h2 className="text-[13px] font-semibold text-[#E6EBF0] uppercase tracking-tight">
                    System Block Diagram &amp; Power Transmission Topology
                  </h2>
                  <EpistemicBadge status="INFERENCE" compact />
                </div>

                <div className="flex items-center bg-[#101317] p-0.5 rounded-[4px] border border-[#2A333D] font-mono text-[11px]">
                  <button
                    type="button"
                    onClick={() => setDiagramView('blocks')}
                    className={`px-2.5 py-1 rounded-[3px] ${
                      diagramView === 'blocks'
                        ? 'bg-[#4B8DCA] text-[#101317] font-semibold'
                        : 'text-[#9BA8B5] hover:text-[#E6EBF0]'
                    }`}
                  >
                    Subsystem Cards
                  </button>
                  <button
                    type="button"
                    onClick={() => setDiagramView('mermaid')}
                    className={`px-2.5 py-1 rounded-[3px] ${
                      diagramView === 'mermaid'
                        ? 'bg-[#4B8DCA] text-[#101317] font-semibold'
                        : 'text-[#9BA8B5] hover:text-[#E6EBF0]'
                    }`}
                  >
                    Mermaid Flow
                  </button>
                </div>
              </div>

              {diagramView === 'blocks' ? (
                <div className="bg-[#101317] border border-[#2A333D] rounded-[4px] p-3 overflow-x-auto">
                  <div className="min-w-[700px] flex items-stretch gap-2">
                    {activeVariant.blocks.map((block, idx) => (
                      <div key={block.id} className="flex items-stretch gap-2 flex-1">
                        <div className="flex-1 bg-[#1C232B] border border-[#2A333D] hover:border-[#4B8DCA] rounded-[4px] p-2.5 flex flex-col justify-between transition-colors">
                          <div className="flex items-center justify-between pb-1">
                            <span className="font-mono text-[9px] text-[#9BA8B5] uppercase">
                              {block.stageLabel}
                            </span>
                            <BlockIcon name={block.iconName} />
                          </div>
                          <div className="my-1">
                            <div className="text-[13px] font-semibold text-[#E6EBF0]">
                              {block.title}
                            </div>
                            <div className="font-mono text-[11px] text-[#9acbff]">
                              {block.subtitle}
                            </div>
                          </div>
                          <div className="bg-[#101317] rounded p-1.5 font-mono text-[10px] text-[#9BA8B5] space-y-0.5">
                            {block.specLines.map((line) => (
                              <div key={line}>{line}</div>
                            ))}
                          </div>
                        </div>

                        {idx < activeVariant.blocks.length - 1 && (
                          <div className="flex flex-col items-center justify-center shrink-0 px-0.5 font-mono text-[9px]">
                            <span className="text-[#72d5e2]">{block.nextFlowTop || 'Flow'}</span>
                            <ArrowRight className="w-4 h-4 text-[#687786] my-0.5" />
                            <span className="text-[#9BA8B5]">{block.nextFlowBottom || ''}</span>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <MermaidDiagram definition={activeVariant.mermaidDiagram} />
              )}

              <div className="grid grid-cols-1 md:grid-cols-3 gap-2 font-mono text-[11px]">
                <div className="bg-[#101317] border border-[#2A333D] rounded p-2 flex items-center justify-between">
                  <span className="text-[#9BA8B5]">Overall Ratio</span>
                  <span className="text-[#E6EBF0] font-bold">{activeVariant.overallRatio}</span>
                </div>
                <div className="bg-[#101317] border border-[#2A333D] rounded p-2 flex items-center justify-between">
                  <span className="text-[#9BA8B5]">Efficiency (Est.)</span>
                  <span className="text-[#34D399] font-bold">{activeVariant.efficiencyPct}%</span>
                </div>
                <div className="bg-[#101317] border border-[#2A333D] rounded p-2 flex items-center justify-between">
                  <span className="text-[#9BA8B5]">Safety Factor (SH)</span>
                  <span className="text-[#9acbff] font-bold tabular-nums">
                    {solvedSnapshot.safetyFactorSh}
                  </span>
                </div>
              </div>
            </section>
          )}

          {/* Component Selection & Material Recommendations Table */}
          <section className="bg-[#161B21] border border-[#2A333D] rounded-[4px] p-3 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#2A333D]">
              <h2 className="text-[13px] font-semibold text-[#E6EBF0] uppercase tracking-tight">
                Component Selection &amp; Material Recommendations
              </h2>

              <div className="flex items-center gap-1.5 font-mono text-[11px]">
                {['All', 'Stainless', 'Al', 'Steel'].map((mat) => (
                  <button
                    key={mat}
                    type="button"
                    onClick={() => setMaterialFilter(mat)}
                    className={`px-2 py-1 rounded-[3px] border ${
                      materialFilter === mat
                        ? 'bg-[#4B8DCA] text-[#101317] border-[#4B8DCA] font-semibold'
                        : 'bg-[#101317] text-[#9BA8B5] border-[#2A333D]'
                    }`}
                  >
                    {mat}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto bg-[#101317] border border-[#2A333D] rounded-[4px]">
              <table className="w-full text-left text-[12px]">
                <thead className="bg-[#1C232B] border-b border-[#2A333D] font-mono text-[10px] uppercase text-[#9BA8B5]">
                  <tr>
                    <th className="py-2 px-3">Component</th>
                    <th className="py-2 px-3">Recommended Material</th>
                    <th className="py-2 px-3">Evaluated Alternate</th>
                    <th className="py-2 px-3 text-right">Yield</th>
                    <th className="py-2 px-3 text-right">Lead Time</th>
                    <th className="py-2 px-3 text-center">Provenance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#2A333D]">
                  {filteredBomMaterials.map((item) => (
                    <tr key={item.id} className="hover:bg-[#1C232B]/60 transition-colors">
                      <td className="py-2.5 px-3">
                        <div className="font-semibold text-[#E6EBF0]">{item.name}</div>
                        <div className="font-mono text-[10px] text-[#687786]">{item.partNumber}</div>
                      </td>
                      <td className="py-2.5 px-3">
                        <div className="font-mono text-[11px] text-[#9acbff]">{item.material}</div>
                        <div className="text-[11px] text-[#9BA8B5]">{item.selectionRationale}</div>
                      </td>
                      <td className="py-2.5 px-3 font-mono text-[11px] text-[#9BA8B5]">
                        {item.alternateMaterial}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-bold text-[#E6EBF0] tabular-nums">
                        {item.yieldStressMpa}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono text-[#9BA8B5] tabular-nums">
                        {item.leadTimeWeeks} wks
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        <EpistemicBadge status={item.epistemicStatus} compact />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => triggerExportBundle('Material Specification Sheet (.CSV)')}
                className="font-mono text-[11px] text-[#9acbff] hover:underline"
              >
                Export Specification Sheet
              </button>
            </div>
          </section>
        </div>

        {/* RIGHT COLUMN (4 cols): Trade-Off Radar, FMEA, Boundary Refinement */}
        <div className="lg:col-span-4 space-y-3">
          {activeVariant && (
            <section className="bg-[#161B21] border border-[#2A333D] rounded-[4px] p-3 space-y-2.5">
              <div className="flex items-center justify-between pb-1.5 border-b border-[#2A333D]">
                <span className="font-mono text-[11px] font-semibold uppercase text-[#E6EBF0]">
                  Multi-Axis Trade-Off
                </span>
                <EpistemicBadge status="ESTIMATE" compact />
              </div>

              <TradeoffRadarChart data={activeVariant.radarMetrics} variantName={activeVariant.name} />

              <div className="space-y-1.5 font-mono text-[11px] pt-1">
                <div className="flex justify-between">
                  <span className="text-[#9BA8B5]">Thermal Headroom</span>
                  <span className="text-[#E6EBF0] font-semibold tabular-nums">
                    {solvedSnapshot.thermalHeadroomScore} / 100
                  </span>
                </div>
                <div className="w-full h-1.5 bg-[#101317] rounded overflow-hidden">
                  <div
                    className="h-full bg-[#4B8DCA]"
                    style={{ width: `${solvedSnapshot.thermalHeadroomScore}%` }}
                  />
                </div>

                <div className="flex justify-between pt-1">
                  <span className="text-[#9BA8B5]">Manufacturing Feasibility</span>
                  <span className="text-[#E6EBF0] font-semibold tabular-nums">
                    {solvedSnapshot.manufacturingScore} / 100
                  </span>
                </div>
                <div className="w-full h-1.5 bg-[#101317] rounded overflow-hidden">
                  <div
                    className="h-full bg-[#52B8C5]"
                    style={{ width: `${solvedSnapshot.manufacturingScore}%` }}
                  />
                </div>
              </div>
            </section>
          )}

          {/* Design Boundary Refinement Controls */}
          <section className="bg-[#161B21] border border-[#2A333D] rounded-[4px] p-3 space-y-3">
            <div className="flex items-center justify-between pb-1.5 border-b border-[#2A333D]">
              <div className="flex items-center gap-1.5">
                <SlidersHorizontal className="w-4 h-4 text-[#9acbff]" />
                <span className="font-mono text-[11px] font-semibold uppercase text-[#E6EBF0]">
                  Design Boundary Controls
                </span>
              </div>
              <span className="font-mono text-[10px] text-[#34D399]">
                {solvedSnapshot.converged ? 'WITHIN BOUNDS' : 'MARGIN ALERT'}
              </span>
            </div>

            <div className="space-y-3">
              <div>
                <div className="flex justify-between font-mono text-[11px] mb-1">
                  <label htmlFor="arch-rpm-slider" className="text-[#E6EBF0]">Target Output RPM</label>
                  <span className="text-[#9acbff] font-bold tabular-nums">{targetRpm} RPM</span>
                </div>
                <input
                  id="arch-rpm-slider"
                  type="range"
                  min={100}
                  max={450}
                  value={targetRpm}
                  onChange={(e) => setTargetRpm(Number(e.target.value))}
                  className="w-full accent-[#4B8DCA]"
                />
              </div>

              <div>
                <div className="flex justify-between font-mono text-[11px] mb-1">
                  <label htmlFor="arch-temp-slider" className="text-[#E6EBF0]">Thermal Ambient Max</label>
                  <span className="text-[#F87171] font-bold tabular-nums">{ambientTempC} °C</span>
                </div>
                <input
                  id="arch-temp-slider"
                  type="range"
                  min={40}
                  max={105}
                  value={ambientTempC}
                  onChange={(e) => setAmbientTempC(Number(e.target.value))}
                  className="w-full accent-[#F87171]"
                />
              </div>

              <div>
                <div className="flex justify-between font-mono text-[11px] mb-1">
                  <label htmlFor="arch-duty-slider" className="text-[#E6EBF0]">Duty Cycle Profile</label>
                  <span className="text-[#72d5e2] font-bold tabular-nums">S3-{dutyCyclePct}%</span>
                </div>
                <input
                  id="arch-duty-slider"
                  type="range"
                  min={10}
                  max={100}
                  step={5}
                  value={dutyCyclePct}
                  onChange={(e) => setDutyCyclePct(Number(e.target.value))}
                  className="w-full accent-[#52B8C5]"
                />
              </div>

              <div className="p-2.5 rounded bg-[#101317] border border-[#2A333D] grid grid-cols-2 gap-2 font-mono text-[11px]">
                <div>
                  <div className="text-[9px] text-[#687786]">WINDING TEMP</div>
                  <div className="text-[#E6EBF0] font-bold tabular-nums">
                    {solvedSnapshot.estimatedWindingTempC} °C
                  </div>
                </div>
                <div>
                  <div className="text-[9px] text-[#687786]">L10H LIFE (EST)</div>
                  <div className="text-[#34D399] font-bold tabular-nums">
                    {solvedSnapshot.estimatedLifeHours.toLocaleString()} hrs
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleResolve}
                className="w-full h-8 rounded-[4px] bg-[#4B8DCA] hover:bg-[#5CA0DE] text-[#101317] font-semibold text-[12px] flex items-center justify-center gap-1.5 transition-colors"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Re-Solve Architecture</span>
              </button>
            </div>
          </section>

          {/* Critical FMEA Failure Modes */}
          <section className="bg-[#161B21] border border-[#2A333D] rounded-[4px] p-3 space-y-2.5">
            <div className="flex items-center justify-between pb-1.5 border-b border-[#2A333D]">
              <div className="flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-[#F87171]" />
                <span className="font-mono text-[11px] font-semibold uppercase text-[#E6EBF0]">
                  Critical Failure Modes (FMEA)
                </span>
              </div>
            </div>

            <div className="space-y-2">
              {activeProject.fmeaModes.map((fm) => (
                <div
                  key={fm.id}
                  className="p-2.5 rounded bg-[#101317] border border-[#2A333D] space-y-1.5"
                >
                  <div className="flex items-center justify-between font-mono text-[11px]">
                    <span className="text-[#F87171] font-bold">
                      [{fm.code}] {fm.title}
                    </span>
                    <span className="text-[#E6EBF0] font-bold">RPN: {fm.rpn}</span>
                  </div>
                  <p className="text-[11px] text-[#9BA8B5] leading-snug">{fm.description}</p>
                  <div className="p-1.5 rounded bg-[#161B21] border border-[#2A333D] text-[11px] text-[#34D399]">
                    <strong>Mitigation:</strong> {fm.mitigation}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
