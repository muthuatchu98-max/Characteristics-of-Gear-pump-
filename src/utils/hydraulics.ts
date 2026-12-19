import {
  LabAverages,
  PersistedLabState,
  SimulationOutput,
  SimulationParams,
  StudentInfo,
  TrialInput,
  TrialRecord,
} from '../types/lab';

export const STORAGE_KEY = 'ce_hydraulics_gear_pump_v1';
export const BAR_TO_PA = 100000;
export const LITRE_TO_M3 = 0.001;
export const CM3_TO_M3 = 1e-6;
export const LPM_TO_M3S = 1 / 60000;
export const FRICTION_TORQUE_NM = 0.25; // Baseline bearing + shaft seal drag torque (N·m)

export const DEFAULT_PARAMS: SimulationParams = {
  rpm: 900,
  deliveryPressureBar: 2.0,
  displacementCm3: 15,
  collectionTimeSec: 10,
  leakageCoeffLpmPerBar: 0.45,
  mechanicalEfficiency: 0.85,
  torqueMode: 'model',
  measuredTorqueNm: 0.82,
  retainReadingsOnStop: true,
};

export const DEFAULT_STUDENT_INFO: StudentInfo = {
  studentName: '',
  registerNumber: '',
  department: 'Civil Engineering Department',
  institution: '',
  courseName: 'CE — Hydraulics & Hydraulic Machinery Laboratory',
  dateOfExperiment: new Date().toISOString().slice(0, 10),
  facultyName: '',
};

/**
 * Clamp helper to ensure physical bounds on user controls.
 */
export function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

/**
 * Models mild suction vacuum proportional to pump speed / theoretical flow.
 * At rest, suction pressure is atmospheric (0 bar gauge).
 */
export function computeSuctionPressureBar(rpm: number, displacementCm3: number, isRunning: boolean): number {
  if (!isRunning || rpm <= 0) return 0;
  const qThLpm = (displacementCm3 * rpm) / 1000;
  // Typical bench suction vacuum: -0.05 to -0.28 bar gauge
  const vac = -clamp(0.03 + qThLpm * 0.006, 0.03, 0.28);
  return Number(vac.toFixed(3));
}

/**
 * Computes model-derived shaft torque (N·m) from hydraulic displacement, ΔP,
 * assumed mechanical efficiency, and baseline seal/bearing friction torque.
 * T = (ΔP × Vd) / (2π × ηm) + T_friction
 */
export function computeModelTorqueNm(
  deltaPPa: number,
  displacementM3: number,
  mechanicalEfficiency: number
): number {
  const safeEtaM = clamp(mechanicalEfficiency, 0.5, 0.98);
  const idealTorque = (Math.max(0, deltaPPa) * displacementM3) / (2 * Math.PI);
  return idealTorque / safeEtaM + FRICTION_TORQUE_NM;
}

/**
 * Primary scientific simulation engine for an external gear pump.
 * All intermediate power and discharge quantities use consistent SI units.
 */
