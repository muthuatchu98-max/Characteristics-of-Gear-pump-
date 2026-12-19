import React, { useState } from 'react';
import { Save, Trash2, Play, RotateCcw } from 'lucide-react';
import { SavedSession, TrialRecord } from '../types/lab';

interface HistoryViewProps {
  trials: TrialRecord[];
  sessions: SavedSession[];
  lastUpdated: string;
  onSaveSession: (label: string) => void;
  onLoadSession: (session: SavedSession) => void;
  onDeleteSession: (id: string) => void;
  onClearAllData: () => void;
  onContinueExperiment: () => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  trials,
  sessions,
  lastUpdated,
  onSaveSession,
  onLoadSession,
  onDeleteSession,
  onClearAllData,
  onContinueExperiment,
}) => {
  const [label, setLabel] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSession(label.trim() || `Lab Run — ${new Date().toLocaleDateString()}`);
    setLabel('');
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-navy-900">Experiment History &amp; Storage</h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Saved locally in browser storage (<span className="font-mono">localStorage</span>). Last
              updated: {new Date(lastUpdated).toLocaleString()}
            </p>
          </div>
          <button
            type="button"
            onClick={onContinueExperiment}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
          >
            <Play className="w-3.5 h-3.5" />
            Continue Current Experiment
          </button>
        </div>

        {/* Save current session snapshot */}
        <form onSubmit={handleSave} className="flex flex-wrap items-center gap-3 pt-3 border-t border-slate-100">
          <input
            type="text"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="Snapshot label (e.g., Constant 2 bar Speed Sweep)"
            className="flex-1 min-w-[220px] px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
          <button
            type="submit"
            disabled={trials.length === 0}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-navy-900 hover:bg-navy-800 disabled:opacity-40 text-white text-xs font-semibold cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
          >
            <Save className="w-3.5 h-3.5" />
            Save Snapshot ({trials.length} trials)
          </button>
        </form>
      </div>

      {/* Saved snapshots */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-2">
          <h3 className="text-base font-bold text-navy-900">Saved Experiment Snapshots</h3>
          <span className="text-xs font-mono text-slate-500">{sessions.length} saved</span>
        </div>

        {sessions.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            No saved snapshots yet. Record trials and save a named snapshot above to revisit earlier
            runs anytime.
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {sessions.map((s) => (
              <div
                key={s.id}
                className="px-6 py-4 flex flex-wrap items-center justify-between gap-4 hover:bg-slate-50"
              >
                <div className="space-y-1 min-w-0">
                  <div className="text-sm font-bold text-navy-900">{s.label}</div>
                  <div className="text-xs text-slate-500 font-mono tabular-nums">
                    {new Date(s.savedAt).toLocaleString()}
                    <span aria-hidden="true"> · </span>
                    {s.trialCount} trials
                    <span aria-hidden="true"> · </span>
                    Avg ηv: {s.avgVolEffPct.toFixed(1)}%
                    <span aria-hidden="true"> · </span>
                    Avg ηoverall: {s.avgOverallEffPct.toFixed(1)}%
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onLoadSession(s)}
                    className="px-3 py-1.5 rounded-lg border border-teal-600 text-teal-700 hover:bg-teal-50 text-xs font-semibold cursor-pointer"
                  >
                    Restore Run
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteSession(s.id)}
                    className="p-1.5 rounded-lg text-slate-500 hover:text-red-700 hover:bg-red-50 cursor-pointer"
                    aria-label={`Delete snapshot ${s.label}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Clear data control */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-bold text-navy-900">Clear All Laboratory Data</h3>
          <p className="text-xs text-slate-600 mt-0.5">
            Deletes all recorded trials, saved snapshots, checklist progress, student details, and
            conclusion for this module.
          </p>
        </div>

        {!confirmClear ? (
          <button
            type="button"
            onClick={() => setConfirmClear(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-red-300 text-red-700 hover:bg-red-50 text-xs font-semibold cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Clear Experiment Data
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setConfirmClear(false)}
              className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-medium text-slate-700 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                onClearAllData();
                setConfirmClear(false);
              }}
              className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold cursor-pointer"
            >
              Confirm Clear All
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
