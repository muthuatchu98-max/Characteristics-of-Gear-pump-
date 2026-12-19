import React, { useMemo } from 'react';
import { FileCheck, FileText } from 'lucide-react';
import { NavSectionId, TrialRecord } from '../types/lab';
import { computeLabAverages, generateSuggestedConclusion } from '../utils/hydraulics';

interface ResultsConclusionViewProps {
  trials: TrialRecord[];
  conclusion: string;
  onChangeConclusion: (val: string) => void;
  onNavigate: (section: NavSectionId) => void;
}

export const ResultsConclusionView: React.FC<ResultsConclusionViewProps> = ({
  trials,
  conclusion,
  onChangeConclusion,
  onNavigate,
}) => {
  const avg = useMemo(() => computeLabAverages(trials), [trials]);
  const suggested = useMemo(() => generateSuggestedConclusion(trials), [trials]);

  const metrics = avg
    ? [
        { label: 'Average Theoretical Discharge', value: avg.avgQThLpm.toFixed(2), unit: 'L/min' },
        { label: 'Average Actual Discharge', value: avg.avgQActLpm.toFixed(2), unit: 'L/min', accent: true },
        { label: 'Average Pump Slip', value: avg.avgSlipLpm.toFixed(2), unit: 'L/min' },
        { label: 'Average Volumetric Efficiency', value: avg.avgVolEffPct.toFixed(2), unit: '%', accent: true },
        { label: 'Average Hydraulic Power', value: avg.avgHydraulicPowerW.toFixed(1), unit: 'W' },
        { label: 'Average Shaft Input Power', value: avg.avgShaftPowerW.toFixed(1), unit: 'W' },
        { label: 'Average Overall Efficiency', value: avg.avgOverallEffPct.toFixed(2), unit: '%', accent: true },
        { label: 'Number of Recorded Trials', value: String(avg.count), unit: 'trials' },
      ]
    : [];

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-lg font-bold text-navy-900">Results Summary</h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Automatically computed from your recorded observation table
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('report')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-navy-900 hover:bg-navy-800 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
          >
            <FileText className="w-3.5 h-3.5 text-teal-400" />
            Include in Lab Report
          </button>
        </div>

        {avg ? (
          <>
            {trials.some((t) => t.isSample) && (
              <div className="bg-amber-50 border border-amber-200 rounded-lg px-4 py-2 text-xs text-amber-950">
                Note: Averages below include rows labeled as <strong>SAMPLE SIMULATION DATA</strong>.
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {metrics.map((m) => (
                <div key={m.label} className="bg-slate-50 border border-slate-200 rounded-lg p-4">
                  <div className="text-xs text-slate-600">{m.label}</div>
                  <div className="mt-1.5 flex items-baseline gap-1.5">
                    <span
                      className={`text-2xl font-mono font-bold tabular-nums ${
                        m.accent ? 'text-teal-700' : 'text-navy-900'
                      }`}
                    >
                      {m.value}
                    </span>
                    <span className="text-xs font-mono text-slate-500">{m.unit}</span>
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="py-8 text-center text-sm text-slate-600">
            No experimental readings recorded yet. Complete trials in the{' '}
            <button
              type="button"
              onClick={() => onNavigate('simulation')}
              className="font-semibold text-teal-700 underline cursor-pointer"
            >
              Interactive Simulation
            </button>{' '}
            to generate your results summary.
          </div>
        )}
      </div>

      {/* Suggested + Editable Conclusion */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-navy-900">Student Conclusion</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Edit freely to reflect your observations and engineering interpretation
            </p>
          </div>
          <button
            type="button"
            onClick={() => onChangeConclusion(suggested)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-teal-600 text-teal-700 hover:bg-teal-50 text-xs font-semibold cursor-pointer whitespace-nowrap"
          >
            <FileCheck className="w-3.5 h-3.5" />
            Use Data-Based Draft
          </button>
        </div>

        <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 text-xs leading-relaxed text-slate-700">
          <div className="font-semibold text-navy-900 mb-1">
            Suggested Conclusion (Derived from Recorded Data)
          </div>
          <p>{suggested}</p>
        </div>

        <textarea
          rows={6}
          value={conclusion}
          onChange={(e) => onChangeConclusion(e.target.value)}
          placeholder="Write your final conclusion here based on the observed discharge, slip, volumetric efficiency, and overall efficiency..."
          className="w-full p-3.5 text-sm leading-relaxed border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
        />
      </div>
    </div>
  );
};
