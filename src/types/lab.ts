export type NavSectionId =
  | 'dashboard'
  | 'introduction'
  | 'objectives'
  | 'theory'
  | 'apparatus'
  | 'procedure'
  | 'simulation'
  | 'observations'
  | 'calculations'
  | 'graphs'
  | 'results'
  | 'viva'
  | 'history'
  | 'report'
  | 'resources'
  | 'about';

export type TorqueMode = 'model' | 'measured';

export interface SimulationParams {
  rpm: number; // 300 - 1500 RPM
  deliveryPressureBar: number; // 0 - 8 bar
  displacementCm3: number; // 5 - 30 cm3/rev
  collectionTimeSec: number; // 5 - 60 s
  leakageCoeffLpmPerBar: number; // simplified laminar internal leakage coefficient (L/min/bar)
  mechanicalEfficiency: number; // assumed mechanical efficiency (0.55 - 0.96) for model torque
  torqueMode: TorqueMode;
  measuredTorqueNm: number; // manual shaft torque when torqueMode === 'measured'
  retainReadingsOnStop: boolean;
}

export interface SimulationOutput {
  rpm: number;
  revPerSec: number;
  displacementCm3: number;
  displacementM3: number;
  suctionPressureBar: number;
  deliveryPressureBar: number;
  deltaPBar: number;
  deltaPPa: number;
  qThM3s: number;
  qThLpm: number;
  qLeakLpm: number;
  qActM3s: number;
  qActLpm: number;
  collectedVolumeL: number;
  collectedVolumeM3: number;
  collectionTimeSec: number;
  slipM3s: number;
  slipLpm: number;
  slipPercent: number;
  volumetricEfficiencyPct: number;
  torqueNm: number;
  torqueMode: TorqueMode;
  hydraulicPowerW: number;
  shaftPowerW: number;
  overallEfficiencyPct: number;
  efficiencyWarning: string | null;
}

export interface TrialRecord {
  id: string;
  trialNumber: number;
  timestamp: string;
  isSample?: boolean;
  // Measured / input parameters
  rpm: number;
  suctionPressureBar: number;
  deliveryPressureBar: number;
  displacementCm3: number;
  collectedVolumeL: number;
  collectionTimeSec: number;
  torqueNm: number;
  torqueMode: TorqueMode;
  leakageCoeffLpmPerBar?: number;
  // Calculated parameters (recomputed deterministically from inputs)
  deltaPBar: number;
  actualDischargeLpm: number;
  actualDischargeM3s: number;
  theoreticalDischargeLpm: number;
  theoreticalDischargeM3s: number;
  slipLpm: number;
  slipPercent: number;
  volumetricEfficiencyPct: number;
  hydraulicPowerW: number;
  shaftPowerW: number;
  overallEfficiencyPct: number;
  efficiencyWarning?: string | null;
  notes?: string;
}

export interface TrialInput {
  rpm: number;
  suctionPressureBar: number;
  deliveryPressureBar: number;
  displacementCm3: number;
  collectedVolumeL: number;
  collectionTimeSec: number;
  torqueNm: number;
  torqueMode: TorqueMode;
  leakageCoeffLpmPerBar?: number;
  isSample?: boolean;
  notes?: string;
}

export interface ApparatusComponentInfo {
  id: string;
  number: number;
  name: string;
  category: 'Pump Core' | 'Drive & Instrumentation' | 'Piping & Valves' | 'Tanks';
  function: string;
  workingPrinciple: string;
  engineeringSignificance: string;
}

export interface ProcedureStep {
  number: number;
  title: string;
  summary: string;
  details: string[];
  targetSection?: NavSectionId;
}

export interface VivaQuestion {
  id: number;
  question: string;
  answer: string;
  topic: string;
}

export interface StudentInfo {
  studentName: string;
  registerNumber: string;
  department: string;
  institution: string;
  courseName: string;
  dateOfExperiment: string;
  facultyName: string;
}

export interface LabAverages {
  count: number;
  avgRpm: number;
  avgPressureBar: number;
  avgQThLpm: number;
  avgQActLpm: number;
  avgSlipLpm: number;
  avgSlipPct: number;
  avgVolEffPct: number;
  avgHydraulicPowerW: number;
  avgShaftPowerW: number;
  avgOverallEffPct: number;
  minVolEffPct: number;
  maxVolEffPct: number;
  minOverallEffPct: number;
  maxOverallEffPct: number;
}

export interface SavedSession {
  id: string;
  savedAt: string;
  label: string;
  trialCount: number;
  trials: TrialRecord[];
  avgOverallEffPct: number;
  avgVolEffPct: number;
  conclusion: string;
}

export interface PersistedLabState {
  version: number;
  lastUpdated: string;
  params: SimulationParams;
  trials: TrialRecord[];
  completedSteps: number[];
  inspectedComponents: string[];
  studentInfo: StudentInfo;
  conclusion: string;
  sessions: SavedSession[];
}
