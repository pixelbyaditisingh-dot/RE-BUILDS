import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FileDown,
  Search,
  AlertTriangle,
  ChevronDown,
  ChevronRight,
} from 'lucide-react';
import { useEngineeringStore } from '../hooks/useEngineeringStore';
import { EpistemicBadge } from '../components/common/EpistemicBadge';
import { VolumeCostChart } from '../components/charts/VolumeCostChart';
import { calculateBomTotals } from '../utils/engineeringMath';
import { formatCurrency } from '../utils/formatting';
import type { BomComponentItem } from '../types/engineering';

export function ComponentsCostPage() {
  const { activeProject, triggerExportBundle } = useEngineeringStore();
  const navigate = useNavigate();

  const [viewMode, setViewMode] = useState<'tree' | 'flat'>('tree');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({});

  const currency = activeProject.constraints.currency;
  const decimals = currency === 'INR' ? 0 : 2;

  const filteredComponents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return activeProject.bomComponents;
    return activeProject.bomComponents.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.partNumber.toLowerCase().includes(q) ||
        c.material.toLowerCase().includes(q) ||
        c.functionDesc.toLowerCase().includes(q)
    );
  }, [activeProject.bomComponents, searchQuery]);

  const totals = useMemo(() => calculateBomTotals(filteredComponents), [filteredComponents]);

  const groupedComponents = useMemo(() => {
    const map = new Map<string, BomComponentItem[]>();
    for (const item of filteredComponents) {
      const existing = map.get(item.subsystemGroup) ?? [];
      existing.push(item);
      map.set(item.subsystemGroup, existing);
    }
    return Array.from(map.entries());
  }, [filteredComponents]);

  const toggleGroup = (groupName: string) => {
    setExpandedGroups((prev) => ({
      ...prev,
      [groupName]: prev[groupName] === false,
    }));
  };

  const ceilingDelta = activeProject.summaryStats.targetUnitCeiling - totals.unitBomTotal;

  return (
    <div className="p-4 space-y-4 max-w-[1600px] w-full mx-auto">
      {/* Top Summary Banner */}
      <section className="bg-[#161B21] border border-[#2A333D] rounded-[4px] p-3 flex flex-col xl:flex-row xl:items-center justify-between gap-3">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 flex-1">
          <div className="bg-[#101317] border border-[#2A333D] rounded-[4px] p-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] uppercase text-[#9BA8B5]">Total Unit BOM</span>
              <EpistemicBadge status="ESTIMATE" compact />
            </div>
            <div className="font-mono text-[20px] font-bold text-[#E6EBF0] mt-1 tabular-nums">
              {formatCurrency(totals.unitBomTotal, currency, decimals)}
              <span className="text-[11px] font-normal text-[#687786]"> / unit</span>
            </div>
          </div>

          <div className="bg-[#101317] border border-[#2A333D] rounded-[4px] p-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] uppercase text-[#9BA8B5]">Tooling &amp; NRE</span>
              <EpistemicBadge status="ESTIMATE" compact />
            </div>
            <div className="font-mono text-[20px] font-bold text-[#E6EBF0] mt-1 tabular-nums">
              {formatCurrency(activeProject.summaryStats.toolingNreCost, currency, 0)}
            </div>
          </div>

          <div className="bg-[#101317] border border-[#2A333D] rounded-[4px] p-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] uppercase text-[#9BA8B5]">Cost Ceiling Margin</span>
              <EpistemicBadge status="INFERENCE" compact />
            </div>
            <div
              className={`font-mono text-[16px] font-bold mt-1.5 tabular-nums ${
                ceilingDelta >= 0 ? 'text-[#34D399]' : 'text-[#F87171]'
              }`}
            >
              {ceilingDelta >= 0 ? 'Under Ceiling by ' : 'Over Ceiling by '}
              {formatCurrency(Math.abs(ceilingDelta), currency, decimals)}
            </div>
          </div>

          <div className="bg-[#101317] border border-[#2A333D] rounded-[4px] p-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] uppercase text-[#9BA8B5]">Validation State</span>
              <EpistemicBadge status="PENDING VALIDATION" compact />
            </div>
            <div className="text-[13px] font-semibold text-[#E6EBF0] mt-1.5">
              BOM Pricing Requires RFQ Verification
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => navigate('/reports-and-export')}
            className="h-9 px-3.5 rounded-[4px] bg-[#4B8DCA] hover:bg-[#5CA0DE] text-[#101317] font-semibold text-[12px] flex items-center gap-1.5"
          >
            <FileDown className="w-4 h-4" />
            <span>Open Dossier &amp; Export</span>
          </button>
        </div>
      </section>

      {/* Multi-Tier BOM Table */}
      <section className="bg-[#161B21] border border-[#2A333D] rounded-[4px] p-3 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-2 border-b border-[#2A333D]">
          <div>
            <h1 className="text-[15px] font-semibold text-[#E6EBF0]">
              Multi-Tier Bill of Materials &amp; Parametric Cost Schedule
            </h1>
            <p className="font-mono text-[11px] text-[#9BA8B5]">
              {activeProject.code} · {filteredComponents.length} Line Items · All estimated costs clearly tagged
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <div className="flex items-center gap-1.5 bg-[#101317] border border-[#2A333D] rounded-[4px] px-2.5 h-8">
              <Search className="w-3.5 h-3.5 text-[#687786]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter part, material, function..."
                aria-label="Filter BOM components"
                className="bg-transparent text-[12px] text-[#E6EBF0] placeholder:text-[#687786] focus:outline-none w-48"
              />
            </div>

            <div className="flex items-center bg-[#101317] border border-[#2A333D] rounded-[4px] p-0.5 font-mono text-[11px]">
              <button
                type="button"
                onClick={() => setViewMode('tree')}
                className={`px-2.5 py-1 rounded-[3px] ${
                  viewMode === 'tree'
                    ? 'bg-[#4B8DCA] text-[#101317] font-semibold'
                    : 'text-[#9BA8B5] hover:text-[#E6EBF0]'
                }`}
              >
                BOM Tree
              </button>
              <button
                type="button"
                onClick={() => setViewMode('flat')}
                className={`px-2.5 py-1 rounded-[3px] ${
                  viewMode === 'flat'
                    ? 'bg-[#4B8DCA] text-[#101317] font-semibold'
                    : 'text-[#9BA8B5] hover:text-[#E6EBF0]'
                }`}
              >
                Flat List
              </button>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto bg-[#101317] border border-[#2A333D] rounded-[4px]">
          <table className="w-full text-left border-collapse text-[12px]">
            <thead>
              <tr className="bg-[#1C232B] border-b border-[#2A333D] font-mono text-[10px] uppercase text-[#9BA8B5]">
                <th className="py-2.5 px-3">Component / P/N / Description</th>
                <th className="py-2.5 px-2.5">Function &amp; Rationale</th>
                <th className="py-2.5 px-2.5">Material</th>
                <th className="py-2.5 px-2.5 text-right">Qty</th>
                <th className="py-2.5 px-2.5 text-right">Unit / Direct</th>
                <th className="py-2.5 px-2.5 text-right">Process</th>
                <th className="py-2.5 px-2.5 text-right">Line Total (Est.)</th>
                <th className="py-2.5 px-3 text-center">Source / Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2A333D]">
              {viewMode === 'tree'
                ? groupedComponents.map(([groupName, items]) => {
                    const isOpen = expandedGroups[groupName] !== false;
                    return (
                      <FragmentGroup
                        key={groupName}
                        groupName={groupName}
                        items={items}
                        isOpen={isOpen}
                        onToggle={() => toggleGroup(groupName)}
                        currency={currency}
                        decimals={decimals}
                      />
                    );
                  })
                : filteredComponents.map((item) => (
                    <BomRow
                      key={item.id}
                      item={item}
                      currency={currency}
                      decimals={decimals}
                      indented={false}
                    />
                  ))}
            </tbody>
            <tfoot>
              <tr className="bg-[#1C232B] border-t border-[#2A333D] font-mono text-[12px] font-bold">
                <td colSpan={4} className="py-2.5 px-3 text-right text-[#9BA8B5] uppercase">
                  Direct Subtotals:
                </td>
                <td className="py-2.5 px-2.5 text-right text-[#72d5e2] tabular-nums">
                  {formatCurrency(totals.directMaterialTotal, currency, decimals)}
                </td>
                <td className="py-2.5 px-2.5 text-right text-[#9acbff] tabular-nums">
                  {formatCurrency(totals.processCostTotal, currency, decimals)}
                </td>
                <td className="py-2.5 px-2.5 text-right text-[#34D399] tabular-nums">
                  {formatCurrency(totals.unitBomTotal, currency, decimals)}
                </td>
                <td className="py-2.5 px-3 text-center">
                  <EpistemicBadge status="ESTIMATE" compact />
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>

      {/* Bottom Split: Volume Cost Curve + Supply Chain Risk */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        <section className="xl:col-span-7 bg-[#161B21] border border-[#2A333D] rounded-[4px] p-3 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-[14px] font-semibold text-[#E6EBF0]">
                Volume Cost Breakeven &amp; Scaling Curve
              </h2>
              <p className="font-mono text-[11px] text-[#9BA8B5]">
                Estimated unit BOM &amp; tooling NRE amortization across annual production tiers
              </p>
            </div>
            <EpistemicBadge status="ESTIMATE" compact />
          </div>

          <VolumeCostChart
            data={activeProject.costCurve}
            targetCeiling={activeProject.summaryStats.targetUnitCeiling}
            currency={currency}
          />
        </section>

        <section className="xl:col-span-5 bg-[#161B21] border border-[#2A333D] rounded-[4px] p-3 space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-[#2A333D]">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-[#F87171]" />
              <h2 className="text-[14px] font-semibold text-[#E6EBF0]">
                Supply Chain &amp; Critical Material Sensitivity
              </h2>
            </div>
            <button
              type="button"
              onClick={() => triggerExportBundle('BOM Cost Schedule (.CSV)')}
              className="font-mono text-[11px] text-[#9acbff] hover:underline"
            >
              Export CSV
            </button>
          </div>

          <div className="space-y-2.5">
            {filteredComponents
              .filter((c) => c.supplyRisk !== 'Low')
              .map((riskItem) => (
                <div
                  key={riskItem.id}
                  className="p-3 rounded-[4px] bg-[#101317] border border-[#2A333D] space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[13px] font-semibold text-[#E6EBF0]">
                      {riskItem.name} ({riskItem.material})
                    </span>
                    <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-[#EF4444]/15 text-[#F87171] font-bold">
                      {riskItem.supplyRisk}
                    </span>
                  </div>
                  <p className="text-[12px] text-[#9BA8B5] leading-snug">
                    Lead time: {riskItem.leadTimeWeeks} weeks · Alternate evaluated:{' '}
                    <strong className="text-[#E6EBF0]">{riskItem.alternateMaterial}</strong>.
                  </p>
                </div>
              ))}

            {filteredComponents.every((c) => c.supplyRisk === 'Low') && (
              <div className="p-3 rounded bg-[#101317] border border-[#2A333D] text-[12px] text-[#9BA8B5]">
                All filtered BOM line items currently carry Low supply risk classifications.
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

function FragmentGroup({
  groupName,
  items,
  isOpen,
  onToggle,
  currency,
  decimals,
}: {
  groupName: string;
  items: BomComponentItem[];
  isOpen: boolean;
  onToggle: () => void;
  currency: 'USD' | 'INR' | 'EUR' | 'GBP';
  decimals: number;
}) {
  return (
    <>
      <tr className="bg-[#1C232B]/70">
        <td colSpan={8} className="py-1.5 px-3">
          <button
            type="button"
            onClick={onToggle}
            className="flex items-center gap-1.5 text-[12px] font-semibold text-[#72d5e2] w-full text-left"
          >
            {isOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
            <span>{groupName}</span>
            <span className="font-mono text-[10px] text-[#687786]">({items.length} items)</span>
          </button>
        </td>
      </tr>
      {isOpen &&
        items.map((item) => (
          <BomRow
            key={item.id}
            item={item}
            currency={currency}
            decimals={decimals}
            indented
          />
        ))}
    </>
  );
}

function BomRow({
  item,
  currency,
  decimals,
  indented,
}: {
  item: BomComponentItem;
  currency: 'USD' | 'INR' | 'EUR' | 'GBP';
  decimals: number;
  indented: boolean;
}) {
  const lineTotal = item.directMaterialCost + item.processCost;
  return (
    <tr className="hover:bg-[#1C232B]/50 transition-colors">
      <td className={`py-2.5 pr-3 ${indented ? 'pl-8' : 'pl-3'}`}>
        <div className="font-semibold text-[#E6EBF0]">{item.name}</div>
        <div className="font-mono text-[10px] text-[#687786]">
          {item.partNumber} · {item.category}
        </div>
      </td>
      <td className="py-2.5 px-2.5 max-w-[240px]">
        <div className="text-[#E6EBF0]">{item.functionDesc}</div>
        <div className="text-[11px] text-[#9BA8B5]">{item.selectionRationale}</div>
      </td>
      <td className="py-2.5 px-2.5 font-mono text-[11px] text-[#9acbff]">{item.material}</td>
      <td className="py-2.5 px-2.5 text-right font-mono tabular-nums text-[#E6EBF0]">
        {item.quantity}
      </td>
      <td className="py-2.5 px-2.5 text-right font-mono tabular-nums text-[#E6EBF0]">
        {formatCurrency(item.directMaterialCost, currency, decimals)}
      </td>
      <td className="py-2.5 px-2.5 text-right font-mono tabular-nums text-[#E6EBF0]">
        {formatCurrency(item.processCost, currency, decimals)}
      </td>
      <td className="py-2.5 px-2.5 text-right font-mono font-bold tabular-nums text-[#34D399]">
        {formatCurrency(lineTotal, currency, decimals)}
      </td>
      <td className="py-2.5 px-3 text-center space-y-0.5">
        <div>
          <EpistemicBadge status={item.epistemicStatus} compact />
        </div>
        <div className="font-mono text-[10px] text-[#687786]">{item.sourceNote}</div>
      </td>
    </tr>
  );
}
