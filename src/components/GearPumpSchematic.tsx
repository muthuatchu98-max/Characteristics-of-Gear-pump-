import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Maximize2, Minimize2, Info, X } from 'lucide-react';
import { ApparatusComponentInfo, SimulationOutput } from '../types/lab';
import { APPARATUS_COMPONENTS } from '../data/labContent';

interface GearPumpSchematicProps {
  output: SimulationOutput;
  isRunning: boolean;
  tankFillPct: number; // 0 to 100
  selectedComponentId: string | null;
  onSelectComponent: (id: string) => void;
  showLabels?: boolean;
  defaultView?: 'rig' | 'closeup';
  compact?: boolean;
}

/**
 * Generates an accurate SVG path for a spur gear centered at (0, 0).
 * Using 12 teeth ensures clear visual meshing at the pitch circle.
 */
function generateSpurGearPath(
  teeth: number,
  pitchRadius: number,
  addendum: number,
  dedendum: number
): string {
  const outerR = pitchRadius + addendum;
  const rootR = pitchRadius - dedendum;
  const pts: string[] = [];
  const step = (2 * Math.PI) / teeth;

  for (let i = 0; i < teeth; i++) {
    const base = i * step;
    // Angular fractions across one tooth pitch for clean involute-like trapezoidal flank
    const a0 = base + step * 0.0; // root start
    const a1 = base + step * 0.14; // flank rise start
    const a2 = base + step * 0.28; // tip start
    const a3 = base + step * 0.46; // tip end
    const a4 = base + step * 0.6; // flank fall end
    const a5 = base + step * 0.78; // root end

    const p = (r: number, a: number) => `${(r * Math.cos(a)).toFixed(2)},${(r * Math.sin(a)).toFixed(2)}`;
    if (i === 0) {
      pts.push(`M ${p(rootR, a0)}`);
    } else {
      pts.push(`L ${p(rootR, a0)}`);
    }
    pts.push(`L ${p(rootR, a1)}`);
    pts.push(`L ${p(outerR, a2)}`);
    pts.push(`L ${p(outerR, a3)}`);
    pts.push(`L ${p(rootR, a4)}`);
    pts.push(`L ${p(rootR, a5)}`);
  }
  pts.push('Z');
  return pts.join(' ');
}

function GaugeDial({
  cx,
  cy,
  r,
  value,
  min,
  max,
  label,
  unit,
  isVacuum,
  isSelected,
  onClick,
}: {
  cx: number;
  cy: number;
  r: number;
  value: number;
  min: number;
  max: number;
  label: string;
  unit: string;
  isVacuum?: boolean;
  isSelected: boolean;
  onClick: () => void;
}) {
  const clamped = Math.max(min, Math.min(max, value));
  const frac = (clamped - min) / (max - min);
  // Sweep from -135 deg to +135 deg
  const angleDeg = -135 + frac * 270;

  const ticks = useMemo(() => {
    const list: { x1: number; y1: number; x2: number; y2: number; major: boolean }[] = [];
    const total = 8;
    for (let i = 0; i <= total; i++) {
      const a = ((-135 + (i / total) * 270 - 90) * Math.PI) / 180;
      const major = i % 2 === 0;
      list.push({
        x1: cx + (r - (major ? 7 : 4)) * Math.cos(a),
        y1: cy + (r - (major ? 7 : 4)) * Math.sin(a),
        x2: cx + (r - 1.5) * Math.cos(a),
        y2: cy + (r - 1.5) * Math.sin(a),
        major,
      });
    }
    return list;
  }, [cx, cy, r]);

  return (
    <g
      onClick={onClick}
      className="cursor-pointer transition-opacity hover:opacity-90"
      role="button"
      aria-label={`${label}: ${value.toFixed(2)} ${unit}`}
    >
      <circle
        cx={cx}
        cy={cy}
        r={r + 3}
        fill={isSelected ? '#CCFBF1' : '#0B1F3A'}
        stroke={isSelected ? '#0D9488' : '#334155'}
        strokeWidth={isSelected ? 2.5 : 1.5}
      />
      <circle cx={cx} cy={cy} r={r} fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1" />
      {ticks.map((t, idx) => (
        <line
          key={idx}
          x1={t.x1}
          y1={t.y1}
          x2={t.x2}
          y2={t.y2}
          stroke={t.major ? '#0B1F3A' : '#94A3B8'}
          strokeWidth={t.major ? 1.5 : 0.9}
        />
      ))}
      <g transform={`rotate(${angleDeg} ${cx} ${cy})`}>
        <line
          x1={cx}
          y1={cy + 4}
          x2={cx}
          y2={cy - r + 5}
          stroke={isVacuum ? '#0284C7' : '#DC2626'}
          strokeWidth="2"
          strokeLinecap="round"
        />
      </g>
      <circle cx={cx} cy={cy} r="3" fill="#0B1F3A" />
      <text
        x={cx}
        y={cy + r * 0.52}
        textAnchor="middle"
        fontSize="7.5"
        fontFamily="IBM Plex Mono, monospace"
        fontWeight="600"
        fill="#0F172A"
      >
        {value.toFixed(2)}
      </text>
      <text
        x={cx}
        y={cy - r - 6}
        textAnchor="middle"
        fontSize="8.5"
        fontWeight="600"
        fill="#334155"
      >
        {label} ({unit})
      </text>
    </g>
  );
}

