import { useState } from 'react';
import { SlidersHorizontal, ShieldAlert, Play, RotateCcw, CheckCircle2 } from 'lucide-react';
import { useEngineeringStore } from '../hooks/useEngineeringStore';
import { EpistemicBadge } from '../components/common/EpistemicBadge';
import { computeBoundaryRefinement } from '../utils/engineeringMath';

export function DesignRefinementPage() {
  const { activeProject, toggleRedesignOption } = useEngineeringStore();

  const [targetRpm, setTargetRpm] = useState(334);
  const [ambientTempC, setAmbientTempC] = useState(65);
  const [dutyCyclePct, setDutyCyclePct] = useState(25);
  const [result, setResult] = useState(() =>
    computeBoundaryRefinement({
      targetRpm: 334,
      ambientTempC: 65,
      dutyCyclePct: 25,
      baseTorqueNm: 120,
      baseEfficiencyPct: 91.8,
    })
  );

  const runSolver = () => {
    setResult(
      computeBoundaryRefinement({
        targetRpm,
        ambientTempC,
        dutyCyclePct,
        baseTorqueNm: 120,
        baseEfficiencyPct: 91.8,
      })
    );
  };

  const resetDefaults = () => {
    setTargetRpm(334);
    setAmbientTempC(65);
    setDutyCyclePct(25);
    setResult(
      computeBoundaryRefinement({
        targetRpm: 334,
        ambientTempC: 65,
        dutyCyclePct: 25,
        baseTorqueNm: 120,
        baseEfficiencyPct: 91.8,
      })
    );
  };

  return (
    <div className="p-4 space-y-4 max-w-[1500px] w-full mx-auto">
      <section className="bg-[#161B21] border border-[#2A333D] rounded-[4px] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="font-mono text-[10px] text-[#9acbff] uppercase tracking-wider font-semibold">
            ITERATIVE CONFIGURATION &amp; FMEA VERIFICATION
          </div>
          <h1 className="text-[18px] font-semibold text-[#E6EBF0]">
            Design Refinement &amp; Feasibility Assessment — {activeProject.code}
          </h1>
        </div>
        <EpistemicBadge status="PENDING VALIDATION" />
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Boundary Refinement Sliders */}
        <section className="lg:col-span-5 bg-[#161B21] border border-[#2A333D] rounded-[4px] p-4 space-y-4">
          <div className="flex items-center justify-between border-b border-[#2A333D] pb-2">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-[#9acbff]" />
              <h2 className="text-[14px] font-semibold text-[#E6EBF0]">
                Boundary Operating Envelope
              </h2>
            </div>
            <button
              type="button"
              onClick={resetDefaults}
              className="font-mono text-[11px] text-[#9BA8B5] hover:text-[#E6EBF0] flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          </div>

          <div className="space-y-4">
            <div>
              <div className="flex justify-between font-mono text-[12px] mb-1">
                <label htmlFor="ref-rpm" className="text-[#E6EBF0]">Target Output Speed</label>
                <span className="text-[#9acbff] font-bold tabular-nums">{targetRpm} RPM</span>
              </div>
              <input
                id="ref-rpm"
                type="range"
                min={100}
                max={450}
                value={targetRpm}
                onChange={(e) => setTargetRpm(Number(e.target.value))}
                className="w-full accent-[#4B8DCA]"
              />
            </div>

            <div>
              <div className="flex justify-between font-mono text-[12px] mb-1">
                <label htmlFor="ref-temp" className="text-[#E6EBF0]">Ambient Thermal Ceiling</label>
                <span className="text-[#F87171] font-bold tabular-nums">{ambientTempC} °C</span>
              </div>
              <input
                id="ref-temp"
                type="range"
                min={40}
                max={105}
                value={ambientTempC}
                onChange={(e) => setAmbientTempC(Number(e.target.value))}
                className="w-full accent-[#F87171]"
              />
            </div>

            <div>
              <div className="flex justify-between font-mono text-[12px] mb-1">
                <label htmlFor="ref-duty" className="text-[#E6EBF0]">Continuous Duty Cycle</label>
                <span className="text-[#72d5e2] font-bold tabular-nums">S3-{dutyCyclePct}%</span>
              </div>
              <input
                id="ref-duty"
                type="range"
                min={10}
                max={100}
                step={5}
                value={dutyCyclePct}
                onChange={(e) => setDutyCyclePct(Number(e.target.value))}
                className="w-full accent-[#52B8C5]"
              />
            </div>

            <button
              type="button"
              onClick={runSolver}
              className="w-full h-9 rounded-[4px] bg-[#4B8DCA] hover:bg-[#5CA0DE] text-[#101317] font-semibold text-[12px] flex items-center justify-center gap-1.5"
            >
              <Play className="w-4 h-4" />
              <span>Recalculate Parametric Margins</span>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-[#2A333D] font-mono">
            <div className="p-2.5 rounded bg-[#101317] border border-[#2A333D]">
              <div className="text-[10px] text-[#687786]">WINDING HOTSPOT (EST)</div>
              <div className="text-[16px] font-bold text-[#E6EBF0] tabular-nums">
                {result.estimatedWindingTempC} °C
              </div>
            </div>
            <div className="p-2.5 rounded bg-[#101317] border border-[#2A333D]">
              <div className="text-[10px] text-[#687786]">FLANK SAFETY (SH)</div>
              <div className="text-[16px] font-bold text-[#9acbff] tabular-nums">
                {result.safetyFactorSh}
              </div>
            </div>
            <div className="p-2.5 rounded bg-[#101317] border border-[#2A333D]">
              <div className="text-[10px] text-[#687786]">PEAK CURRENT</div>
              <div className="text-[16px] font-bold text-[#72d5e2] tabular-nums">
                {result.peakCurrentAmps} A
              </div>
            </div>
            <div className="p-2.5 rounded bg-[#101317] border border-[#2A333D]">
              <div className="text-[10px] text-[#687786]">L10H LIFE (EST)</div>
              <div className="text-[16px] font-bold text-[#34D399] tabular-nums">
                {result.estimatedLifeHours.toLocaleString()} hrs
              </div>
            </div>
          </div>
        </section>

        {/* Redesign Options & FMEA Risk Mitigations */}
        <div className="lg:col-span-7 space-y-4">
          <section className="bg-[#161B21] border border-[#2A333D] rounded-[4px] p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-[#2A333D] pb-2">
              <h2 className="text-[14px] font-semibold text-[#E6EBF0]">
                Proposed Configuration Refinements
              </h2>
              <EpistemicBadge status="AI-PROPOSED" compact />
            </div>

            <div className="space-y-2.5">
              {activeProject.redesignOptions.map((opt) => (
                <div
                  key={opt.id}
                  className="p-3 rounded bg-[#101317] border border-[#2A333D] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[12px] font-bold text-[#9acbff]">
                        {opt.code}: {opt.title}
                      </span>
                      <span className="font-mono text-[10px] text-[#34D399] font-bold">
                        {opt.benefitBadge}
                      </span>
                    </div>
                    <p className="text-[12px] text-[#9BA8B5]">{opt.description}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleRedesignOption(activeProject.id, opt.id)}
                    className={`h-8 px-3 rounded-[4px] font-mono text-[11px] font-semibold shrink-0 flex items-center gap-1.5 border ${
                      opt.applied
                        ? 'bg-[#10B981]/15 border-[#10B981]/40 text-[#34D399]'
                        : 'bg-[#1C232B] border-[#2A333D] text-[#E6EBF0] hover:border-[#4B8DCA]'
                    }`}
                  >
                    {opt.applied && <CheckCircle2 className="w-3.5 h-3.5" />}
                    <span>{opt.applied ? 'Applied to Configuration' : 'Apply Refinement'}</span>
                  </button>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-[#161B21] border border-[#2A333D] rounded-[4px] p-4 space-y-3">
            <div className="flex items-center gap-2 border-b border-[#2A333D] pb-2">
              <ShieldAlert className="w-4 h-4 text-[#F87171]" />
              <h2 className="text-[14px] font-semibold text-[#E6EBF0]">
                FMEA Feasibility &amp; Mitigation Registry
              </h2>
            </div>

            <div className="space-y-2.5">
              {activeProject.fmeaModes.map((fm) => (
                <div key={fm.id} className="p-3 rounded bg-[#101317] border border-[#2A333D] space-y-1.5">
                  <div className="flex items-center justify-between font-mono text-[11px]">
                    <span className="text-[#F87171] font-bold">
                      [{fm.code}] {fm.title}
                    </span>
                    <div className="flex items-center gap-2">
                      <EpistemicBadge status={fm.epistemicStatus} compact />
                      <span className="text-[#E6EBF0] font-bold">RPN {fm.rpn}</span>
                    </div>
                  </div>
                  <p className="text-[12px] text-[#9BA8B5]">{fm.description}</p>
                  <p className="text-[12px] text-[#34D399]">
                    <strong>Recommended Mitigation:</strong> {fm.mitigation}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
