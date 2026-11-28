import { useState } from 'react';
import { Layers, Move, Ruler, ZoomIn, ZoomOut, ExternalLink } from 'lucide-react';
import { EpistemicBadge } from '../common/EpistemicBadge';

interface PinInfo {
  id: number;
  title: string;
  epistemicStatus: 'EVIDENCE' | 'INFERENCE';
  summary: string;
  xPct: number;
  yPct: number;
}

const PINS: PinInfo[] = [
  {
    id: 1,
    title: 'PIN 01 // STATOR DENSITY',
    epistemicStatus: 'EVIDENCE',
    summary: 'Slot fill is 68%. Switching to hair-pin copper design adds +12% torque constant.',
    xPct: 24,
    yPct: 24,
  },
  {
    id: 2,
    title: 'PIN 02 // CARRIER PRELOAD',
    epistemicStatus: 'INFERENCE',
    summary: 'Carrier needle bearings indicate 0.024mm axial slack under reversing load cycles.',
    xPct: 51,
    yPct: 30,
  },
  {
    id: 3,
    title: 'PIN 03 // THERMAL BUSBAR',
    epistemicStatus: 'EVIDENCE',
    summary: 'Phase busbar terminal junction: T_max = 114°C at 120 Nm continuous rating.',
    xPct: 31,
    yPct: 67,
  },
];

interface ActuatorCrossSectionProps {
  selectedSubsystemCode?: string;
  onInspectGeometry?: () => void;
}