export const GearPumpSchematic: React.FC<GearPumpSchematicProps> = ({
  output,
  isRunning,
  tankFillPct,
  selectedComponentId,
  onSelectComponent,
  showLabels = true,
  defaultView = 'rig',
  compact = false,
}) => {
  const [viewMode, setViewMode] = useState<'rig' | 'closeup'>(defaultView);
  const [gearAngle, setGearAngle] = useState(0);
  const [flowOffset, setFlowOffset] = useState(0);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);

  useEffect(() => {
    setViewMode(defaultView);
  }, [defaultView]);

  useEffect(() => {
    if (!isRunning) {
      lastTimeRef.current = null;
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      return;
    }

    const animate = (timestamp: number) => {
      if (lastTimeRef.current === null) {
        lastTimeRef.current = timestamp;
      }
      const dt = Math.min(0.05, (timestamp - lastTimeRef.current) / 1000);
      lastTimeRef.current = timestamp;

      // Visually legible scaled angular speed proportional to RPM
      const visualDegPerSec = (output.rpm / 900) * 110;
      const flowSpeed = Math.max(12, output.qActLpm * 5.2);

      setGearAngle((prev) => (prev + visualDegPerSec * dt) % 360);
      setFlowOffset((prev) => (prev + flowSpeed * dt) % 40);

      rafRef.current = requestAnimationFrame(animate);
    };

    rafRef.current = requestAnimationFrame(animate);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [isRunning, output.rpm, output.qActLpm]);

  const teeth = 12;
  const rigGearPath = useMemo(() => generateSpurGearPath(teeth, 36, 6.2, 6.2), []);
  const closeGearPath = useMemo(() => generateSpurGearPath(teeth, 72, 12.2, 12.2), []);

  // Meshing phase offset so top & bottom teeth interlock cleanly at the vertical centerline
  // At 6 o'clock (90°) and 12 o'clock (270°): with 12 teeth (30° pitch),
  // root falls at base + 0 and tip falls at base + 0.37*30 = 11.1°.
  // Rotating the bottom gear by +15° (half pitch) ensures tooth tips enter opposing root gaps.
  const topAngle = gearAngle;
  const bottomAngle = -gearAngle + 180 / teeth;

  const selectedInfo: ApparatusComponentInfo | null = useMemo(
    () => APPARATUS_COMPONENTS.find((c) => c.id === selectedComponentId) ?? null,
    [selectedComponentId]
  );

  const selStroke = (id: string, fallback = '#0B1F3A') =>
    selectedComponentId === id ? '#0D9488' : fallback;
  const selWidth = (id: string, fallback = 1.8) => (selectedComponentId === id ? 3.2 : fallback);

  // Tank water height mapping (measuring tank interior: y=268..408 -> height=140)
  const clampedFill = Math.max(0, Math.min(100, tankFillPct));
  const measWaterH = (clampedFill / 100) * 126;
  const measWaterY = 408 - measWaterH;

  // Fluid color shifts slightly brighter teal at higher flow rate
  const fluidColor = output.qActLpm > 0.1 ? '#0D9488' : '#64748B';
  const pressureColor = output.deliveryPressureBar >= 6 ? '#DC2626' : '#0F766E';

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden print-flat">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-slate-200 bg-slate-50/70">
        <div className="flex items-center gap-3 min-w-0">
          <span className="text-sm font-semibold text-navy-900 whitespace-nowrap">
            {viewMode === 'rig' ? 'External Gear Pump Test Rig' : 'Meshing Gears Cutaway View'}
          </span>
          <span className="text-xs text-slate-500 hidden sm:inline">
            Click any component to inspect
          </span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <div className="flex items-center p-0.5 bg-slate-200/70 rounded-lg">
            <button
              type="button"
              onClick={() => setViewMode('rig')}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                viewMode === 'rig'
                  ? 'bg-white text-navy-900 shadow-xs'
                  : 'text-slate-600 hover:text-navy-900'
              }`}
            >
              <span className="inline-flex items-center gap-1.5">
                <Minimize2 className="w-3.5 h-3.5" />
                Full Rig
              </span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('closeup')}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                viewMode === 'closeup'
                  ? 'bg-white text-navy-900 shadow-xs'
                  : 'text-slate-600 hover:text-navy-900'
              }`}
            >
              <span className="inline-flex items-center gap-1.5">
                <Maximize2 className="w-3.5 h-3.5" />
                Gear Mesh
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* SVG Canvas */}
      <div className={`relative bg-[#F8FAFC] ${compact ? 'p-2' : 'p-3 sm:p-4'}`}>
        {viewMode === 'rig' ? (
          <svg
            viewBox="0 0 880 480"
            className="w-full h-auto max-h-[540px] select-none"
            role="img"
            aria-label="Interactive animated schematic of external gear pump hydraulic test rig"
          >
            <defs>
              <pattern id="labGrid" width="24" height="24" patternUnits="userSpaceOnUse">
                <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#E2E8F0" strokeWidth="0.6" />
              </pattern>
              <linearGradient id="waterGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#14B8A6" stopOpacity="0.65" />
                <stop offset="100%" stopColor="#0F766E" stopOpacity="0.88" />
              </linearGradient>
              <linearGradient id="steelGear" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#E2E8F0" />
                <stop offset="50%" stopColor="#94A3B8" />
                <stop offset="100%" stopColor="#475569" />
              </linearGradient>
              <linearGradient id="drivenGearGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#CBD5E1" />
                <stop offset="55%" stopColor="#64748B" />
                <stop offset="100%" stopColor="#334155" />
              </linearGradient>
              <marker
                id="arrowTeal"
                viewBox="0 0 10 10"
                refX="6"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#0D9488" />
              </marker>
            </defs>

            {/* Subtle engineering grid background */}
            <rect width="880" height="480" fill="url(#labGrid)" />

            {/* Rig Base Frame */}
            <rect x="28" y="424" width="824" height="14" rx="3" fill="#0B1F3A" />
            <rect x="348" y="346" width="134" height="78" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1" />
            <line x1="348" y1="346" x2="482" y2="424" stroke="#CBD5E1" strokeWidth="1.2" />
            <line x1="482" y1="346" x2="348" y2="424" stroke="#CBD5E1" strokeWidth="1.2" />

            {/* === 7. SUCTION TANK (SUMP) === */}
            <g
              onClick={() => onSelectComponent('suction-tank')}
              className="cursor-pointer"
              role="button"
              aria-label="Suction Tank"
            >
              <rect
                x="44"
                y="296"
                width="148"
                height="128"
                rx="4"
                fill="#FFFFFF"
                stroke={selStroke('suction-tank', '#334155')}
                strokeWidth={selWidth('suction-tank', 2)}
              />
              {/* Water body */}
              <rect x="46" y="328" width="144" height="94" fill="url(#waterGrad)" />
              <line x1="46" y1="328" x2="190" y2="328" stroke="#0F766E" strokeWidth="1.5" />
              {/* Piezometric surface wave ticks */}
              <line x1="60" y1="336" x2="88" y2="336" stroke="#CCFBF1" strokeWidth="1.5" />
              <line x1="122" y1="342" x2="160" y2="342" stroke="#CCFBF1" strokeWidth="1.2" />
              <text x="118" y="388" textAnchor="middle" fontSize="11" fontWeight="700" fill="#FFFFFF">
                Suction Tank
              </text>
              <text x="118" y="404" textAnchor="middle" fontSize="9" fill="#CCFBF1">
                Atmospheric Reservoir
              </text>
            </g>

            {/* === 6. SUCTION PIPE === */}
            <g
              onClick={() => onSelectComponent('suction-pipe')}
              className="cursor-pointer"
              role="button"
              aria-label="Suction Pipe"
            >
              {/* Outer pipe casing */}
              <path
                d="M 118 370 L 118 245 L 330 245"
                fill="none"
                stroke={selStroke('suction-pipe', '#475569')}
                strokeWidth="24"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M 118 370 L 118 245 L 330 245"
                fill="none"
                stroke="#E0F2FE"
                strokeWidth="16"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Animated suction flow dashes */}
              <path
                d="M 118 368 L 118 245 L 328 245"
                fill="none"
                stroke="#0284C7"
                strokeWidth="4.5"
                strokeDasharray="10 10"
                strokeDashoffset={isRunning ? -flowOffset : 0}
                opacity={isRunning ? 0.95 : 0.35}
              />
              {/* Strainer at suction intake */}
              <rect x="106" y="366" width="24" height="12" rx="2" fill="#334155" />
            </g>

            {/* Suction flow directional arrow label */}
            {showLabels && (
              <g>
                <line
                  x1="210"
                  y1="224"
                  x2="275"
                  y2="224"
                  stroke="#0284C7"
                  strokeWidth="1.8"
                  markerEnd="url(#arrowTeal)"
                />
                <text x="242" y="216" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#0369A1">
                  Suction Flow
                </text>
              </g>
            )}

            {/* === 10. VACUUM GAUGE === */}
            <line x1="218" y1="245" x2="218" y2="178" stroke="#334155" strokeWidth="4" />
            <GaugeDial
              cx={218}
              cy={152}
              r={26}
              value={output.suctionPressureBar}
              min={-1}
              max={0}
              label="Vacuum"
              unit="bar"
              isVacuum
              isSelected={selectedComponentId === 'vacuum-gauge'}
              onClick={() => onSelectComponent('vacuum-gauge')}
            />

            {/* === 5. ELECTRIC MOTOR & 4. SHAFT + 15. RPM + 16. TORQUE === */}
            <g
              onClick={() => onSelectComponent('electric-motor')}
              className="cursor-pointer"
              role="button"
              aria-label="Electric Motor"
            >
              <rect
                x="358"
                y="42"
                width="114"
                height="62"
                rx="8"
                fill="#0B1F3A"
                stroke={selStroke('electric-motor', '#1E3A5F')}
                strokeWidth={selWidth('electric-motor', 2)}
              />
              {/* Cooling fins */}
              {[372, 384, 396, 408, 420, 432, 444, 456].map((x) => (
                <line key={x} x1={x} y1="48" x2={x} y2="98" stroke="#1E3F6E" strokeWidth="2.2" />
              ))}
              <text x="415" y="70" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#FFFFFF">
                Electric Motor
              </text>
              <text x="415" y="85" textAnchor="middle" fontSize="8.5" fill="#94A3B8">
                Variable Speed Drive
              </text>
            </g>

            {/* 4. Driving Shaft connecting Motor down to Driving Gear housing */}
            <g
              onClick={() => onSelectComponent('driving-shaft')}
              className="cursor-pointer"
              role="button"
              aria-label="Driving Shaft"
            >
              <rect
                x="410"
                y="104"
                width="10"
                height="58"
                fill="#CBD5E1"
                stroke={selStroke('driving-shaft', '#475569')}
                strokeWidth={selWidth('driving-shaft', 1.4)}
              />
              <rect x="405" y="128" width="20" height="8" rx="1.5" fill="#334155" />
            </g>

            {/* 15. RPM Indicator readout box */}
            <g
              onClick={() => onSelectComponent('rpm-indicator')}
              className="cursor-pointer"
              role="button"
              aria-label="RPM Indicator"
            >
              <rect
                x="278"
                y="48"
                width="70"
                height="38"
                rx="4"
                fill="#071324"
                stroke={selStroke('rpm-indicator', '#0D9488')}
                strokeWidth={selWidth('rpm-indicator', 1.4)}
              />
              <text x="313" y="61" textAnchor="middle" fontSize="7.5" fill="#94A3B8" fontWeight="600">
                RPM
              </text>
              <text
                x="313"
                y="77"
                textAnchor="middle"
                fontSize="12.5"
                fontFamily="IBM Plex Mono, monospace"
                fontWeight="700"
                fill={isRunning ? '#2DD4BF' : '#64748B'}
              >
                {isRunning ? Math.round(output.rpm) : '0'}
              </text>
            </g>
            <line x1="348" y1="67" x2="358" y2="67" stroke="#64748B" strokeWidth="1.2" strokeDasharray="3 2" />

            {/* 16. Torque Indicator readout box */}
            <g
              onClick={() => onSelectComponent('torque-indicator')}
              className="cursor-pointer"
              role="button"
              aria-label="Torque Indicator"
            >
              <rect
                x="484"
                y="48"
                width="82"
                height="38"
                rx="4"
                fill="#071324"
                stroke={selStroke('torque-indicator', '#0D9488')}
                strokeWidth={selWidth('torque-indicator', 1.4)}
              />
              <text x="525" y="61" textAnchor="middle" fontSize="7.5" fill="#94A3B8" fontWeight="600">
                TORQUE (N·m)
              </text>
              <text
                x="525"
                y="77"
                textAnchor="middle"
                fontSize="12"
                fontFamily="IBM Plex Mono, monospace"
                fontWeight="700"
                fill={isRunning ? '#FBBF24' : '#64748B'}
              >
                {output.torqueNm.toFixed(2)}
              </text>
            </g>
            <line x1="425" y1="132" x2="525" y2="86" stroke="#64748B" strokeWidth="1.1" strokeDasharray="3 2" />

            {/* === 8. DELIVERY PIPE === */}
            <g
              onClick={() => onSelectComponent('delivery-pipe')}
              className="cursor-pointer"
              role="button"
              aria-label="Delivery Pipe"
            >
              <path
                d="M 500 245 L 592 245 L 592 150 L 758 150 L 758 242"
                fill="none"
                stroke={selStroke('delivery-pipe', '#334155')}
                strokeWidth="24"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M 500 245 L 592 245 L 592 150 L 758 150 L 758 242"
                fill="none"
                stroke="#CCFBF1"
                strokeWidth="16"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M 500 245 L 592 245 L 592 150 L 758 150 L 758 242"
                fill="none"
                stroke={fluidColor}
                strokeWidth="4.5"
                strokeDasharray="10 10"
                strokeDashoffset={isRunning ? -flowOffset : 0}
                opacity={isRunning && output.qActLpm > 0 ? 0.95 : 0.35}
              />
            </g>

            {/* === 1. EXTERNAL GEAR PUMP CASING === */}
            <g
              onClick={() => onSelectComponent('casing')}
              className="cursor-pointer"
              role="button"
              aria-label="External Gear Pump Casing"
            >
              {/* Outer flange plate */}
              <rect
                x="324"
                y="148"
                width="182"
                height="198"
                rx="48"
                fill="#0B1F3A"
                stroke={selStroke('casing', '#0B1F3A')}
                strokeWidth={selWidth('casing', 3)}
              />
              {/* Inner dual-bore figure-8 cavity filled with working fluid */}
              <circle cx="415" cy="209" r="46" fill="#0F766E" opacity="0.22" />
              <circle cx="415" cy="281" r="46" fill="#0F766E" opacity="0.22" />
              <rect x="336" y="229" width="158" height="32" fill="#0F766E" opacity="0.18" />

              {/* Outer periphery fluid flow guide arcs (showing fluid goes AROUND, never through center) */}
              <path
                d="M 370 226 A 46 46 0 0 1 460 226"
                fill="none"
                stroke="#14B8A6"
                strokeWidth="4"
                strokeDasharray="7 7"
                strokeDashoffset={isRunning ? -flowOffset * 0.7 : 0}
                opacity={isRunning ? 0.95 : 0.45}
              />
              <path
                d="M 370 264 A 46 46 0 0 0 460 264"
                fill="none"
                stroke="#14B8A6"
                strokeWidth="4"
                strokeDasharray="7 7"
                strokeDashoffset={isRunning ? -flowOffset * 0.7 : 0}
                opacity={isRunning ? 0.95 : 0.45}
              />
            </g>

            {/* === 2. DRIVING GEAR (Top, Clockwise) === */}
            <g
              transform={`translate(415 209)`}
              onClick={() => onSelectComponent('driving-gear')}
              className="cursor-pointer"
              role="button"
              aria-label="Driving Gear (rotates clockwise)"
            >
              <g transform={`rotate(${topAngle})`}>
                <path
                  d={rigGearPath}
                  fill="url(#steelGear)"
                  stroke={selStroke('driving-gear', '#0F172A')}
                  strokeWidth={selectedComponentId === 'driving-gear' ? 2.8 : 1.3}
                />
                <circle cx="0" cy="0" r="14" fill="#0B1F3A" />
                <circle cx="0" cy="0" r="6" fill="#CBD5E1" />
                {/* Keyway marker so rotation is clearly legible */}
                <rect x="-2.2" y="-12" width="4.4" height="6" fill="#14B8A6" />
              </g>
            </g>

            {/* === 3. DRIVEN GEAR (Bottom, Counter-Clockwise) === */}
            <g
              transform={`translate(415 281)`}
              onClick={() => onSelectComponent('driven-gear')}
              className="cursor-pointer"
              role="button"
              aria-label="Driven Gear (rotates counter-clockwise)"
            >
              <g transform={`rotate(${bottomAngle})`}>
                <path
                  d={rigGearPath}
                  fill="url(#drivenGearGrad)"
                  stroke={selStroke('driven-gear', '#0F172A')}
                  strokeWidth={selectedComponentId === 'driven-gear' ? 2.8 : 1.3}
                />
                <circle cx="0" cy="0" r="12" fill="#334155" />
                <circle cx="0" cy="0" r="5" fill="#E2E8F0" />
                <rect x="-2" y="-10" width="4" height="5" fill="#38BDF8" />
              </g>
            </g>

            {/* Gear rotation markers */}
            {showLabels && (
              <g fontSize="8.5" fontWeight="600" fill="#E2E8F0">
                <text x="415" y="160" textAnchor="middle">
                  Driving Gear (CW ↻)
                </text>
                <text x="415" y="340" textAnchor="middle">
                  Driven Gear (CCW ↺)
                </text>
              </g>
            )}

            {/* === 9. PRESSURE GAUGE === */}
            <line x1="556" y1="245" x2="556" y2="178" stroke="#334155" strokeWidth="4" />
            <GaugeDial
              cx={556}
              cy={152}
              r={26}
              value={output.deliveryPressureBar}
              min={0}
              max={8}
              label="Delivery"
              unit="bar"
              isSelected={selectedComponentId === 'pressure-gauge'}
              onClick={() => onSelectComponent('pressure-gauge')}
            />

            {/* === 12. PRESSURE CONTROL VALVE === */}
            <g
              onClick={() => onSelectComponent('pressure-control-valve')}
              className="cursor-pointer"
              role="button"
              aria-label="Pressure Control Valve"
            >
              <rect
                x="622"
                y="138"
                width="26"
                height="24"
                rx="3"
                fill={pressureColor}
                stroke={selStroke('pressure-control-valve', '#0B1F3A')}
                strokeWidth={selWidth('pressure-control-valve', 1.6)}
              />
              <line x1="635" y1="138" x2="635" y2="120" stroke="#0B1F3A" strokeWidth="3" />
              <line x1="619" y1="120" x2="651" y2="120" stroke="#DC2626" strokeWidth="4.5" strokeLinecap="round" />
              {showLabels && (
                <text x="635" y="109" textAnchor="middle" fontSize="8.5" fontWeight="600" fill="#334155">
                  Pressure Valve
                </text>
              )}
            </g>

            {/* === 11. FLOW CONTROL VALVE === */}
            <g
              onClick={() => onSelectComponent('flow-control-valve')}
              className="cursor-pointer"
              role="button"
              aria-label="Flow Control Valve"
            >
              <polygon
                points="688,139 704,150 688,161"
                fill="#0D9488"
                stroke={selStroke('flow-control-valve', '#0B1F3A')}
                strokeWidth={selWidth('flow-control-valve', 1.4)}
              />
              <polygon
                points="720,139 704,150 720,161"
                fill="#0D9488"
                stroke={selStroke('flow-control-valve', '#0B1F3A')}
                strokeWidth={selWidth('flow-control-valve', 1.4)}
              />
              <line x1="704" y1="150" x2="704" y2="126" stroke="#0B1F3A" strokeWidth="2.5" />
              <line x1="691" y1="126" x2="717" y2="126" stroke="#0B1F3A" strokeWidth="3.5" strokeLinecap="round" />
              {showLabels && (
                <text x="704" y="116" textAnchor="middle" fontSize="8.5" fontWeight="600" fill="#334155">
                  Flow Valve
                </text>
              )}
            </g>

            {/* Animated discharge stream falling into measuring tank */}
            {isRunning && output.qActLpm > 0.05 && (
              <g>
                <line
                  x1="758"
                  y1="242"
                  x2="758"
                  y2={Math.max(244, measWaterY)}
                  stroke="#14B8A6"
                  strokeWidth={Math.min(11, Math.max(4, output.qActLpm * 0.45))}
                  strokeDasharray="12 6"
                  strokeDashoffset={-flowOffset * 1.4}
                  opacity="0.9"
                />
              </g>
            )}

            {/* === 13. MEASURING TANK === */}
            <g
              onClick={() => onSelectComponent('measuring-tank')}
              className="cursor-pointer"
              role="button"
              aria-label="Measuring Tank"
            >
              <rect
                x="686"
                y="264"
                width="144"
                height="148"
                rx="4"
                fill="#FFFFFF"
                stroke={selStroke('measuring-tank', '#334155')}
                strokeWidth={selWidth('measuring-tank', 2)}
              />
              {/* Animated rising water */}
              <rect
                x="688"
                y={measWaterY}
                width="140"
                height={measWaterH}
                fill="url(#waterGrad)"
              />
              {measWaterH > 2 && (
                <line x1="688" y1={measWaterY} x2="828" y2={measWaterY} stroke="#0F766E" strokeWidth="2" />
              )}
              {/* Graduated piezometer scale ticks */}
              {[0, 25, 50, 75, 100].map((pct) => {
                const y = 408 - (pct / 100) * 126;
                return (
                  <g key={pct}>
                    <line x1="688" y1={y} x2="698" y2={y} stroke="#475569" strokeWidth="1.2" />
                    <text x="702" y={y + 3} fontSize="7.5" fontFamily="IBM Plex Mono, monospace" fill="#475569">
                      {pct}%
                    </text>
                  </g>
                );
              })}
              <text x="765" y="300" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0B1F3A">
                Measuring Tank
              </text>
              <text
                x="765"
                y="316"
                textAnchor="middle"
                fontSize="9.5"
                fontFamily="IBM Plex Mono, monospace"
                fontWeight="600"
                fill="#0F766E"
              >
                {output.collectedVolumeL.toFixed(2)} L / {output.collectionTimeSec}s
              </text>
            </g>

            {/* === 14. STOP VALVE (Tank drain / isolating valve) === */}
            <g
              onClick={() => onSelectComponent('stop-valve')}
              className="cursor-pointer"
              role="button"
              aria-label="Stop Valve"
            >
              <rect
                x="744"
                y="412"
                width="28"
                height="12"
                fill="#475569"
                stroke={selStroke('stop-valve', '#0B1F3A')}
                strokeWidth={selWidth('stop-valve', 1.2)}
              />
              <circle cx="758" cy="418" r="5" fill={isRunning ? '#DC2626' : '#0D9488'} stroke="#FFFFFF" strokeWidth="1" />
              {showLabels && (
                <text x="758" y="458" textAnchor="middle" fontSize="8.5" fontWeight="600" fill="#334155">
                  Stop Valve ({isRunning ? 'Closed' : 'Drain'})
                </text>
              )}
            </g>

            {/* Delivery flow label */}
            {showLabels && (
              <g>
                <text x="546" y="268" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#0F766E">
                  Delivery →
                </text>
                <text x="415" y="378" textAnchor="middle" fontSize="9" fontWeight="600" fill="#334155">
                  External Gear Pump
                </text>
                <text
                  x="415"
                  y="393"
                  textAnchor="middle"
                  fontSize="8.5"
                  fontFamily="IBM Plex Mono, monospace"
                  fill="#0F766E"
                >
                  Qact: {output.qActLpm.toFixed(2)} L/min
                </text>
                <text x="118" y="458" textAnchor="middle" fontSize="8.5" fill="#475569">
                  Ps = {output.suctionPressureBar.toFixed(3)} bar
                </text>
                <text x="415" y="458" textAnchor="middle" fontSize="8.5" fill="#475569">
                  Vd = {output.displacementCm3} cm³/rev · ΔP = {output.deltaPBar.toFixed(2)} bar
                </text>
              </g>
            )}
          </svg>
        ) : (
          /* === GEAR MESH CLOSE-UP CUTAWAY === */
          <svg
            viewBox="0 0 880 480"
            className="w-full h-auto max-h-[540px] select-none"
            role="img"
            aria-label="Close-up animated cross-section of external gear pump meshing teeth and outer fluid transport"
          >
            <defs>
              <pattern id="labGridClose" width="24" height="24" patternUnits="userSpaceOnUse">
                <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#E2E8F0" strokeWidth="0.6" />
              </pattern>
              <linearGradient id="steelGearClose" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#F1F5F9" />
                <stop offset="50%" stopColor="#94A3B8" />
                <stop offset="100%" stopColor="#475569" />
              </linearGradient>
              <marker
                id="arrowWhite"
                viewBox="0 0 10 10"
                refX="6"
                refY="5"
                markerWidth="5.5"
                markerHeight="5.5"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#14B8A6" />
              </marker>
            </defs>
            <rect width="880" height="480" fill="url(#labGridClose)" />

            {/* Suction & Delivery Ports */}
            <rect x="80" y="196" width="220" height="88" fill="#E0F2FE" stroke="#0284C7" strokeWidth="2" />
            <rect x="580" y="196" width="220" height="88" fill="#CCFBF1" stroke="#0F766E" strokeWidth="2" />

            {/* Animated inlet & outlet stream lines */}
            <line
              x1="92"
              y1="240"
              x2="290"
              y2="240"
              stroke="#0284C7"
              strokeWidth="6"
              strokeDasharray="14 10"
              strokeDashoffset={isRunning ? -flowOffset : 0}
            />
            <line
              x1="590"
              y1="240"
              x2="788"
              y2="240"
              stroke="#0F766E"
              strokeWidth="6"
              strokeDasharray="14 10"
              strokeDashoffset={isRunning ? -flowOffset : 0}
            />

            {/* Pump Casing Figure-8 */}
            <rect
              x="292"
              y="62"
              width="296"
              height="356"
              rx="108"
              fill="#0B1F3A"
              stroke={selStroke('casing', '#0B1F3A')}
              strokeWidth={selWidth('casing', 3)}
              onClick={() => onSelectComponent('casing')}
              className="cursor-pointer"
            />
            {/* Fluid annulus around outer gear tips */}
            <circle cx="440" cy="168" r="94" fill="#0D9488" opacity="0.28" />
            <circle cx="440" cy="312" r="94" fill="#0D9488" opacity="0.28" />
            <rect x="292" y="198" width="296" height="84" fill="#0D9488" opacity="0.16" />

            {/* Outer periphery flow arcs */}
            <path
              d="M 352 198 A 90 90 0 0 1 528 198"
              fill="none"
              stroke="#2DD4BF"
              strokeWidth="6"
              strokeDasharray="12 10"
              strokeDashoffset={isRunning ? -flowOffset : 0}
            />
            <path
              d="M 352 282 A 90 90 0 0 0 528 282"
              fill="none"
              stroke="#2DD4BF"
              strokeWidth="6"
              strokeDasharray="12 10"
              strokeDashoffset={isRunning ? -flowOffset : 0}
            />

            {/* Top Driving Gear */}
            <g
              transform="translate(440 168)"
              onClick={() => onSelectComponent('driving-gear')}
              className="cursor-pointer"
            >
              <g transform={`rotate(${topAngle})`}>
                <path
                  d={closeGearPath}
                  fill="url(#steelGearClose)"
                  stroke={selStroke('driving-gear', '#0F172A')}
                  strokeWidth={selectedComponentId === 'driving-gear' ? 3 : 1.6}
                />
                <circle cx="0" cy="0" r="28" fill="#0B1F3A" />
                <circle cx="0" cy="0" r="11" fill="#E2E8F0" />
                <rect x="-4" y="-24" width="8" height="12" fill="#14B8A6" />
              </g>
            </g>

            {/* Bottom Driven Gear */}
            <g
              transform="translate(440 312)"
              onClick={() => onSelectComponent('driven-gear')}
              className="cursor-pointer"
            >
              <g transform={`rotate(${bottomAngle})`}>
                <path
                  d={closeGearPath}
                  fill="url(#steelGearClose)"
                  stroke={selStroke('driven-gear', '#0F172A')}
                  strokeWidth={selectedComponentId === 'driven-gear' ? 3 : 1.6}
                />
                <circle cx="0" cy="0" r="24" fill="#334155" />
                <circle cx="0" cy="0" r="10" fill="#E2E8F0" />
                <rect x="-4" y="-20" width="8" height="10" fill="#38BDF8" />
              </g>
            </g>

            {/* Callout Annotations */}
            <g fontFamily="Plus Jakarta Sans, sans-serif">
              <text x="180" y="182" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0369A1">
                Suction Port (Low P)
              </text>
              <text x="180" y="308" textAnchor="middle" fontSize="10.5" fill="#334155">
                Teeth unmesh &amp; expand cavity
              </text>
              <text x="180" y="324" textAnchor="middle" fontSize="10.5" fontFamily="IBM Plex Mono, monospace" fill="#0284C7">
                Ps = {output.suctionPressureBar.toFixed(3)} bar
              </text>

              <text x="700" y="182" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0F766E">
                Delivery Port (High P)
              </text>
              <text x="700" y="308" textAnchor="middle" fontSize="10.5" fill="#334155">
                Teeth re-mesh &amp; expel fluid
              </text>
              <text x="700" y="324" textAnchor="middle" fontSize="10.5" fontFamily="IBM Plex Mono, monospace" fill="#0F766E">
                Pd = {output.deliveryPressureBar.toFixed(2)} bar
              </text>

              <text x="440" y="42" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0B1F3A">
                Fluid carried around upper periphery (Driving Gear: CW ↻)
              </text>
              <text x="440" y="446" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0B1F3A">
                Fluid carried around lower periphery (Driven Gear: CCW ↺)
              </text>

              {/* Center seal note */}
              <rect x="372" y="226" width="136" height="28" rx="4" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1" opacity="0.94" />
              <text x="440" y="244" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#0B1F3A">
                Mesh Seal (Blocks Backflow)
              </text>
            </g>
          </svg>
        )}
      </div>

      {/* Interactive Component Inspector Strip */}
      {selectedInfo ? (
        <div className="border-t border-slate-200 bg-white px-5 py-4">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1.5 min-w-0">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span className="font-mono font-semibold text-teal-700">
                  Component {String(selectedInfo.number).padStart(2, '0')}
                </span>
                <span aria-hidden="true">·</span>
                <span>{selectedInfo.category}</span>
              </div>
              <h4 className="text-base font-bold text-navy-900">{selectedInfo.name}</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1 text-xs leading-relaxed text-slate-600">
                <div>
                  <span className="font-semibold text-navy-900 block mb-0.5">Function</span>
                  {selectedInfo.function}
                </div>
                <div>
                  <span className="font-semibold text-navy-900 block mb-0.5">Working Principle</span>
                  {selectedInfo.workingPrinciple}
                </div>
                <div>
                  <span className="font-semibold text-navy-900 block mb-0.5">
                    Engineering Significance
                  </span>
                  {selectedInfo.engineeringSignificance}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onSelectComponent('')}
              className="p-1.5 rounded-md text-slate-400 hover:text-navy-900 hover:bg-slate-100 shrink-0 cursor-pointer"
              aria-label="Close component details"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : (
        <div className="border-t border-slate-200 bg-slate-50/70 px-4 py-2.5 flex items-center gap-2 text-xs text-slate-600">
          <Info className="w-3.5 h-3.5 text-teal-700 shrink-0" />
          <span>
            Select any component in the schematic (casing, meshing gears, motor, gauges, valves, or
            measuring tank) to inspect its function and working principle.
          </span>
        </div>
      )}
    </div>
  );
};