export function runGearPumpSimulation(
  params: SimulationParams,
  isPumpRunning = true
): SimulationOutput {
  const rpm = clamp(params.rpm, 0, 3000);
  const revPerSec = rpm / 60;
  const displacementCm3 = clamp(params.displacementCm3, 1, 100);
  const displacementM3 = displacementCm3 * CM3_TO_M3;
  const collectionTimeSec = clamp(params.collectionTimeSec, 1, 300);
  const deliveryPressureBar = clamp(params.deliveryPressureBar, 0, 12);
  const suctionPressureBar = computeSuctionPressureBar(rpm, displacementCm3, isPumpRunning);
  const deltaPBar = Math.max(0, deliveryPressureBar - suctionPressureBar);
  const deltaPPa = deltaPBar * BAR_TO_PA;

  // Theoretical discharge: Qth = Vd * N (m³/s)
  const qThM3s = displacementM3 * revPerSec;
  const qThLpm = qThM3s * 60000;

  // Simplified linear internal laminar leakage: Qleak = Cleak * ΔP
  const cLeak = clamp(params.leakageCoeffLpmPerBar, 0, 5);
  const qLeakLpm = cLeak * deltaPBar;

  // Actual discharge cannot be negative
  const qActLpm = Math.max(0, qThLpm - qLeakLpm);
  const qActM3s = qActLpm * LPM_TO_M3S;

  // Volume collected in measuring tank during collectionTimeSec
  const collectedVolumeL = (qActLpm / 60) * collectionTimeSec;
  const collectedVolumeM3 = collectedVolumeL * LITRE_TO_M3;

  // Slip and volumetric efficiency
  const slipLpm = Math.max(0, qThLpm - qActLpm);
  const slipM3s = slipLpm * LPM_TO_M3S;
  const slipPercent = qThM3s > 0 ? clamp((slipM3s / qThM3s) * 100, 0, 100) : 0;
  const volumetricEfficiencyPct = qThM3s > 0 ? clamp((qActM3s / qThM3s) * 100, 0, 100) : 0;

  // Hydraulic output power: Ph = ΔP * Qact (W)
  const hydraulicPowerW = deltaPPa * qActM3s;

  // Torque: either model-derived or independently entered measured torque
  const torqueNm =
    params.torqueMode === 'model'
      ? computeModelTorqueNm(deltaPPa, displacementM3, params.mechanicalEfficiency)
      : Math.max(0.01, params.measuredTorqueNm);

  // Shaft input power: Pshaft = 2 * pi * N_rpm * T / 60 (W)
  const shaftPowerW = (2 * Math.PI * rpm * torqueNm) / 60;

  // Overall efficiency
  const rawOverallEff = shaftPowerW > 0 ? (hydraulicPowerW / shaftPowerW) * 100 : 0;
  let efficiencyWarning: string | null = null;

  if (rawOverallEff > 100.01) {
    efficiencyWarning =
      'Calculated overall efficiency exceeds 100% because entered shaft torque is lower than physically required for this pressure and discharge. Verify torque measurement.';
  } else if (qActLpm === 0 && rpm > 0) {
    efficiencyWarning =
      'Internal leakage equals or exceeds theoretical discharge at this speed and pressure, resulting in zero net delivery.';
  }

  return {
    rpm,
    revPerSec,
    displacementCm3,
    displacementM3,
    suctionPressureBar,
    deliveryPressureBar,
    deltaPBar,
    deltaPPa,
    qThM3s,
    qThLpm,
    qLeakLpm,
    qActM3s,
    qActLpm,
    collectedVolumeL,
    collectedVolumeM3,
    collectionTimeSec,
    slipM3s,
    slipLpm,
    slipPercent,
    volumetricEfficiencyPct,
    torqueNm,
    torqueMode: params.torqueMode,
    hydraulicPowerW,
    shaftPowerW,
    overallEfficiencyPct: rawOverallEff,
    efficiencyWarning,
  };
}

/**
 * Recomputes all derived values for a manual or recorded observation row.
 * Guarantees mathematical consistency between measured tank volume/time and calculated outputs.
 */
