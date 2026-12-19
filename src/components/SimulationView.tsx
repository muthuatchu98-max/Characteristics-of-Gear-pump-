import React, { useEffect, useState } from 'react';
import {
  Play,
  Square,
  RotateCcw,
  PlusCircle,
  RefreshCw,
  AlertTriangle,
  Timer,
  Droplets,
} from 'lucide-react';
import {
  NavSectionId,
  SimulationOutput,
  SimulationParams,
  TorqueMode,
} from '../types/lab';
import { GearPumpSchematic } from './GearPumpSchematic';

interface SimulationViewProps {
  params: SimulationParams;
  output: SimulationOutput;
  displayedOutput: SimulationOutput;
  isRunning: boolean;
  selectedComponentId: string | null;
  onSelectComponent: (id: string) => void;
  onChangeParams: (patch: Partial<SimulationParams>) => void;
  onStart: () => void;
  onStop: () => void;
  onReset: () => void;
  onRecordTrial: (collectedVolL: number, elapsedSec: number) => void;
  onNewTrial: () => void;
  onNavigate: (section: NavSectionId) => void;
  trialCount: number;
}

export const SimulationView: React.FC<SimulationViewProps> = ({
  params,
  output,
  displayedOutput,
  isRunning,
  selectedComponentId,
  onSelectComponent,
  onChangeParams,
  onStart,
  onStop,
  onReset,
  onRecordTrial,
  onNewTrial,
  onNavigate,
  trialCount,
}) => {
  const [tankElapsedSec, setTankElapsedSec] = useState(0);
  const [isCollecting, setIsCollecting] = useState(false);
  const [recordFeedback, setRecordFeedback] = useState<string | null>(null);

  // Advance measuring tank collection timer while pump is running and collecting
  useEffect(() => {
    if (!isRunning || !isCollecting) return;
    const interval = window.setInterval(() => {
      setTankElapsedSec((prev) => {
        const next = prev + 0.1;
        if (next >= params.collectionTimeSec) {
          setIsCollecting(false);
          return params.collectionTimeSec;
        }
        return next;
      });
    }, 100);
    return () => window.clearInterval(interval);
  }, [isRunning, isCollecting, params.collectionTimeSec]);

  // Also gently animate ambient tank fill when running without active stopwatch
  const liveCollectedVolL = (output.qActLpm / 60) * tankElapsedSec;
  const tankFillPct = isCollecting || tankElapsedSec > 0
    ? Math.min(100, (tankElapsedSec / Math.max(1, params.collectionTimeSec)) * 100)
    : isRunning
      ? Math.min(92, 18 + (output.qActLpm / 45) * 65)
      : 0;

  const handleRecordClick = () => {
    const useMeasured = tankElapsedSec >= 0.5;
    const vol = useMeasured ? liveCollectedVolL : output.collectedVolumeL;
    const time = useMeasured ? tankElapsedSec : output.collectionTimeSec;
    onRecordTrial(vol, time);
    setRecordFeedback(`Recorded Trial #${trialCount + 1} (${vol.toFixed(3)} L in ${time.toFixed(1)} s)`);
    window.setTimeout(() => setRecordFeedback(null), 3500);
  };

  const handleNewTrialClick = () => {
    setTankElapsedSec(0);
    setIsCollecting(false);
    onNewTrial();
  };

  const handleStartToggle = () => {
    onStart();
  };

  const handleStopToggle = () => {
    setIsCollecting(false);
    onStop();
  };

  const handleResetAll = () => {
    setTankElapsedSec(0);
    setIsCollecting(false);
    onReset();
  };

  const handleStartTimer = () => {
    if (!isRunning) {
      onStart();
    }
    if (tankElapsedSec >= params.collectionTimeSec) {
      setTankElapsedSec(0);
    }
    setIsCollecting(true);
  };

  const instruments: { label: string; value: string; unit: string; highlight?: boolean; note?: string }[] = [
    { label: 'Pump Speed', value: `${Math.round(displayedOutput.rpm)}`, unit: 'RPM' },
    { label: 'Suction Pressure', value: displayedOutput.suctionPressureBar.toFixed(3), unit: 'bar' },
    { label: 'Delivery Pressure', value: displayedOutput.deliveryPressureBar.toFixed(2), unit: 'bar' },
    { label: 'Pressure Difference (ΔP)', value: displayedOutput.deltaPBar.toFixed(3), unit: 'bar' },
    { label: 'Theoretical Discharge', value: displayedOutput.qThLpm.toFixed(2), unit: 'L/min' },
    { label: 'Actual Discharge', value: displayedOutput.qActLpm.toFixed(2), unit: 'L/min', highlight: true },
    { label: 'Pump Slip', value: displayedOutput.slipLpm.toFixed(2), unit: 'L/min', note: `${displayedOutput.slipPercent.toFixed(1)}%` },
    { label: 'Volumetric Efficiency', value: displayedOutput.volumetricEfficiencyPct.toFixed(1), unit: '%', highlight: true },
    {
      label: 'Shaft Torque',
      value: displayedOutput.torqueNm.toFixed(3),
      unit: 'N·m',
      note: params.torqueMode === 'model' ? 'Model' : 'Input',
    },
    { label: 'Hydraulic Power', value: displayedOutput.hydraulicPowerW.toFixed(1), unit: 'W' },
    { label: 'Shaft Input Power', value: displayedOutput.shaftPowerW.toFixed(1), unit: 'W' },
    {
      label: 'Overall Efficiency',
      value: displayedOutput.overallEfficiencyPct.toFixed(1),
      unit: '%',
      highlight: true,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Top operation strip */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white border border-slate-200 rounded-xl px-5 py-3.5">
        <div className="flex items-center gap-3 min-w-0">
          <span
            className={`text-xs font-semibold px-2.5 py-1 rounded-md border whitespace-nowrap ${
              isRunning
                ? 'bg-teal-50 text-teal-800 border-teal-200'
                : 'bg-slate-100 text-slate-700 border-slate-200'
            }`}
          >
            {isRunning ? 'Pump Running' : 'Pump Stopped'}
          </span>
          <span className="text-xs text-slate-500 hidden sm:inline">
            Torque source: {params.torqueMode === 'model' ? 'Model-Derived (ηm assumed)' : 'Measured Input'}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleStartToggle}
            disabled={isRunning}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 disabled:bg-teal-600/40 text-white text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer disabled:cursor-not-allowed"
          >
            <Play className="w-3.5 h-3.5" />
            Start Pump
          </button>
          <button
            type="button"
            onClick={handleStopToggle}
            disabled={!isRunning}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-navy-900 hover:bg-navy-800 disabled:bg-slate-300 text-white text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer disabled:cursor-not-allowed"
          >
            <Square className="w-3.5 h-3.5" />
            Stop Pump
          </button>
          <button
            type="button"
            onClick={handleRecordClick}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-teal-600 text-teal-700 hover:bg-teal-50 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            Record Reading
          </button>
          <button
            type="button"
            onClick={handleNewTrialClick}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            New Trial
          </button>
          <button
            type="button"
            onClick={handleResetAll}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>
      </div>

      {/* Transient feedback */}
      {recordFeedback && (
        <div className="bg-teal-50 border border-teal-200 rounded-lg px-4 py-2.5 flex items-center justify-between gap-3 text-xs text-teal-900">
          <span className="font-medium">{recordFeedback}</span>
          <button
            type="button"
            onClick={() => onNavigate('observations')}
            className="font-semibold underline hover:text-teal-700 whitespace-nowrap cursor-pointer"
          >
            View Observation Table
          </button>
        </div>
      )}

      {/* Physical validity warning */}
      {output.efficiencyWarning && (
        <div className="bg-amber-50 border border-amber-300 rounded-lg px-4 py-3 flex items-start gap-2.5 text-xs text-amber-950">
          <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold">Physical Validity Notice: </span>
            {output.efficiencyWarning}
          </div>
        </div>
      )}

      {/* Main 2-column workspace: Schematic (left) + Control Deck (right) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8 space-y-4">
          <GearPumpSchematic
            output={isRunning ? output : displayedOutput}
            isRunning={isRunning}
            tankFillPct={tankFillPct}
            selectedComponentId={selectedComponentId}
            onSelectComponent={onSelectComponent}
          />

          {/* Measuring Tank Collection Timer Bar */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Timer className="w-5 h-5 text-teal-700 shrink-0" />
              <div>
                <div className="text-xs font-semibold text-navy-900">
                  Measuring Tank Timed Collection
                </div>
                <div className="text-xs text-slate-600 font-mono tabular-nums mt-0.5">
                  Elapsed: {tankElapsedSec.toFixed(1)} s / {params.collectionTimeSec} s
                  <span aria-hidden="true"> · </span>
                  Collected: {(isCollecting || tankElapsedSec > 0 ? liveCollectedVolL : output.collectedVolumeL).toFixed(3)} L
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {!isCollecting ? (
                <button
                  type="button"
                  onClick={handleStartTimer}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-navy-900 hover:bg-navy-800 text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
                >
                  <Droplets className="w-3.5 h-3.5 text-teal-400" />
                  {tankElapsedSec > 0 && tankElapsedSec < params.collectionTimeSec
                    ? 'Resume Collection'
                    : 'Run Tank Timer'}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsCollecting(false)}
                  className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
                >
                  Pause Timer
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setIsCollecting(false);
                  setTankElapsedSec(0);
                }}
                className="px-3 py-1.5 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-medium whitespace-nowrap cursor-pointer"
              >
                Drain Tank
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Interactive Control Panel */}
        <aside className="xl:col-span-4 bg-white border border-slate-200 rounded-xl p-5 space-y-5">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="text-base font-bold text-navy-900">Control Panel</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Adjust parameters to observe real-time pump performance
            </p>
          </div>

          {/* A. Pump Speed */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="ctrl-rpm" className="text-xs font-semibold text-navy-900">
                Pump Speed (RPM)
              </label>
              <input
                id="ctrl-rpm"
                type="number"
                min={300}
                max={1500}
                step={25}
                value={params.rpm}
                onChange={(e) =>
                  onChangeParams({ rpm: Math.min(1500, Math.max(300, Number(e.target.value) || 300)) })
                }
                className="w-20 px-2 py-1 text-right text-xs font-mono border border-slate-300 rounded-md tabular-nums focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
            <input
              type="range"
              min={300}
              max={1500}
              step={25}
              value={params.rpm}
              onChange={(e) => onChangeParams({ rpm: Number(e.target.value) })}
              className="w-full lab-slider"
              aria-label="Pump Speed slider in RPM"
            />
            <div className="flex justify-between text-[11px] font-mono text-slate-400">
              <span>300</span>
              <span>900</span>
              <span>1500</span>
            </div>
          </div>

          {/* B. Delivery Pressure */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="ctrl-pressure" className="text-xs font-semibold text-navy-900">
                Delivery Pressure (bar)
              </label>
              <input
                id="ctrl-pressure"
                type="number"
                min={0}
                max={8}
                step={0.1}
                value={params.deliveryPressureBar}
                onChange={(e) =>
                  onChangeParams({
                    deliveryPressureBar: Math.min(8, Math.max(0, Number(e.target.value) || 0)),
                  })
                }
                className="w-20 px-2 py-1 text-right text-xs font-mono border border-slate-300 rounded-md tabular-nums focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
            <input
              type="range"
              min={0}
              max={8}
              step={0.1}
              value={params.deliveryPressureBar}
              onChange={(e) => onChangeParams({ deliveryPressureBar: Number(e.target.value) })}
              className="w-full lab-slider"
              aria-label="Delivery Pressure slider in bar"
            />
            <div className="flex justify-between text-[11px] font-mono text-slate-400">
              <span>0 bar</span>
              <span>4 bar</span>
              <span>8 bar</span>
            </div>
          </div>

          {/* C & D: Displacement & Collection Time */}
          <div className="grid grid-cols-2 gap-3 pt-1">
            <div className="space-y-1">
              <label htmlFor="ctrl-disp" className="text-xs font-semibold text-navy-900 block">
                Displacement (cm³/rev)
              </label>
              <input
                id="ctrl-disp"
                type="number"
                min={5}
                max={30}
                step={0.5}
                value={params.displacementCm3}
                onChange={(e) =>
                  onChangeParams({
                    displacementCm3: Math.min(30, Math.max(5, Number(e.target.value) || 5)),
                  })
                }
                className="w-full px-2.5 py-1.5 text-xs font-mono border border-slate-300 rounded-md tabular-nums focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
              <span className="text-[11px] text-slate-400">Range: 5–30 cm³/rev</span>
            </div>

            <div className="space-y-1">
              <label htmlFor="ctrl-time" className="text-xs font-semibold text-navy-900 block">
                Collection Time (s)
              </label>
              <input
                id="ctrl-time"
                type="number"
                min={5}
                max={60}
                step={1}
                value={params.collectionTimeSec}
                onChange={(e) =>
                  onChangeParams({
                    collectionTimeSec: Math.min(60, Math.max(5, Number(e.target.value) || 5)),
                  })
                }
                className="w-full px-2.5 py-1.5 text-xs font-mono border border-slate-300 rounded-md tabular-nums focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
              <span className="text-[11px] text-slate-400">Range: 5–60 s</span>
            </div>
          </div>

          {/* E. Leakage Coefficient */}
          <div className="space-y-1.5 pt-2 border-t border-slate-100">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="ctrl-leak" className="text-xs font-semibold text-navy-900">
                Leakage Coeff. (L/min·bar)
              </label>
              <span className="text-xs font-mono text-teal-700 font-semibold tabular-nums">
                {params.leakageCoeffLpmPerBar.toFixed(2)}
              </span>
            </div>
            <input
              id="ctrl-leak"
              type="range"
              min={0.05}
              max={2.0}
              step={0.05}
              value={params.leakageCoeffLpmPerBar}
              onChange={(e) => onChangeParams({ leakageCoeffLpmPerBar: Number(e.target.value) })}
              className="w-full lab-slider"
            />
            <p className="text-[11px] text-slate-500 leading-snug">
              Simplified model parameter representing clearance slip (Qleak = Cleak × ΔP), not a
              universal constant.
            </p>
          </div>

          {/* F. Torque Mode & Input */}
          <div className="space-y-2.5 pt-2 border-t border-slate-100">
            <div className="text-xs font-semibold text-navy-900">Shaft Torque Source</div>
            <div className="grid grid-cols-2 p-0.5 bg-slate-100 rounded-lg">
              {(['model', 'measured'] as TorqueMode[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => onChangeParams({ torqueMode: mode })}
                  className={`py-1.5 px-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    params.torqueMode === mode
                      ? 'bg-white text-navy-900 shadow-xs'
                      : 'text-slate-600 hover:text-navy-900'
                  }`}
                >
                  {mode === 'model' ? 'Model-Derived' : 'Measured Input'}
                </button>
              ))}
            </div>

            {params.torqueMode === 'model' ? (
              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-600">Assumed Mech. Eff. (ηm)</span>
                  <span className="font-mono font-semibold text-navy-900 tabular-nums">
                    {(params.mechanicalEfficiency * 100).toFixed(0)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0.55}
                  max={0.96}
                  step={0.01}
                  value={params.mechanicalEfficiency}
                  onChange={(e) => onChangeParams({ mechanicalEfficiency: Number(e.target.value) })}
                  className="w-full lab-slider"
                />
                <p className="text-[11px] text-slate-500">
                  Calculated via T = (ΔP × Vd)/(2π·ηm) + 0.25 N·m friction.
                </p>
              </div>
            ) : (
              <div className="space-y-1">
                <label htmlFor="ctrl-torque" className="text-xs text-slate-600 block">
                  Entered Shaft Torque (N·m)
                </label>
                <input
                  id="ctrl-torque"
                  type="number"
                  min={0.1}
                  max={60}
                  step={0.05}
                  value={params.measuredTorqueNm}
                  onChange={(e) =>
                    onChangeParams({
                      measuredTorqueNm: Math.max(0.05, Number(e.target.value) || 0.05),
                    })
                  }
                  className="w-full px-2.5 py-1.5 text-xs font-mono border border-slate-300 rounded-md tabular-nums focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
            )}
          </div>

          {/* Display retention preference */}
          <label className="flex items-center gap-2 pt-2 border-t border-slate-100 text-xs text-slate-600 cursor-pointer">
            <input
              type="checkbox"
              checked={params.retainReadingsOnStop}
              onChange={(e) => onChangeParams({ retainReadingsOnStop: e.target.checked })}
              className="rounded border-slate-300 text-teal-600 focus:ring-teal-500"
            />
            <span>Retain instrument readings when stopped</span>
          </label>
        </aside>
      </div>

      {/* Live Digital Instrument Panel (12 instruments) */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-base font-bold text-navy-900">Live Digital Instrument Panel</h3>
          <span className="text-xs text-slate-500">
            {isRunning
              ? 'Active telemetry'
              : params.retainReadingsOnStop
                ? 'Stopped — holding last readings'
                : 'Stopped — zeroed'}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3">
          {instruments.map((inst) => (
            <div
              key={inst.label}
              className="bg-navy-950 text-white rounded-lg p-3.5 border border-navy-800 flex flex-col justify-between min-h-[88px]"
            >
              <div className="flex items-center justify-between gap-1">
                <span className="text-[11px] text-slate-300 leading-tight">{inst.label}</span>
                {inst.note && (
                  <span className="text-[10px] font-mono text-teal-300 shrink-0">{inst.note}</span>
                )}
              </div>
              <div className="mt-2 flex items-baseline gap-1">
                <span
                  className={`text-xl font-mono font-bold tabular-nums tracking-tight ${
                    inst.highlight ? 'text-teal-400' : 'text-white'
                  }`}
                >
                  {inst.value}
                </span>
                <span className="text-[11px] font-mono text-slate-400">{inst.unit}</span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
