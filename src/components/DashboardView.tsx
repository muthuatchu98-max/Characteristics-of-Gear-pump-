import React, { useState } from 'react';
import { Play, ArrowRight, FileText, CheckCircle2, Gauge } from 'lucide-react';
import { NavSectionId, SimulationOutput, TrialRecord } from '../types/lab';
import { LEARNING_OBJECTIVES } from '../data/labContent';

interface DashboardViewProps {
  trials: TrialRecord[];
  liveOutput: SimulationOutput;
  isPumpRunning: boolean;
  completionPct: number;
  completedStepsCount: number;
  inspectedCount: number;
  onNavigate: (section: NavSectionId) => void;
  onStartExperiment: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  trials,
  liveOutput,
  isPumpRunning,
  completionPct,
  completedStepsCount,
  inspectedCount,
  onNavigate,
  onStartExperiment,
}) => {
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const latestTrial = trials.length > 0 ? trials[trials.length - 1] : null;

  return (
    <div className="space-y-6">
      {/* Hero Experiment Card */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <p className="text-xs font-medium text-slate-500">
                Civil Engineering Department <span aria-hidden="true">·</span> Hydraulics Engineering Laboratory
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-navy-900 tracking-tight text-balance">
                Characteristics of Gear Pump
              </h2>
              <p className="text-sm sm:text-[15px] leading-relaxed text-slate-600 max-w-2xl">
                Study the operating principle and performance characteristics of an external gear
                pump by investigating the relationship between discharge, pressure, speed, input
                power, and efficiency.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onStartExperiment}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-navy-900 hover:bg-navy-800 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Play className="w-4 h-4 text-teal-400" />
                Start Experiment
              </button>
              <button
                type="button"
                onClick={() => onNavigate(trials.length > 0 ? 'observations' : 'procedure')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Continue Experiment
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('report')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-navy-900 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <FileText className="w-4 h-4 text-slate-600" />
                View Lab Report
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 bg-slate-100 border-t lg:border-t-0 lg:border-l border-slate-200 relative min-h-[220px] flex items-center justify-center overflow-hidden">
            {!heroImgFailed ? (
              <img
                src="/src/assets/images/gear_pump_hero_1797671409538.jpg"
                alt="Isometric cutaway of an external gear pump showing navy housing, meshing steel gears, and teal fluid flow"
                referrerPolicy="no-referrer"
                onError={() => setHeroImgFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="p-8 text-center space-y-2 text-slate-600">
                <Gauge className="w-10 h-10 mx-auto text-teal-700" />
                <p className="text-sm font-semibold text-navy-900">External Gear Pump</p>
                <p className="text-xs">Positive Displacement Rotary Test Rig</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Primary KPI Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Pump Operating Status</div>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="text-xl font-bold text-navy-900">
              {isPumpRunning ? 'Running' : 'Stopped'}
            </span>
            <span className="text-xs font-mono text-slate-500 tabular-nums">
              {Math.round(liveOutput.rpm)} RPM
            </span>
          </div>
          <div className="mt-2 text-xs text-slate-500 font-mono tabular-nums">
            Delivery: {liveOutput.deliveryPressureBar.toFixed(2)} bar
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Current Actual Discharge</div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl font-bold font-mono text-navy-900 tabular-nums">
              {liveOutput.qActLpm.toFixed(2)}
            </span>
            <span className="text-xs font-mono text-slate-500">L/min</span>
          </div>
          <div className="mt-2 text-xs text-teal-700 font-mono tabular-nums">
            ηv: {liveOutput.volumetricEfficiencyPct.toFixed(1)}%
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Recorded Trials</div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl font-bold font-mono text-navy-900 tabular-nums">
              {trials.length}
            </span>
            <span className="text-xs text-slate-500">/ 5 recommended</span>
          </div>
          <div className="mt-2 text-xs text-slate-500">
            {trials.some((t) => t.isSample)
              ? 'Includes sample simulation data'
              : trials.length === 0
                ? 'Ready to record first trial'
                : 'Student recorded measurements'}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Experiment Completion</div>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="text-2xl font-bold font-mono text-navy-900 tabular-nums">
              {completionPct}%
            </span>
            <span className="text-xs text-slate-500 tabular-nums">
              {completedStepsCount}/12 steps
            </span>
          </div>
          <div className="mt-2.5 h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-teal-600 transition-all duration-300"
              style={{ width: `${completionPct}%` }}
            />
          </div>
        </div>
      </section>

      {/* Two-column summary: Latest readings & Learning Objectives */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Latest Experimental Readings */}
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 pb-4 border-b border-slate-100">
              <h3 className="text-base font-bold text-navy-900">Latest Experimental Readings</h3>
              <button
                type="button"
                onClick={() => onNavigate('observations')}
                className="text-xs font-semibold text-teal-700 hover:text-teal-800 whitespace-nowrap cursor-pointer"
              >
                Open Table
              </button>
            </div>

            {latestTrial ? (
              <div className="pt-4 space-y-4">
                <p className="text-xs text-slate-500">
                  Trial #{latestTrial.trialNumber}
                  <span aria-hidden="true"> · </span>
                  {latestTrial.isSample ? 'SAMPLE SIMULATION DATA' : 'Student Recorded'}
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  <div>
                    <div className="text-xs text-slate-500">Speed</div>
                    <div className="text-lg font-mono font-semibold text-navy-900 tabular-nums">
                      {latestTrial.rpm.toFixed(0)} <span className="text-xs text-slate-500">RPM</span>
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-500">Delivery Pressure</div>
                    <div className="text-lg font-mono font-semibold text-navy-900 tabular-nums">
                      {latestTrial.deliveryPressureBar.toFixed(2)}{' '}
                      <span className="text-xs text-slate-500">bar</span>
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-500">Actual Discharge</div>
                    <div className="text-lg font-mono font-semibold text-teal-700 tabular-nums">
                      {latestTrial.actualDischargeLpm.toFixed(2)}{' '}
                      <span className="text-xs text-slate-500">L/min</span>
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-500">Volumetric Eff.</div>
                    <div className="text-lg font-mono font-semibold text-navy-900 tabular-nums">
                      {latestTrial.volumetricEfficiencyPct.toFixed(1)}
                      <span className="text-xs text-slate-500">%</span>
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-500">Hydraulic Power</div>
                    <div className="text-lg font-mono font-semibold text-navy-900 tabular-nums">
                      {latestTrial.hydraulicPowerW.toFixed(1)}{' '}
                      <span className="text-xs text-slate-500">W</span>
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-500">Overall Eff.</div>
                    <div className="text-lg font-mono font-semibold text-navy-900 tabular-nums">
                      {latestTrial.overallEfficiencyPct.toFixed(1)}
                      <span className="text-xs text-slate-500">%</span>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="py-8 space-y-3">
                <p className="text-sm text-slate-600">
                  No experimental trials have been recorded yet. Start the simulation, adjust speed
                  and pressure, and click Record Reading to log your first observation.
                </p>
                <div className="text-xs text-slate-500">
                  Apparatus components inspected: <span className="font-mono font-semibold text-navy-900 tabular-nums">{inspectedCount}/16</span>
                </div>
              </div>
            )}
          </div>

          <div className="pt-4 mt-4 border-t border-slate-100 flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium">
            <button
              type="button"
              onClick={() => onNavigate('graphs')}
              className="text-navy-900 hover:text-teal-700 cursor-pointer"
            >
              Performance Graphs →
            </button>
            <button
              type="button"
              onClick={() => onNavigate('calculations')}
              className="text-navy-900 hover:text-teal-700 cursor-pointer"
            >
              Step-by-Step Calculations →
            </button>
            <button
              type="button"
              onClick={() => onNavigate('viva')}
              className="text-navy-900 hover:text-teal-700 cursor-pointer"
            >
              Viva Voce Practice →
            </button>
          </div>
        </div>

        {/* Learning Objectives */}
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex items-center justify-between gap-2 pb-4 border-b border-slate-100">
            <h3 className="text-base font-bold text-navy-900">Key Learning Objectives</h3>
            <button
              type="button"
              onClick={() => onNavigate('objectives')}
              className="text-xs font-semibold text-teal-700 hover:text-teal-800 whitespace-nowrap cursor-pointer"
            >
              View All 10
            </button>
          </div>
          <ul className="pt-4 space-y-2.5 text-sm text-slate-700">
            {LEARNING_OBJECTIVES.slice(0, 6).map((obj, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                <span>{obj}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
};
