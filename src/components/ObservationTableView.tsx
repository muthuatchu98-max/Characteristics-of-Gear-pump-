import React, { useMemo, useState } from 'react';
import {
  Download,
  Plus,
  Trash2,
  Pencil,
  Check,
  X,
  RotateCcw,
  FlaskConical,
  AlertTriangle,
} from 'lucide-react';
import { TorqueMode, TrialInput, TrialRecord } from '../types/lab';
import {
  computeLabAverages,
  exportTrialsToCsv,
  validateTrialInput,
} from '../utils/hydraulics';

interface ObservationTableViewProps {
  trials: TrialRecord[];
  defaultInput: TrialInput;
  onAddTrial: (input: TrialInput) => void;
  onUpdateTrial: (id: string, input: TrialInput) => void;
  onDeleteTrial: (id: string) => void;
  onLoadSampleData: () => void;
  onResetTrials: () => void;
  onSelectForCalculation: (id: string) => void;
}

export const ObservationTableView: React.FC<ObservationTableViewProps> = ({
  trials,
  defaultInput,
  onAddTrial,
  onUpdateTrial,
  onDeleteTrial,
  onLoadSampleData,
  onResetTrials,
  onSelectForCalculation,
}) => {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formState, setFormState] = useState<TrialInput>(defaultInput);
  const [errors, setErrors] = useState<string[]>([]);

  const averages = useMemo(() => computeLabAverages(trials), [trials]);

  const openAddForm = () => {
    setEditingId(null);
    setFormState({ ...defaultInput, isSample: false });
    setErrors([]);
    setShowForm(true);
  };

  const openEditForm = (t: TrialRecord) => {
    setEditingId(t.id);
    setFormState({
      rpm: t.rpm,
      suctionPressureBar: t.suctionPressureBar,
      deliveryPressureBar: t.deliveryPressureBar,
      displacementCm3: t.displacementCm3,
      collectedVolumeL: Number(t.collectedVolumeL.toFixed(3)),
      collectionTimeSec: t.collectionTimeSec,
      torqueNm: Number(t.torqueNm.toFixed(3)),
      torqueMode: t.torqueMode,
      leakageCoeffLpmPerBar: t.leakageCoeffLpmPerBar,
      isSample: t.isSample,
      notes: t.notes,
    });
    setErrors([]);
    setShowForm(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validateTrialInput(formState);
    if (errs.length > 0) {
      setErrors(errs);
      return;
    }
    if (editingId) {
      onUpdateTrial(editingId, formState);
    } else {
      onAddTrial({ ...formState, isSample: false });
    }
    setShowForm(false);
    setEditingId(null);
    setErrors([]);
  };

  const hasSampleRows = trials.some((t) => t.isSample);

  return (
    <div className="space-y-5">
      {/* Header actions */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-navy-900">Observation Table</h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Recorded trials: <span className="font-mono font-semibold text-navy-900 tabular-nums">{trials.length}</span>
            <span aria-hidden="true"> · </span>
            Measured inputs are marked <span className="font-semibold text-navy-900">(M)</span> and calculated values{' '}
            <span className="font-semibold text-teal-700">(C)</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={openAddForm}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-navy-900 hover:bg-navy-800 text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Trial
          </button>
          <button
            type="button"
            onClick={onLoadSampleData}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-medium whitespace-nowrap cursor-pointer"
          >
            <FlaskConical className="w-3.5 h-3.5 text-teal-700" />
            Load Sample Data
          </button>
          <button
            type="button"
            onClick={() => exportTrialsToCsv(trials)}
            disabled={trials.length === 0}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-teal-600 text-teal-700 hover:bg-teal-50 disabled:opacity-40 text-xs font-semibold whitespace-nowrap cursor-pointer disabled:cursor-not-allowed"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={onResetTrials}
            disabled={trials.length === 0}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 text-slate-700 hover:bg-red-50 hover:text-red-700 hover:border-red-200 disabled:opacity-40 text-xs font-medium whitespace-nowrap cursor-pointer disabled:cursor-not-allowed"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>
      </div>

      {/* Explicit notice if sample data is present */}
      {hasSampleRows && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg px-4 py-2.5 flex items-start gap-2 text-xs text-amber-950">
          <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
          <span>
            Rows labeled <strong>SAMPLE</strong> contain illustrative <strong>SAMPLE SIMULATION DATA</strong>{' '}
            for previewing graphs and calculations—not student-recorded measurements. Record your own trials from the Simulation tab or click Reset.
          </span>
        </div>
      )}

      {/* Add / Edit Form */}
      {showForm && (
        <form
          onSubmit={handleSave}
          className="bg-white border border-teal-300 rounded-xl p-5 space-y-4"
        >
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-navy-900">
              {editingId ? 'Edit Trial Reading' : 'Add New Observation Trial'}
            </h3>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="p-1 text-slate-400 hover:text-navy-900 cursor-pointer"
              aria-label="Close form"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {errors.length > 0 && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-xs text-red-800 space-y-1">
              {errors.map((err, i) => (
                <div key={i}>• {err}</div>
              ))}
            </div>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 text-xs">
            <label className="space-y-1">
              <span className="font-semibold text-navy-900">Speed (RPM)</span>
              <input
                type="number"
                step="1"
                value={formState.rpm}
                onChange={(e) => setFormState({ ...formState, rpm: Number(e.target.value) })}
                className="w-full px-2.5 py-1.5 font-mono border border-slate-300 rounded-md"
              />
            </label>
            <label className="space-y-1">
              <span className="font-semibold text-navy-900">Delivery Pressure (bar)</span>
              <input
                type="number"
                step="0.01"
                value={formState.deliveryPressureBar}
                onChange={(e) =>
                  setFormState({ ...formState, deliveryPressureBar: Number(e.target.value) })
                }
                className="w-full px-2.5 py-1.5 font-mono border border-slate-300 rounded-md"
              />
            </label>
            <label className="space-y-1">
              <span className="font-semibold text-navy-900">Suction Pressure (bar)</span>
              <input
                type="number"
                step="0.001"
                value={formState.suctionPressureBar}
                onChange={(e) =>
                  setFormState({ ...formState, suctionPressureBar: Number(e.target.value) })
                }
                className="w-full px-2.5 py-1.5 font-mono border border-slate-300 rounded-md"
              />
            </label>
            <label className="space-y-1">
              <span className="font-semibold text-navy-900">Displacement (cm³/rev)</span>
              <input
                type="number"
                step="0.1"
                value={formState.displacementCm3}
                onChange={(e) =>
                  setFormState({ ...formState, displacementCm3: Number(e.target.value) })
                }
                className="w-full px-2.5 py-1.5 font-mono border border-slate-300 rounded-md"
              />
            </label>
            <label className="space-y-1">
              <span className="font-semibold text-navy-900">Collected Volume (L)</span>
              <input
                type="number"
                step="0.001"
                value={formState.collectedVolumeL}
                onChange={(e) =>
                  setFormState({ ...formState, collectedVolumeL: Number(e.target.value) })
                }
                className="w-full px-2.5 py-1.5 font-mono border border-slate-300 rounded-md"
              />
            </label>
            <label className="space-y-1">
              <span className="font-semibold text-navy-900">Collection Time (s)</span>
              <input
                type="number"
                step="0.1"
                value={formState.collectionTimeSec}
                onChange={(e) =>
                  setFormState({ ...formState, collectionTimeSec: Number(e.target.value) })
                }
                className="w-full px-2.5 py-1.5 font-mono border border-slate-300 rounded-md"
              />
            </label>
            <label className="space-y-1">
              <span className="font-semibold text-navy-900">Shaft Torque (N·m)</span>
              <input
                type="number"
                step="0.001"
                value={formState.torqueNm}
                onChange={(e) => setFormState({ ...formState, torqueNm: Number(e.target.value) })}
                className="w-full px-2.5 py-1.5 font-mono border border-slate-300 rounded-md"
              />
            </label>
            <label className="space-y-1">
              <span className="font-semibold text-navy-900">Torque Source</span>
              <select
                value={formState.torqueMode}
                onChange={(e) =>
                  setFormState({ ...formState, torqueMode: e.target.value as TorqueMode })
                }
                className="w-full px-2.5 py-1.5 border border-slate-300 rounded-md bg-white"
              >
                <option value="measured">Measured Input</option>
                <option value="model">Model-Derived</option>
              </select>
            </label>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-3.5 py-1.5 rounded-lg border border-slate-300 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold cursor-pointer"
            >
              <Check className="w-3.5 h-3.5" />
              {editingId ? 'Save Changes' : 'Save Trial'}
            </button>
          </div>
        </form>
      )}

      {/* 14-Column Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {trials.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <p className="text-sm font-semibold text-navy-900">No observations recorded yet</p>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Use the Interactive Simulation to record readings at varied speeds and pressures, add a
              trial manually, or load clearly labeled sample simulation data to explore graphs.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="bg-navy-900 text-white">
                  <th className="py-2.5 px-2.5 font-semibold whitespace-nowrap">Trial</th>
                  <th className="py-2.5 px-2.5 font-semibold whitespace-nowrap text-right">Speed (RPM) (M)</th>
                  <th className="py-2.5 px-2.5 font-semibold whitespace-nowrap text-right">Pressure (bar) (M)</th>
                  <th className="py-2.5 px-2.5 font-semibold whitespace-nowrap text-right">Disp. (cm³/rev) (M)</th>
                  <th className="py-2.5 px-2.5 font-semibold whitespace-nowrap text-right">Vol. (L) (M)</th>
                  <th className="py-2.5 px-2.5 font-semibold whitespace-nowrap text-right">Time (s) (M)</th>
                  <th className="py-2.5 px-2.5 font-semibold whitespace-nowrap text-right text-teal-300">Qact (L/min) (C)</th>
                  <th className="py-2.5 px-2.5 font-semibold whitespace-nowrap text-right text-teal-300">Qth (L/min) (C)</th>
                  <th className="py-2.5 px-2.5 font-semibold whitespace-nowrap text-right text-teal-300">Slip (L/min) (C)</th>
                  <th className="py-2.5 px-2.5 font-semibold whitespace-nowrap text-right text-teal-300">ηv (%) (C)</th>
                  <th className="py-2.5 px-2.5 font-semibold whitespace-nowrap text-right">Torque (N·m) (M)</th>
                  <th className="py-2.5 px-2.5 font-semibold whitespace-nowrap text-right text-teal-300">Ph (W) (C)</th>
                  <th className="py-2.5 px-2.5 font-semibold whitespace-nowrap text-right text-teal-300">Pshaft (W) (C)</th>
                  <th className="py-2.5 px-2.5 font-semibold whitespace-nowrap text-right text-teal-300">ηoverall (%) (C)</th>
                  <th className="py-2.5 px-2.5 font-semibold whitespace-nowrap text-center no-print">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 font-mono tabular-nums">
                {trials.map((t) => (
                  <tr
                    key={t.id}
                    className={`hover:bg-slate-50 transition-colors ${
                      t.efficiencyWarning ? 'bg-amber-50/40' : ''
                    }`}
                  >
                    <td className="py-2.5 px-2.5 font-sans whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onSelectForCalculation(t.id)}
                        className="font-semibold text-navy-900 hover:text-teal-700 hover:underline cursor-pointer"
                        title="Open step-by-step calculation"
                      >
                        #{t.trialNumber}
                      </button>
                      {t.isSample && (
                        <span className="ml-1.5 text-[10px] font-semibold text-amber-800">
                          SAMPLE
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-2.5 text-right">{t.rpm.toFixed(0)}</td>
                    <td className="py-2.5 px-2.5 text-right">{t.deliveryPressureBar.toFixed(2)}</td>
                    <td className="py-2.5 px-2.5 text-right">{t.displacementCm3.toFixed(1)}</td>
                    <td className="py-2.5 px-2.5 text-right">{t.collectedVolumeL.toFixed(3)}</td>
                    <td className="py-2.5 px-2.5 text-right">{t.collectionTimeSec.toFixed(1)}</td>
                    <td className="py-2.5 px-2.5 text-right font-semibold text-teal-800">
                      {t.actualDischargeLpm.toFixed(2)}
                    </td>
                    <td className="py-2.5 px-2.5 text-right">{t.theoreticalDischargeLpm.toFixed(2)}</td>
                    <td className="py-2.5 px-2.5 text-right">{t.slipLpm.toFixed(2)}</td>
                    <td className="py-2.5 px-2.5 text-right font-semibold">
                      {t.volumetricEfficiencyPct.toFixed(1)}
                    </td>
                    <td className="py-2.5 px-2.5 text-right" title={t.torqueMode === 'model' ? 'Model-Derived' : 'Measured Input'}>
                      {t.torqueNm.toFixed(3)}
                    </td>
                    <td className="py-2.5 px-2.5 text-right">{t.hydraulicPowerW.toFixed(1)}</td>
                    <td className="py-2.5 px-2.5 text-right">{t.shaftPowerW.toFixed(1)}</td>
                    <td className="py-2.5 px-2.5 text-right font-semibold">
                      {t.overallEfficiencyPct.toFixed(1)}
                    </td>
                    <td className="py-2.5 px-2.5 text-center whitespace-nowrap no-print">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEditForm(t)}
                          className="p-1 text-slate-500 hover:text-navy-900 rounded cursor-pointer"
                          aria-label={`Edit trial ${t.trialNumber}`}
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteTrial(t.id)}
                          className="p-1 text-slate-500 hover:text-red-700 rounded cursor-pointer"
                          aria-label={`Delete trial ${t.trialNumber}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {/* Averages summary row */}
                {averages && (
                  <tr className="bg-slate-100 font-semibold text-navy-900 border-t-2 border-slate-300">
                    <td className="py-2.5 px-2.5 font-sans">Avg</td>
                    <td className="py-2.5 px-2.5 text-right">{averages.avgRpm.toFixed(0)}</td>
                    <td className="py-2.5 px-2.5 text-right">{averages.avgPressureBar.toFixed(2)}</td>
                    <td className="py-2.5 px-2.5 text-right">—</td>
                    <td className="py-2.5 px-2.5 text-right">—</td>
                    <td className="py-2.5 px-2.5 text-right">—</td>
                    <td className="py-2.5 px-2.5 text-right text-teal-800">{averages.avgQActLpm.toFixed(2)}</td>
                    <td className="py-2.5 px-2.5 text-right">{averages.avgQThLpm.toFixed(2)}</td>
                    <td className="py-2.5 px-2.5 text-right">{averages.avgSlipLpm.toFixed(2)}</td>
                    <td className="py-2.5 px-2.5 text-right">{averages.avgVolEffPct.toFixed(1)}</td>
                    <td className="py-2.5 px-2.5 text-right">—</td>
                    <td className="py-2.5 px-2.5 text-right">{averages.avgHydraulicPowerW.toFixed(1)}</td>
                    <td className="py-2.5 px-2.5 text-right">{averages.avgShaftPowerW.toFixed(1)}</td>
                    <td className="py-2.5 px-2.5 text-right">{averages.avgOverallEffPct.toFixed(1)}</td>
                    <td className="no-print" />
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