export function ActuatorCrossSection({
  selectedSubsystemCode,
  onInspectGeometry,
}: ActuatorCrossSectionProps) {
  const [zoom, setZoom] = useState<number>(1);
  const [showDimensions, setShowDimensions] = useState<boolean>(true);
  const [showCaliper, setShowCaliper] = useState<boolean>(true);
  const [panOffset, setPanOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [panMode, setPanMode] = useState<boolean>(false);
  const [activePinId, setActivePinId] = useState<number>(1);

  const activePin = PINS.find((p) => p.id === activePinId) ?? PINS[0];

  const handleToggleZoom = () => {
    setZoom((z) => (z >= 1.3 ? 1 : Number((z + 0.15).toFixed(2))));
  };

  return (
    <div className="bg-[#161B21] rounded border border-[#2A333D] p-3 flex flex-col gap-2">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#2A333D]">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#9BA8B5]">
            Kinematic Cross-Section · Axial Schematic
          </span>
          <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-[#4B8DCA]/15 text-[#9acbff] font-semibold">
            ORTHO Z-PLANE
          </span>
          <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-[#1C232B] text-[#9BA8B5] border border-[#2A333D]">
            {Math.round(zoom * 100)}% SCALE · NOT CAD MODEL
          </span>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => {
              setPanMode((p) => !p);
              if (panMode) setPanOffset({ x: 0, y: 0 });
            }}
            className={`h-7 px-2 rounded border text-[11px] font-mono flex items-center gap-1 transition-colors ${
              panMode
                ? 'bg-[#4B8DCA]/20 border-[#4B8DCA] text-[#E6EBF0]'
                : 'bg-[#1C232B] border-[#2A333D] text-[#9BA8B5] hover:text-[#E6EBF0]'
            }`}
            title="Toggle Offset Inspection"
          >
            <Move className="w-3.5 h-3.5" />
            <span className="hidden xl:inline">Pan</span>
          </button>
          <button
            type="button"
            onClick={handleToggleZoom}
            className="h-7 px-2 rounded bg-[#1C232B] border border-[#2A333D] text-[#9BA8B5] hover:text-[#E6EBF0] text-[11px] font-mono flex items-center gap-1 transition-colors"
            title="Cycle Zoom Scale"
          >
            {zoom > 1 ? <ZoomOut className="w-3.5 h-3.5" /> : <ZoomIn className="w-3.5 h-3.5" />}
            <span className="hidden xl:inline">Zoom</span>
          </button>
          <button
            type="button"
            onClick={() => setShowDimensions((d) => !d)}
            className={`h-7 px-2 rounded border text-[11px] font-mono flex items-center gap-1 transition-colors ${
              showDimensions
                ? 'bg-[#1C232B] border-[#52B8C5]/50 text-[#72d5e2]'
                : 'bg-[#1C232B] border-[#2A333D] text-[#9BA8B5]'
            }`}
            title="Toggle Callout Layers"
          >
            <Layers className="w-3.5 h-3.5" />
            <span className="hidden xl:inline">Layers</span>
          </button>
          <button
            type="button"
            onClick={() => setShowCaliper((c) => !c)}
            className={`h-7 px-2 rounded border text-[11px] font-mono flex items-center gap-1 transition-colors ${
              showCaliper
                ? 'bg-[#4B8DCA]/15 border-[#4B8DCA]/50 text-[#9acbff]'
                : 'bg-[#1C232B] border-[#2A333D] text-[#9BA8B5]'
            }`}
            title="Toggle Measurement Dimension Rule"
          >
            <Ruler className="w-3.5 h-3.5" />
            <span className="hidden xl:inline">Caliper</span>
          </button>
        </div>
      </div>

      {/* Viewport */}
      <div
        className="relative w-full h-[290px] bg-[#101317] rounded border border-[#2A333D] overflow-hidden flex items-center justify-center"
        onClick={() => {
          if (panMode) {
            setPanOffset((prev) => (prev.x === 0 ? { x: 18, y: -6 } : { x: 0, y: 0 }));
          }
        }}
      >
        <svg className="absolute inset-0 w-full h-full opacity-20 pointer-events-none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="grid_enhanced" width="24" height="24" patternUnits="userSpaceOnUse">
              <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#687786" strokeWidth="0.5" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid_enhanced)" />
        </svg>

        <div
          className="w-full h-full flex items-center justify-center transition-transform duration-150"
          style={{
            transform: `translate(${panOffset.x}px, ${panOffset.y}px) scale(${zoom})`,
          }}
        >
          <svg
            className="w-full h-full max-h-[260px] p-2 select-none"
            viewBox="0 0 680 260"
            xmlns="http://www.w3.org/2000/svg"
          >
            <line x1="20" x2="660" y1="130" y2="130" stroke="#687786" strokeDasharray="8 4 2 4" strokeWidth="0.8" />
            <text x="30" y="122" fill="#687786" fontSize="9" fontFamily="JetBrains Mono" fontWeight="600">
              CENTERLINE AXIS
            </text>
            <path
              d="M 60,30 L 620,30 L 640,60 L 640,200 L 620,230 L 60,230 L 60,30 Z"
              fill="#161B21"
              stroke={selectedSubsystemCode === 'SUB-05' ? '#9acbff' : '#414750'}
              strokeWidth={selectedSubsystemCode === 'SUB-05' ? '2' : '1.5'}
            />
            <rect x="100" y="50" width="500" height="160" fill="#101317" stroke="#2A333D" strokeWidth="1" />
            {/* Stator & Rotor */}
            <rect
              x="130"
              y="55"
              width="130"
              height="40"
              fill="#272a2e"
              stroke={selectedSubsystemCode === 'SUB-01' ? '#9acbff' : '#4B8DCA'}
              strokeWidth={selectedSubsystemCode === 'SUB-01' ? '2' : '1'}
            />
            <rect
              x="130"
              y="165"
              width="130"
              height="40"
              fill="#272a2e"
              stroke={selectedSubsystemCode === 'SUB-01' ? '#9acbff' : '#4B8DCA'}
              strokeWidth={selectedSubsystemCode === 'SUB-01' ? '2' : '1'}
            />
            <rect x="150" y="65" width="90" height="25" fill="#329eab" fillOpacity="0.28" stroke="#52B8C5" strokeDasharray="3 2" strokeWidth="1" />
            <rect x="150" y="170" width="90" height="25" fill="#329eab" fillOpacity="0.28" stroke="#52B8C5" strokeDasharray="3 2" strokeWidth="1" />
            <rect x="130" y="100" width="130" height="15" fill="#191c20" stroke="#8b919b" strokeWidth="1" />
            <rect x="130" y="145" width="130" height="15" fill="#191c20" stroke="#8b919b" strokeWidth="1" />
            <rect x="90" y="120" width="230" height="20" fill="#323539" stroke="#9acbff" strokeWidth="1" />
            {/* Planetary stages */}
            <rect
              x="330"
              y="65"
              width="45"
              height="130"
              fill="#1C232B"
              stroke={selectedSubsystemCode === 'SUB-02' ? '#72d5e2' : '#8b919b'}
              strokeWidth={selectedSubsystemCode === 'SUB-02' ? '2' : '1'}
            />
            <circle cx="352" cy="85" r="14" fill="#272a2e" stroke="#52B8C5" strokeWidth="1" />
            <circle cx="352" cy="175" r="14" fill="#272a2e" stroke="#52B8C5" strokeWidth="1" />
            <rect
              x="410"
              y="55"
              width="60"
              height="150"
              fill="#1C232B"
              stroke={selectedSubsystemCode === 'SUB-02' ? '#72d5e2' : '#8b919b'}
              strokeWidth={selectedSubsystemCode === 'SUB-02' ? '2' : '1'}
            />
            <circle cx="440" cy="80" r="20" fill="#272a2e" stroke="#52B8C5" strokeWidth="1" />
            <circle cx="440" cy="180" r="20" fill="#272a2e" stroke="#52B8C5" strokeWidth="1" />
            {/* Encoder */}
            <rect
              x="500"
              y="75"
              width="70"
              height="110"
              fill="#161B21"
              stroke="#34D399"
              strokeDasharray="4 2"
              strokeWidth={selectedSubsystemCode === 'SUB-03' ? '2' : '1'}
            />
            <line x1="535" x2="535" y1="75" y2="185" stroke="#34D399" strokeWidth="1" />
            {/* Output spline */}
            <polygon points="600,105 655,115 655,145 600,155" fill="#4B8DCA" fillOpacity="0.35" stroke="#9acbff" strokeWidth="1.2" />

            {showCaliper && (
              <>
                <line x1="130" x2="260" y1="40" y2="40" stroke="#9BA8B5" strokeWidth="1" />
                <line x1="130" x2="130" y1="35" y2="45" stroke="#9BA8B5" strokeWidth="1" />
                <line x1="260" x2="260" y1="35" y2="45" stroke="#9BA8B5" strokeWidth="1" />
                <text x="160" y="34" fill="#9acbff" fontSize="11" fontFamily="JetBrains Mono" fontWeight="700">
                  L_stator = 64.00 ± 0.05 mm
                </text>
              </>
            )}
          </svg>
        </div>

        {/* Interactive Pins */}
        {showDimensions &&
          PINS.map((pin) => {
            const isSelected = pin.id === activePinId;
            return (
              <button
                key={pin.id}
                type="button"
                onClick={() => setActivePinId(pin.id)}
                aria-label={`Inspect ${pin.title}`}
                style={{ left: `${pin.xPct}%`, top: `${pin.yPct}%` }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 h-6 w-6 rounded-full font-mono text-[11px] font-bold flex items-center justify-center transition-colors border ${
                  isSelected
                    ? 'bg-[#52B8C5] text-[#101317] border-[#E6EBF0]'
                    : 'bg-[#1C232B] text-[#72d5e2] border-[#52B8C5] hover:bg-[#52B8C5] hover:text-[#101317]'
                }`}
              >
                {pin.id}
              </button>
            );
          })}

        {/* Active Pin Readout Overlay */}
        {showDimensions && (
          <div className="absolute top-2 right-2 w-72 max-w-[calc(100%-16px)] bg-[#1C232B]/95 border border-[#2A333D] rounded p-2 text-left">
            <div className="flex items-start justify-between gap-1.5 mb-1">
              <span className="font-mono text-[10px] font-bold text-[#72d5e2] leading-tight">
                {activePin.title}
              </span>
              <EpistemicBadge status={activePin.epistemicStatus} compact />
            </div>
            <p className="text-[11px] text-[#E6EBF0] leading-snug">{activePin.summary}</p>
          </div>
        )}

        {/* Bottom Legend Bar */}
        <div className="absolute bottom-2 left-2 right-2 px-3 py-1.5 bg-[#1C232B]/95 border border-[#2A333D] rounded flex items-center justify-between gap-2">
          <div className="flex items-center gap-4 font-mono text-[11px] text-[#E6EBF0] overflow-x-auto">
            <span className="whitespace-nowrap">[1] Slot Fill: 68%</span>
            <span className="whitespace-nowrap">[2] Bearings Δ: 0.024 mm</span>
            <span className="whitespace-nowrap">[3] Phase Junc: 114°C</span>
          </div>
          <button
            type="button"
            onClick={onInspectGeometry}
            className="font-mono text-[11px] text-[#9acbff] hover:underline flex items-center gap-1 whitespace-nowrap shrink-0 font-semibold"
          >
            <span>Open Architecture View</span>
            <ExternalLink className="w-3 h-3" />
          </button>
        </div>
      </div>
    </div>
  );
}
