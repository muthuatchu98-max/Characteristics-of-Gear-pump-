import React, { useMemo } from 'react';
import { SimulationOutput, TrialRecord } from '../types/lab';
import { BAR_TO_PA, CM3_TO_M3, LITRE_TO_M3 } from '../utils/hydraulics';

interface CalculationsViewProps {
  trials: TrialRecord[];
  liveOutput: SimulationOutput;
  selectedTrialId: string | 'live';
  onSelectTrialId: (id: string | 'live') => void;
}

interface CalcCard {
  number: string;
  title: string;
  given: string[];
  formula: string;
  substitution: string;
  steps: string[];
  result: string;
  unit: string;
}

export const CalculationsView: React.FC<CalculationsViewProps> = ({
  trials,
  liveOutput,
  selectedTrialId,
  onSelectTrialId,
}) => {
  const source = useMemo(() => {
    if (selectedTrialId !== 'live') {
      const found = trials.find((t) => t.id === selectedTrialId);
      if (found) {
        return {
          label: `Trial #${found.trialNumber}${found.isSample ? ' (SAMPLE)' : ''}`,
          rpm: found.rpm,
          displacementCm3: found.displacementCm3,
          displacementM3: found.displacementCm3 * CM3_TO_M3,
          suctionPressureBar: found.suctionPressureBar,
          deliveryPressureBar: found.deliveryPressureBar,
          deltaPBar: found.deltaPBar,
          deltaPPa: found.deltaPBar * BAR_TO_PA,
          collectedVolumeL: found.collectedVolumeL,
          collectedVolumeM3: found.collectedVolumeL * LITRE_TO_M3,
          collectionTimeSec: found.collectionTimeSec,
          qThM3s: found.theoreticalDischargeM3s,
          qThLpm: found.theoreticalDischargeLpm,
          qActM3s: found.actualDischargeM3s,
          qActLpm: found.actualDischargeLpm,
          slipLpm: found.slipLpm,
          slipM3s: found.slipLpm / 60000,
          slipPercent: found.slipPercent,
          volumetricEfficiencyPct: found.volumetricEfficiencyPct,
          torqueNm: found.torqueNm,
          torqueMode: found.torqueMode,
          hydraulicPowerW: found.hydraulicPowerW,
          shaftPowerW: found.shaftPowerW,
          overallEfficiencyPct: found.overallEfficiencyPct,
        };
      }
    }
    return {
      label: 'Current Live Simulation State',
      rpm: liveOutput.rpm,
      displacementCm3: liveOutput.displacementCm3,
      displacementM3: liveOutput.displacementM3,
      suctionPressureBar: liveOutput.suctionPressureBar,
      deliveryPressureBar: liveOutput.deliveryPressureBar,
      deltaPBar: liveOutput.deltaPBar,
      deltaPPa: liveOutput.deltaPPa,
      collectedVolumeL: liveOutput.collectedVolumeL,
      collectedVolumeM3: liveOutput.collectedVolumeM3,
      collectionTimeSec: liveOutput.collectionTimeSec,
      qThM3s: liveOutput.qThM3s,
      qThLpm: liveOutput.qThLpm,
      qActM3s: liveOutput.qActM3s,
      qActLpm: liveOutput.qActLpm,
      slipLpm: liveOutput.slipLpm,
      slipM3s: liveOutput.slipM3s,
      slipPercent: liveOutput.slipPercent,
      volumetricEfficiencyPct: liveOutput.volumetricEfficiencyPct,
      torqueNm: liveOutput.torqueNm,
      torqueMode: liveOutput.torqueMode,
      hydraulicPowerW: liveOutput.hydraulicPowerW,
      shaftPowerW: liveOutput.shaftPowerW,
      overallEfficiencyPct: liveOutput.overallEfficiencyPct,
    };
  }, [selectedTrialId, trials, liveOutput]);

  const cards: CalcCard[] = [
    {
      number: '01',
      title: 'Theoretical Discharge (Qth)',
      given: [
        `Displacement, Vd = ${source.displacementCm3.toFixed(2)} cm³/rev = ${source.displacementM3.toExponential(3)} m³/rev`,
        `Rotational speed, N = ${source.rpm.toFixed(0)} RPM = ${(source.rpm / 60).toFixed(2)} rev/s`,
      ],
      formula: 'Qth = Vd × (RPM / 60)',
      substitution: `Qth = ${source.displacementCm3.toFixed(2)} × ${source.rpm.toFixed(0)} / 60`,
      steps: [
        `Qth = ${(source.displacementCm3 * source.rpm / 60).toFixed(2)} cm³/s`,
        `Qth = ${source.qThM3s.toExponential(4)} m³/s`,
        `Converting to L/min: Qth × 60,000 = ${source.qThLpm.toFixed(3)} L/min`,
      ],
      result: source.qThLpm.toFixed(3),
      unit: 'L/min',
    },
    {
      number: '02',
      title: 'Actual Discharge (Qact)',
      given: [
        `Collected volume, V = ${source.collectedVolumeL.toFixed(3)} L = ${source.collectedVolumeM3.toExponential(4)} m³`,
        `Collection time, t = ${source.collectionTimeSec.toFixed(1)} s`,
      ],
      formula: 'Qact = Volume / Time',
      substitution: `Qact = ${source.collectedVolumeM3.toExponential(4)} / ${source.collectionTimeSec.toFixed(1)}`,
      steps: [
        `Qact = ${source.qActM3s.toExponential(4)} m³/s`,
        `In L/min: (${source.collectedVolumeL.toFixed(3)} / ${source.collectionTimeSec.toFixed(1)}) × 60 = ${source.qActLpm.toFixed(3)} L/min`,
      ],
      result: source.qActLpm.toFixed(3),
      unit: 'L/min',
    },
    {
      number: '03',
      title: 'Pump Slip',
      given: [
        `Theoretical discharge, Qth = ${source.qThLpm.toFixed(3)} L/min`,
        `Actual discharge, Qact = ${source.qActLpm.toFixed(3)} L/min`,
      ],
      formula: 'Slip = Qth − Qact',
      substitution: `Slip = ${source.qThLpm.toFixed(3)} − ${source.qActLpm.toFixed(3)}`,
      steps: [
        `Slip = ${source.slipLpm.toFixed(3)} L/min`,
        `In SI units: ${source.slipM3s.toExponential(4)} m³/s`,
      ],
      result: source.slipLpm.toFixed(3),
      unit: 'L/min',
    },
    {
      number: '04',
      title: 'Percentage Slip',
      given: [
        `Slip = ${source.slipLpm.toFixed(3)} L/min`,
        `Theoretical discharge, Qth = ${source.qThLpm.toFixed(3)} L/min`,
      ],
      formula: '% Slip = ((Qth − Qact) / Qth) × 100',
      substitution: `% Slip = (${source.slipLpm.toFixed(3)} / ${source.qThLpm.toFixed(3)}) × 100`,
      steps: [`% Slip = ${source.slipPercent.toFixed(2)}%`],
      result: source.slipPercent.toFixed(2),
      unit: '%',
    },
    {
      number: '05',
      title: 'Volumetric Efficiency (ηv)',
      given: [
        `Actual discharge, Qact = ${source.qActLpm.toFixed(3)} L/min`,
        `Theoretical discharge, Qth = ${source.qThLpm.toFixed(3)} L/min`,
      ],
      formula: 'ηv = (Qact / Qth) × 100',
      substitution: `ηv = (${source.qActLpm.toFixed(3)} / ${source.qThLpm.toFixed(3)}) × 100`,
      steps: [
        `Consistency check: ηv + % Slip = ${(source.volumetricEfficiencyPct + source.slipPercent).toFixed(2)}%`,
      ],
      result: source.volumetricEfficiencyPct.toFixed(2),
      unit: '%',
    },
    {
      number: '06',
      title: 'Hydraulic Output Power (Ph)',
      given: [
        `Delivery pressure, Pd = ${source.deliveryPressureBar.toFixed(2)} bar`,
        `Suction pressure, Ps = ${source.suctionPressureBar.toFixed(3)} bar`,
        `Pressure difference, ΔP = Pd − Ps = ${source.deltaPBar.toFixed(3)} bar = ${source.deltaPPa.toFixed(0)} Pa`,
        `Actual discharge, Qact = ${source.qActM3s.toExponential(4)} m³/s`,
      ],
      formula: 'Ph = ΔP × Qact',
      substitution: `Ph = ${source.deltaPPa.toFixed(0)} × ${source.qActM3s.toExponential(4)}`,
      steps: [`Ph = ${source.hydraulicPowerW.toFixed(2)} W (${(source.hydraulicPowerW / 1000).toFixed(4)} kW)`],
      result: source.hydraulicPowerW.toFixed(2),
      unit: 'W',
    },
    {
      number: '07',
      title: 'Shaft Input Power (Pshaft)',
      given: [
        `Pump speed, N = ${source.rpm.toFixed(0)} RPM`,
        `Shaft torque, T = ${source.torqueNm.toFixed(3)} N·m (${source.torqueMode === 'model' ? 'Model-Derived' : 'Measured Input'})`,
      ],
      formula: 'Pshaft = (2π × N × T) / 60',
      substitution: `Pshaft = (2 × 3.14159 × ${source.rpm.toFixed(0)} × ${source.torqueNm.toFixed(3)}) / 60`,
      steps: [`Pshaft = ${source.shaftPowerW.toFixed(2)} W (${(source.shaftPowerW / 1000).toFixed(4)} kW)`],
      result: source.shaftPowerW.toFixed(2),
      unit: 'W',
    },
    {
      number: '08',
      title: 'Overall Efficiency (ηoverall)',
      given: [
        `Hydraulic output power, Ph = ${source.hydraulicPowerW.toFixed(2)} W`,
        `Shaft input power, Pshaft = ${source.shaftPowerW.toFixed(2)} W`,
      ],
      formula: 'ηoverall = (Ph / Pshaft) × 100',
      substitution: `ηoverall = (${source.hydraulicPowerW.toFixed(2)} / ${source.shaftPowerW.toFixed(2)}) × 100`,
      steps: [
        `ηoverall = ${source.overallEfficiencyPct.toFixed(2)}%`,
      ],
      result: source.overallEfficiencyPct.toFixed(2),
      unit: '%',
    },
  ];

  return (
    <div className="space-y-5">
      <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-navy-900">Step-by-Step Calculations</h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Showing worked SI calculations for: <strong className="text-navy-900">{source.label}</strong>
          </p>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="calc-source" className="text-xs font-medium text-slate-600 whitespace-nowrap">
            Data Source:
          </label>
          <select
            id="calc-source"
            value={selectedTrialId}
            onChange={(e) => onSelectTrialId(e.target.value)}
            className="px-3 py-1.5 text-xs font-medium border border-slate-300 rounded-lg bg-white text-navy-900 focus:outline-none focus:ring-2 focus:ring-teal-500"
          >
            <option value="live">Live Simulation State</option>
            {trials.map((t) => (
              <option key={t.id} value={t.id}>
                Trial #{t.trialNumber} — {t.rpm} RPM, {t.deliveryPressureBar.toFixed(1)} bar
                {t.isSample ? ' [SAMPLE]' : ''}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {cards.map((card) => (
          <article
            key={card.number}
            className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4 print-avoid-break print-flat"
          >
            <div className="space-y-3">
              <div className="flex items-baseline justify-between gap-2 border-b border-slate-100 pb-2.5">
                <h3 className="text-sm font-bold text-navy-900">
                  {card.number}. {card.title}
                </h3>
              </div>

              <div className="space-y-1">
                <div className="text-[11px] font-semibold text-slate-500">Given Data</div>
                <ul className="text-xs font-mono text-slate-700 space-y-0.5 tabular-nums">
                  {card.given.map((g, i) => (
                    <li key={i}>{g}</li>
                  ))}
                </ul>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 space-y-1.5 font-mono text-xs tabular-nums">
                <div>
                  <span className="text-slate-500 font-sans font-semibold mr-2">Formula:</span>
                  <span className="text-navy-900 font-semibold">{card.formula}</span>
                </div>
                <div>
                  <span className="text-slate-500 font-sans font-semibold mr-2">Sub:</span>
                  <span className="text-slate-800">{card.substitution}</span>
                </div>
                {card.steps.map((st, idx) => (
                  <div key={idx} className="text-slate-600">
                    → {st}
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-baseline justify-between pt-2 border-t border-slate-100">
              <span className="text-xs font-semibold text-slate-500">Final Answer</span>
              <div className="flex items-baseline gap-1.5">
                <span className="text-xl font-mono font-bold text-teal-700 tabular-nums">
                  {card.result}
                </span>
                <span className="text-xs font-mono text-slate-500">{card.unit}</span>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};
