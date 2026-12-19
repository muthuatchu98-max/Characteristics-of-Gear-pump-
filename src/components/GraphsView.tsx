import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { FlaskConical, AlertCircle } from 'lucide-react';
import { TrialRecord } from '../types/lab';

interface GraphsViewProps {
  trials: TrialRecord[];
  onLoadSampleData: () => void;
  compactForPrint?: boolean;
}

export const GraphsView: React.FC<GraphsViewProps> = ({
  trials,
  onLoadSampleData,
  compactForPrint = false,
}) => {
  const [pressureFilter, setPressureFilter] = useState<string>('all');
  const [speedFilter, setSpeedFilter] = useState<string>('all');

  const uniquePressures = useMemo(() => {
    const vals = Array.from(new Set(trials.map((t) => Number(t.deliveryPressureBar.toFixed(1)))));
    return vals.sort((a, b) => a - b);
  }, [trials]);

  const uniqueSpeeds = useMemo(() => {
    const vals = Array.from(new Set(trials.map((t) => Math.round(t.rpm))));
    return vals.sort((a, b) => a - b);
  }, [trials]);

  // Comparable-condition data subsets
  const speedSeriesData = useMemo(() => {
    const filtered =
      pressureFilter === 'all'
        ? trials
        : trials.filter((t) => Math.abs(t.deliveryPressureBar - Number(pressureFilter)) < 0.25);
    return [...filtered]
      .sort((a, b) => a.rpm - b.rpm)
      .map((t) => ({
        trial: `#${t.trialNumber}`,
        rpm: Number(t.rpm.toFixed(0)),
        pressure: Number(t.deliveryPressureBar.toFixed(2)),
        qAct: Number(t.actualDischargeLpm.toFixed(3)),
        qTh: Number(t.theoreticalDischargeLpm.toFixed(3)),
        volEff: Number(t.volumetricEfficiencyPct.toFixed(2)),
      }));
  }, [trials, pressureFilter]);

  const pressureSeriesData = useMemo(() => {
    const filtered =
      speedFilter === 'all'
        ? trials
        : trials.filter((t) => Math.abs(t.rpm - Number(speedFilter)) < 25);
    return [...filtered]
      .sort((a, b) => a.deliveryPressureBar - b.deliveryPressureBar)
      .map((t) => ({
        trial: `#${t.trialNumber}`,
        rpm: Number(t.rpm.toFixed(0)),
        pressure: Number(t.deliveryPressureBar.toFixed(2)),
        qAct: Number(t.actualDischargeLpm.toFixed(3)),
        volEff: Number(t.volumetricEfficiencyPct.toFixed(2)),
      }));
  }, [trials, speedFilter]);

  const dischargeEffData = useMemo(() => {
    return [...trials]
      .sort((a, b) => a.actualDischargeLpm - b.actualDischargeLpm)
      .map((t) => ({
        trial: `#${t.trialNumber}`,
        rpm: Number(t.rpm.toFixed(0)),
        pressure: Number(t.deliveryPressureBar.toFixed(2)),
        qAct: Number(t.actualDischargeLpm.toFixed(3)),
        overallEff: Number(t.overallEfficiencyPct.toFixed(2)),
      }));
  }, [trials]);

  // Only connect line segments when trials share a single comparable operating condition (or user selected a filter)
  const speedSeriesComparable =
    pressureFilter !== 'all' || uniquePressures.length <= 1;
  const pressureSeriesComparable =
    speedFilter !== 'all' || uniqueSpeeds.length <= 1;

  if (trials.length < 2) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-4">
        <AlertCircle className="w-8 h-8 text-slate-400 mx-auto" />
        <div className="space-y-1">
          <h2 className="text-lg font-bold text-navy-900">Insufficient Observation Data</h2>
          <p className="text-sm text-slate-600 max-w-lg mx-auto">
            At least 2 recorded trials (5 or more recommended across varying speeds and delivery
            pressures) are required to plot meaningful gear pump performance graphs.
          </p>
        </div>
        {!compactForPrint && (
          <button
            type="button"
            onClick={onLoadSampleData}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-teal-600 text-teal-700 hover:bg-teal-50 text-xs font-semibold cursor-pointer"
          >
            <FlaskConical className="w-4 h-4" />
            Load Sample Simulation Data (5 Trials)
          </button>
        )}
      </div>
    );
  }

  const chartHeight = compactForPrint ? 210 : 270;

  return (
    <div className="space-y-5">
      {!compactForPrint && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-navy-900">Performance Graphs</h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Plotted strictly from recorded observation trials ({trials.length} points). Filter by
              constant pressure or speed to avoid connecting unrelated operating conditions.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <label className="flex items-center gap-1.5">
              <span className="text-slate-600 font-medium whitespace-nowrap">Speed Charts (P):</span>
              <select
                value={pressureFilter}
                onChange={(e) => setPressureFilter(e.target.value)}
                className="px-2.5 py-1.5 border border-slate-300 rounded-md bg-white text-navy-900 font-mono"
              >
                <option value="all">All Pressures (Scatter)</option>
                {uniquePressures.map((p) => (
                  <option key={p} value={String(p)}>
                    {p.toFixed(1)} bar
                  </option>
                ))}
              </select>
            </label>
            <label className="flex items-center gap-1.5">
              <span className="text-slate-600 font-medium whitespace-nowrap">Pressure Charts (N):</span>
              <select
                value={speedFilter}
                onChange={(e) => setSpeedFilter(e.target.value)}
                className="px-2.5 py-1.5 border border-slate-300 rounded-md bg-white text-navy-900 font-mono"
              >
                <option value="all">All Speeds (Scatter)</option>
                {uniqueSpeeds.map((s) => (
                  <option key={s} value={String(s)}>
                    {s} RPM
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
      )}

      {trials.some((t) => t.isSample) && !compactForPrint && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg px-4 py-2 text-xs text-amber-950">
          Dataset includes entries marked <strong>SAMPLE SIMULATION DATA</strong>.
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Graph 1: Speed vs Actual Discharge */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 print-avoid-break print-flat">
          <div className="mb-3">
            <h3 className="text-sm font-bold text-navy-900">1. Speed vs Actual Discharge</h3>
            <p className="text-xs text-slate-500">
              {speedSeriesComparable
                ? `Connected at constant pressure${pressureFilter !== 'all' ? ` (${pressureFilter} bar)` : ''}`
                : 'Showing discrete markers across mixed pressures — select a pressure to connect curve'}
            </p>
          </div>
          <div style={{ width: '100%', height: chartHeight }}>
            <ResponsiveContainer>
              {speedSeriesComparable ? (
                <LineChart data={speedSeriesData} margin={{ top: 8, right: 16, left: 4, bottom: 16 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis
                    dataKey="rpm"
                    type="number"
                    domain={['auto', 'auto']}
                    label={{ value: 'Speed (RPM)', position: 'insideBottom', offset: -10, fontSize: 11, fill: '#334155' }}
                    tick={{ fontSize: 11, fill: '#475569' }}
                  />
                  <YAxis
                    label={{ value: 'Q (L/min)', angle: -90, position: 'insideLeft', offset: 10, fontSize: 11, fill: '#334155' }}
                    tick={{ fontSize: 11, fill: '#475569' }}
                  />
                  <Tooltip
                    contentStyle={{ fontSize: 12, borderRadius: 8, borderColor: '#CBD5E1' }}
                    formatter={(value: unknown, name: unknown) => [`${Number(value).toFixed(2)} L/min`, String(name)]}
                  />
                  <Legend wrapperStyle={{ fontSize: 11, paddingTop: 6 }} />
                  <Line type="monotone" dataKey="qTh" name="Theoretical Qth" stroke="#94A3B8" strokeDasharray="5 4" strokeWidth={1.8} dot={{ r: 3 }} />
                  <Line type="monotone" dataKey="qAct" name="Actual Qact" stroke="#0D9488" strokeWidth={2.5} dot={{ r: 4, fill: '#0B1F3A' }} />
                </LineChart>
              ) : (
                <ScatterChart margin={{ top: 8, right: 16, left: 4, bottom: 16 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis
                    dataKey="rpm"
                    type="number"
                    name="Speed"
                    unit=" RPM"
                    label={{ value: 'Speed (RPM)', position: 'insideBottom', offset: -10, fontSize: 11, fill: '#334155' }}
                    tick={{ fontSize: 11, fill: '#475569' }}
                  />
                  <YAxis
                    dataKey="qAct"
                    type="number"
                    name="Actual Discharge"
                    unit=" L/min"
                    label={{ value: 'Qact (L/min)', angle: -90, position: 'insideLeft', offset: 10, fontSize: 11, fill: '#334155' }}
                    tick={{ fontSize: 11, fill: '#475569' }}
                  />
                  <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, borderColor: '#CBD5E1' }} />
                  <Scatter name="Recorded Trials (Qact)" data={speedSeriesData} fill="#0D9488" />
                </ScatterChart>
              )}
            </ResponsiveContainer>
          </div>
        </div>

        {/* Graph 2: Pressure vs Actual Discharge */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 print-avoid-break print-flat">
          <div className="mb-3">
            <h3 className="text-sm font-bold text-navy-900">2. Pressure vs Actual Discharge</h3>
            <p className="text-xs text-slate-500">
              {pressureSeriesComparable
                ? `Connected at constant speed${speedFilter !== 'all' ? ` (${speedFilter} RPM)` : ''}`
                : 'Showing discrete markers across mixed speeds — select a speed to connect curve'}
            </p>
          </div>
          <div style={{ width: '100%', height: chartHeight }}>
            <ResponsiveContainer>
              {pressureSeriesComparable ? (
                <LineChart data={pressureSeriesData} margin={{ top: 8, right: 16, left: 4, bottom: 16 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis
                    dataKey="pressure"
                    type="number"
                    domain={['auto', 'auto']}
                    label={{ value: 'Delivery Pressure (bar)', position: 'insideBottom', offset: -10, fontSize: 11, fill: '#334155' }}
                    tick={{ fontSize: 11, fill: '#475569' }}
                  />
                  <YAxis
                    label={{ value: 'Qact (L/min)', angle: -90, position: 'insideLeft', offset: 10, fontSize: 11, fill: '#334155' }}
                    tick={{ fontSize: 11, fill: '#475569' }}
                  />
                  <Tooltip
                    contentStyle={{ fontSize: 12, borderRadius: 8, borderColor: '#CBD5E1' }}
                    formatter={(value: unknown) => [`${Number(value).toFixed(2)} L/min`, 'Actual Discharge']}
                  />
                  <Line type="monotone" dataKey="qAct" name="Actual Qact" stroke="#0B1F3A" strokeWidth={2.5} dot={{ r: 4, fill: '#0D9488' }} />
                </LineChart>
              ) : (
                <ScatterChart margin={{ top: 8, right: 16, left: 4, bottom: 16 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis
                    dataKey="pressure"
                    type="number"
                    name="Pressure"
                    unit=" bar"
                    label={{ value: 'Delivery Pressure (bar)', position: 'insideBottom', offset: -10, fontSize: 11, fill: '#334155' }}
                    tick={{ fontSize: 11, fill: '#475569' }}
                  />
                  <YAxis
                    dataKey="qAct"
                    type="number"
                    name="Actual Discharge"
                    unit=" L/min"
                    label={{ value: 'Qact (L/min)', angle: -90, position: 'insideLeft', offset: 10, fontSize: 11, fill: '#334155' }}
                    tick={{ fontSize: 11, fill: '#475569' }}
                  />
                  <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, borderColor: '#CBD5E1' }} />
                  <Scatter name="Recorded Trials" data={pressureSeriesData} fill="#0B1F3A" />
                </ScatterChart>
              )}
            </ResponsiveContainer>
          </div>
        </div>

        {/* Graph 3: Pressure vs Volumetric Efficiency */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 print-avoid-break print-flat">
          <div className="mb-3">
            <h3 className="text-sm font-bold text-navy-900">3. Pressure vs Volumetric Efficiency</h3>
            <p className="text-xs text-slate-500">Higher ΔP increases internal leakage slip across clearances</p>
          </div>
          <div style={{ width: '100%', height: chartHeight }}>
            <ResponsiveContainer>
              {pressureSeriesComparable ? (
                <LineChart data={pressureSeriesData} margin={{ top: 8, right: 16, left: 4, bottom: 16 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis
                    dataKey="pressure"
                    type="number"
                    domain={['auto', 'auto']}
                    label={{ value: 'Delivery Pressure (bar)', position: 'insideBottom', offset: -10, fontSize: 11, fill: '#334155' }}
                    tick={{ fontSize: 11, fill: '#475569' }}
                  />
                  <YAxis
                    domain={[0, 100]}
                    label={{ value: 'ηv (%)', angle: -90, position: 'insideLeft', offset: 10, fontSize: 11, fill: '#334155' }}
                    tick={{ fontSize: 11, fill: '#475569' }}
                  />
                  <Tooltip
                    contentStyle={{ fontSize: 12, borderRadius: 8, borderColor: '#CBD5E1' }}
                    formatter={(value: unknown) => [`${Number(value).toFixed(2)} %`, 'Volumetric Eff.']}
                  />
                  <Line type="monotone" dataKey="volEff" name="ηv (%)" stroke="#0D9488" strokeWidth={2.5} dot={{ r: 4, fill: '#0B1F3A' }} />
                </LineChart>
              ) : (
                <ScatterChart margin={{ top: 8, right: 16, left: 4, bottom: 16 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis
                    dataKey="pressure"
                    type="number"
                    name="Pressure"
                    unit=" bar"
                    label={{ value: 'Delivery Pressure (bar)', position: 'insideBottom', offset: -10, fontSize: 11, fill: '#334155' }}
                    tick={{ fontSize: 11, fill: '#475569' }}
                  />
                  <YAxis
                    dataKey="volEff"
                    type="number"
                    name="ηv"
                    unit="%"
                    domain={[0, 100]}
                    label={{ value: 'ηv (%)', angle: -90, position: 'insideLeft', offset: 10, fontSize: 11, fill: '#334155' }}
                    tick={{ fontSize: 11, fill: '#475569' }}
                  />
                  <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, borderColor: '#CBD5E1' }} />
                  <Scatter name="Recorded Trials" data={pressureSeriesData} fill="#0D9488" />
                </ScatterChart>
              )}
            </ResponsiveContainer>
          </div>
        </div>

        {/* Graph 4: Speed vs Volumetric Efficiency */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 print-avoid-break print-flat">
          <div className="mb-3">
            <h3 className="text-sm font-bold text-navy-900">4. Speed vs Volumetric Efficiency</h3>
            <p className="text-xs text-slate-500">Effect of rotational speed on relative slip percentage</p>
          </div>
          <div style={{ width: '100%', height: chartHeight }}>
            <ResponsiveContainer>
              {speedSeriesComparable ? (
                <LineChart data={speedSeriesData} margin={{ top: 8, right: 16, left: 4, bottom: 16 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis
                    dataKey="rpm"
                    type="number"
                    domain={['auto', 'auto']}
                    label={{ value: 'Speed (RPM)', position: 'insideBottom', offset: -10, fontSize: 11, fill: '#334155' }}
                    tick={{ fontSize: 11, fill: '#475569' }}
                  />
                  <YAxis
                    domain={[0, 100]}
                    label={{ value: 'ηv (%)', angle: -90, position: 'insideLeft', offset: 10, fontSize: 11, fill: '#334155' }}
                    tick={{ fontSize: 11, fill: '#475569' }}
                  />
                  <Tooltip
                    contentStyle={{ fontSize: 12, borderRadius: 8, borderColor: '#CBD5E1' }}
                    formatter={(value: unknown) => [`${Number(value).toFixed(2)} %`, 'Volumetric Eff.']}
                  />
                  <Line type="monotone" dataKey="volEff" name="ηv (%)" stroke="#0284C7" strokeWidth={2.5} dot={{ r: 4, fill: '#0B1F3A' }} />
                </LineChart>
              ) : (
                <ScatterChart margin={{ top: 8, right: 16, left: 4, bottom: 16 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis
                    dataKey="rpm"
                    type="number"
                    name="Speed"
                    unit=" RPM"
                    label={{ value: 'Speed (RPM)', position: 'insideBottom', offset: -10, fontSize: 11, fill: '#334155' }}
                    tick={{ fontSize: 11, fill: '#475569' }}
                  />
                  <YAxis
                    dataKey="volEff"
                    type="number"
                    name="ηv"
                    unit="%"
                    domain={[0, 100]}
                    label={{ value: 'ηv (%)', angle: -90, position: 'insideLeft', offset: 10, fontSize: 11, fill: '#334155' }}
                    tick={{ fontSize: 11, fill: '#475569' }}
                  />
                  <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, borderColor: '#CBD5E1' }} />
                  <Scatter name="Recorded Trials" data={speedSeriesData} fill="#0284C7" />
                </ScatterChart>
              )}
            </ResponsiveContainer>
          </div>
        </div>

        {/* Graph 5: Discharge vs Overall Efficiency */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 lg:col-span-2 print-avoid-break print-flat">
          <div className="mb-3">
            <h3 className="text-sm font-bold text-navy-900">5. Actual Discharge vs Overall Efficiency</h3>
            <p className="text-xs text-slate-500">
              Combined effect of volumetric and mechanical losses plotted as discrete recorded operating points
            </p>
          </div>
          <div style={{ width: '100%', height: chartHeight }}>
            <ResponsiveContainer>
              <ScatterChart margin={{ top: 8, right: 20, left: 4, bottom: 16 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis
                  dataKey="qAct"
                  type="number"
                  name="Actual Discharge"
                  unit=" L/min"
                  label={{ value: 'Actual Discharge (L/min)', position: 'insideBottom', offset: -10, fontSize: 11, fill: '#334155' }}
                  tick={{ fontSize: 11, fill: '#475569' }}
                />
                <YAxis
                  dataKey="overallEff"
                  type="number"
                  name="Overall Efficiency"
                  unit="%"
                  domain={[0, 'auto']}
                  label={{ value: 'ηoverall (%)', angle: -90, position: 'insideLeft', offset: 10, fontSize: 11, fill: '#334155' }}
                  tick={{ fontSize: 11, fill: '#475569' }}
                />
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, borderColor: '#CBD5E1' }} />
                <Legend wrapperStyle={{ fontSize: 11, paddingTop: 6 }} />
                <Scatter name="Recorded Trials (ηoverall)" data={dischargeEffData} fill="#0F766E" />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