export function buildTrialRecord(
  input: TrialInput,
  trialNumber: number,
  existingId?: string,
  existingTimestamp?: string
): TrialRecord {
  const rpm = clamp(input.rpm, 1, 5000);
  const displacementCm3 = clamp(input.displacementCm3, 0.5, 200);
  const deliveryPressureBar = Math.max(0, input.deliveryPressureBar);
  const suctionPressureBar = Math.min(0, input.suctionPressureBar);
  const deltaPBar = Math.max(0, deliveryPressureBar - suctionPressureBar);
  const deltaPPa = deltaPBar * BAR_TO_PA;
  const collectionTimeSec = Math.max(0.1, input.collectionTimeSec);
  const collectedVolumeL = Math.max(0, input.collectedVolumeL);
  const collectedVolumeM3 = collectedVolumeL * LITRE_TO_M3;
  const torqueNm = Math.max(0.001, input.torqueNm);

  // Actual discharge from measuring tank
  const actualDischargeM3s = collectedVolumeM3 / collectionTimeSec;
  const actualDischargeLpm = actualDischargeM3s * 60000;

  // Theoretical discharge from displacement & RPM
  const theoreticalDischargeM3s = displacementCm3 * CM3_TO_M3 * (rpm / 60);
  const theoreticalDischargeLpm = theoreticalDischargeM3s * 60000;

  // Slip and volumetric efficiency
  const slipLpm = theoreticalDischargeLpm - actualDischargeLpm;
  const slipPercent =
    theoreticalDischargeLpm > 0 ? (slipLpm / theoreticalDischargeLpm) * 100 : 0;
  const volumetricEfficiencyPct =
    theoreticalDischargeLpm > 0 ? (actualDischargeLpm / theoreticalDischargeLpm) * 100 : 0;

  // Powers and overall efficiency
  const hydraulicPowerW = deltaPPa * actualDischargeM3s;
  const shaftPowerW = (2 * Math.PI * rpm * torqueNm) / 60;
  const overallEfficiencyPct = shaftPowerW > 0 ? (hydraulicPowerW / shaftPowerW) * 100 : 0;

  let efficiencyWarning: string | null = null;
  if (volumetricEfficiencyPct > 100.5) {
    efficiencyWarning =
      'Actual discharge exceeds theoretical discharge (ηv > 100%). Check collected volume, time, or displacement.';
  } else if (overallEfficiencyPct > 100.5) {
    efficiencyWarning =
      'Hydraulic output power exceeds shaft input power (ηoverall > 100%). Verify torque reading.';
  }

  return {
    id: existingId ?? `trial-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    trialNumber,
    timestamp: existingTimestamp ?? new Date().toISOString(),
    isSample: Boolean(input.isSample),
    rpm,
    suctionPressureBar,
    deliveryPressureBar,
    displacementCm3,
    collectedVolumeL,
    collectionTimeSec,
    torqueNm,
    torqueMode: input.torqueMode,
    leakageCoeffLpmPerBar: input.leakageCoeffLpmPerBar,
    deltaPBar,
    actualDischargeLpm,
    actualDischargeM3s,
    theoreticalDischargeLpm,
    theoreticalDischargeM3s,
    slipLpm,
    slipPercent,
    volumetricEfficiencyPct,
    hydraulicPowerW,
    shaftPowerW,
    overallEfficiencyPct,
    efficiencyWarning,
    notes: input.notes,
  };
}

/**
 * Validates a manual trial input form and returns field-level error messages.
 */
export function validateTrialInput(input: TrialInput): string[] {
  const errors: string[] = [];
  if (!Number.isFinite(input.rpm) || input.rpm < 100 || input.rpm > 3000) {
    errors.push('Pump speed must be between 100 and 3000 RPM.');
  }
  if (!Number.isFinite(input.deliveryPressureBar) || input.deliveryPressureBar < 0 || input.deliveryPressureBar > 15) {
    errors.push('Delivery pressure must be between 0 and 15 bar.');
  }
  if (!Number.isFinite(input.displacementCm3) || input.displacementCm3 < 1 || input.displacementCm3 > 100) {
    errors.push('Displacement must be between 1 and 100 cm³/rev.');
  }
  if (!Number.isFinite(input.collectedVolumeL) || input.collectedVolumeL < 0) {
    errors.push('Collected volume must be a non-negative number.');
  }
  if (!Number.isFinite(input.collectionTimeSec) || input.collectionTimeSec <= 0) {
    errors.push('Collection time must be greater than 0 seconds.');
  }
  if (!Number.isFinite(input.torqueNm) || input.torqueNm <= 0) {
    errors.push('Shaft torque must be greater than 0 N·m.');
  }
  return errors;
}

/**
 * Computes statistical averages across recorded trials.
 */
export function computeLabAverages(trials: TrialRecord[]): LabAverages | null {
  if (trials.length === 0) return null;
  const n = trials.length;
  const sum = (fn: (t: TrialRecord) => number) => trials.reduce((acc, t) => acc + fn(t), 0);

  const volEffs = trials.map((t) => t.volumetricEfficiencyPct);
  const ovEffs = trials.map((t) => t.overallEfficiencyPct);

  return {
    count: n,
    avgRpm: sum((t) => t.rpm) / n,
    avgPressureBar: sum((t) => t.deliveryPressureBar) / n,
    avgQThLpm: sum((t) => t.theoreticalDischargeLpm) / n,
    avgQActLpm: sum((t) => t.actualDischargeLpm) / n,
    avgSlipLpm: sum((t) => t.slipLpm) / n,
    avgSlipPct: sum((t) => t.slipPercent) / n,
    avgVolEffPct: sum((t) => t.volumetricEfficiencyPct) / n,
    avgHydraulicPowerW: sum((t) => t.hydraulicPowerW) / n,
    avgShaftPowerW: sum((t) => t.shaftPowerW) / n,
    avgOverallEffPct: sum((t) => t.overallEfficiencyPct) / n,
    minVolEffPct: Math.min(...volEffs),
    maxVolEffPct: Math.max(...volEffs),
    minOverallEffPct: Math.min(...ovEffs),
    maxOverallEffPct: Math.max(...ovEffs),
  };
}

/**
 * Generates an honest, data-grounded suggested conclusion strictly from recorded trials.
 */
export function generateSuggestedConclusion(trials: TrialRecord[]): string {
  const avg = computeLabAverages(trials);
  if (!avg) {
    return 'No experimental trials have been recorded yet. Run the interactive gear pump simulation and record at least five trials at varying speeds and delivery pressures to generate a data-backed conclusion.';
  }

  const containsSample = trials.some((t) => t.isSample);
  const sampleNote = containsSample
    ? ' (Note: dataset includes entries marked as Sample Simulation Data.)'
    : '';

  // Check observed pressure vs volumetric efficiency relationship
  const sortedByP = [...trials].sort((a, b) => a.deliveryPressureBar - b.deliveryPressureBar);
  const lowestP = sortedByP[0];
  const highestP = sortedByP[sortedByP.length - 1];
  let pressureStatement = '';
  if (trials.length >= 2 && highestP.deliveryPressureBar - lowestP.deliveryPressureBar >= 0.5) {
    const deltaEta = highestP.volumetricEfficiencyPct - lowestP.volumetricEfficiencyPct;
    if (deltaEta < -0.5) {
      pressureStatement = `Across the recorded pressure range (${lowestP.deliveryPressureBar.toFixed(1)} to ${highestP.deliveryPressureBar.toFixed(1)} bar), volumetric efficiency decreased from ${lowestP.volumetricEfficiencyPct.toFixed(1)}% to ${highestP.volumetricEfficiencyPct.toFixed(1)}%, reflecting increased internal leakage across gear clearances at higher pressure differences.`;
    } else if (deltaEta > 0.5) {
      pressureStatement = `In the recorded trials, volumetric efficiency varied from ${lowestP.volumetricEfficiencyPct.toFixed(1)}% at ${lowestP.deliveryPressureBar.toFixed(1)} bar to ${highestP.volumetricEfficiencyPct.toFixed(1)}% at ${highestP.deliveryPressureBar.toFixed(1)} bar; note that differing rotational speeds across these trials also influenced the slip percentage.`;
    } else {
      pressureStatement = `Volumetric efficiency remained relatively steady (${lowestP.volumetricEfficiencyPct.toFixed(1)}% to ${highestP.volumetricEfficiencyPct.toFixed(1)}%) between ${lowestP.deliveryPressureBar.toFixed(1)} and ${highestP.deliveryPressureBar.toFixed(1)} bar.`;
    }
  }

  // Check speed vs actual discharge relationship
  const sortedByRpm = [...trials].sort((a, b) => a.rpm - b.rpm);
  const lowestRpm = sortedByRpm[0];
  const highestRpm = sortedByRpm[sortedByRpm.length - 1];
  let speedStatement = '';
  if (trials.length >= 2 && highestRpm.rpm - lowestRpm.rpm >= 100) {
    speedStatement = `Increasing pump speed from ${lowestRpm.rpm} RPM to ${highestRpm.rpm} RPM changed actual discharge from ${lowestRpm.actualDischargeLpm.toFixed(2)} L/min to ${highestRpm.actualDischargeLpm.toFixed(2)} L/min.`;
  }

  return `Based on ${avg.count} recorded trial${avg.count === 1 ? '' : 's'}${sampleNote}, the external gear pump delivered an average actual discharge of ${avg.avgQActLpm.toFixed(2)} L/min against a mean theoretical discharge of ${avg.avgQThLpm.toFixed(2)} L/min, giving an average slip of ${avg.avgSlipLpm.toFixed(2)} L/min (${avg.avgSlipPct.toFixed(2)}%) and an average volumetric efficiency of ${avg.avgVolEffPct.toFixed(2)}% (range: ${avg.minVolEffPct.toFixed(1)}%–${avg.maxVolEffPct.toFixed(1)}%). Average hydraulic output power was ${avg.avgHydraulicPowerW.toFixed(1)} W against an average shaft input power of ${avg.avgShaftPowerW.toFixed(1)} W, resulting in an average overall efficiency of ${avg.avgOverallEffPct.toFixed(2)}%. ${speedStatement} ${pressureStatement}`.trim();
}

/**
 * Generates CSV string from observation trials and triggers a browser file download.
 */
export function exportTrialsToCsv(trials: TrialRecord[]): void {
  const headers = [
    'Trial',
    'Source',
    'Speed (RPM)',
    'Suction Pressure (bar)',
    'Delivery Pressure (bar)',
    'Delta P (bar)',
    'Displacement (cm3/rev)',
    'Collected Volume (L)',
    'Time (s)',
    'Actual Discharge (L/min)',
    'Theoretical Discharge (L/min)',
    'Slip (L/min)',
    'Slip (%)',
    'Volumetric Efficiency (%)',
    'Torque (N.m)',
    'Torque Mode',
    'Hydraulic Power (W)',
    'Shaft Power (W)',
    'Overall Efficiency (%)',
  ];

  const rows = trials.map((t) => [
    t.trialNumber,
    t.isSample ? 'SAMPLE SIMULATION DATA' : 'Student Recorded',
    t.rpm.toFixed(0),
    t.suctionPressureBar.toFixed(3),
    t.deliveryPressureBar.toFixed(2),
    t.deltaPBar.toFixed(3),
    t.displacementCm3.toFixed(2),
    t.collectedVolumeL.toFixed(3),
    t.collectionTimeSec.toFixed(1),
    t.actualDischargeLpm.toFixed(3),
    t.theoreticalDischargeLpm.toFixed(3),
    t.slipLpm.toFixed(3),
    t.slipPercent.toFixed(2),
    t.volumetricEfficiencyPct.toFixed(2),
    t.torqueNm.toFixed(3),
    t.torqueMode === 'model' ? 'Model-Derived' : 'Measured Input',
    t.hydraulicPowerW.toFixed(2),
    t.shaftPowerW.toFixed(2),
    t.overallEfficiencyPct.toFixed(2),
  ]);

  const csvContent = [headers, ...rows]
    .map((row) =>
      row
        .map((cell) => {
          const str = String(cell);
          return str.includes(',') || str.includes('"') ? `"${str.replace(/"/g, '""')}"` : str;
        })
        .join(',')
    )
    .join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `gear-pump-observations-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Loads persisted laboratory state safely from localStorage.
 */
export function loadLabState(): PersistedLabState | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PersistedLabState;
    if (!parsed || typeof parsed !== 'object') return null;
    return parsed;
  } catch {
    return null;
  }
}

/**
 * Saves laboratory state safely to localStorage.
 */
export function saveLabState(state: PersistedLabState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private browsing errors gracefully
  }
}
