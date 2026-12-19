/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from 'react';
import { Menu } from 'lucide-react';
import {
  NavSectionId,
  SavedSession,
  SimulationOutput,
  SimulationParams,
  StudentInfo,
  TrialInput,
  TrialRecord,
} from './types/lab';
import {
  DEFAULT_PARAMS,
  DEFAULT_STUDENT_INFO,
  STORAGE_KEY,
  buildTrialRecord,
  computeLabAverages,
  loadLabState,
  runGearPumpSimulation,
  saveLabState,
} from './utils/hydraulics';
import { PROCEDURE_STEPS, SAMPLE_SIMULATION_TRIALS } from './data/labContent';
import { Sidebar } from './components/Sidebar';
import { DashboardView } from './components/DashboardView';
import { SimulationView } from './components/SimulationView';
import { ObservationTableView } from './components/ObservationTableView';
import { CalculationsView } from './components/CalculationsView';
import { GraphsView } from './components/GraphsView';
import {
  AboutLabView,
  ApparatusView,
  IntroductionView,
  ObjectivesView,
  ProcedureView,
  ResourcesSafetyView,
  TheoryView,
} from './components/ContentSections';
import { ResultsConclusionView } from './components/ResultsConclusionView';
import { VivaView } from './components/VivaView';
import { HistoryView } from './components/HistoryView';
import { LabReportView } from './components/LabReportView';

const SECTION_TITLES: Record<NavSectionId, string> = {
  dashboard: 'Dashboard',
  introduction: 'Experiment Introduction',
  objectives: 'Learning Objectives',
  theory: 'Theory & Equations',
  apparatus: 'Apparatus & Test Rig',
  procedure: 'Experimental Procedure',
  simulation: 'Interactive Simulation',
  observations: 'Observation Table',
  calculations: 'Calculations',
  graphs: 'Performance Graphs',
  results: 'Results & Conclusion',
  viva: 'Viva Voce',
  history: 'Experiment History',
  report: 'Student Lab Report',
  resources: 'Learning Resources & Safety',
  about: 'About Virtual Laboratory',
};

const ZEROED_OUTPUT: SimulationOutput = {
  rpm: 0,
  revPerSec: 0,
  displacementCm3: 0,
  displacementM3: 0,
  suctionPressureBar: 0,
  deliveryPressureBar: 0,
  deltaPBar: 0,
  deltaPPa: 0,
  qThM3s: 0,
  qThLpm: 0,
  qLeakLpm: 0,
  qActM3s: 0,
  qActLpm: 0,
  collectedVolumeL: 0,
  collectedVolumeM3: 0,
  collectionTimeSec: 0,
  slipM3s: 0,
  slipLpm: 0,
  slipPercent: 0,
  volumetricEfficiencyPct: 0,
  torqueNm: 0,
  torqueMode: 'model',
  hydraulicPowerW: 0,
  shaftPowerW: 0,
  overallEfficiencyPct: 0,
  efficiencyWarning: null,
};

export default function App() {
  const initialState = useMemo(() => loadLabState(), []);

  const [activeSection, setActiveSection] = useState<NavSectionId>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [params, setParams] = useState<SimulationParams>(
    initialState?.params ?? DEFAULT_PARAMS
  );
  const [isPumpRunning, setIsPumpRunning] = useState(false);
  const [trials, setTrials] = useState<TrialRecord[]>(initialState?.trials ?? []);
  const [completedSteps, setCompletedSteps] = useState<number[]>(
    initialState?.completedSteps ?? []
  );
  const [inspectedComponents, setInspectedComponents] = useState<string[]>(
    initialState?.inspectedComponents ?? []
  );
  const [selectedComponentId, setSelectedComponentId] = useState<string | null>(null);
  const [selectedCalcTrialId, setSelectedCalcTrialId] = useState<string | 'live'>('live');
  const [studentInfo, setStudentInfo] = useState<StudentInfo>(
    initialState?.studentInfo ?? DEFAULT_STUDENT_INFO
  );
  const [conclusion, setConclusion] = useState<string>(initialState?.conclusion ?? '');
  const [sessions, setSessions] = useState<SavedSession[]>(initialState?.sessions ?? []);
  const [lastUpdated, setLastUpdated] = useState<string>(
    initialState?.lastUpdated ?? new Date().toISOString()
  );

  // Live simulation calculations (always evaluate mathematically so sliders update dynamically)
  const liveOutput = useMemo(
    () => runGearPumpSimulation(params, isPumpRunning),
    [params, isPumpRunning]
  );

  // Instrument display output when pump is stopped respects retainReadingsOnStop
  const displayedOutput = useMemo(() => {
    if (isPumpRunning) return liveOutput;
    return params.retainReadingsOnStop ? liveOutput : { ...ZEROED_OUTPUT, collectionTimeSec: params.collectionTimeSec };
  }, [isPumpRunning, liveOutput, params.retainReadingsOnStop, params.collectionTimeSec]);

  // Persist to localStorage independently under STORAGE_KEY
  useEffect(() => {
    const now = new Date().toISOString();
    setLastUpdated(now);
    saveLabState({
      version: 1,
      lastUpdated: now,
      params,
      trials,
      completedSteps,
      inspectedComponents,
      studentInfo,
      conclusion,
      sessions,
    });
  }, [params, trials, completedSteps, inspectedComponents, studentInfo, conclusion, sessions]);

  const handleSelectComponent = (id: string) => {
    if (!id) {
      setSelectedComponentId(null);
      return;
    }
    setSelectedComponentId(id);
    setInspectedComponents((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const handleChangeParams = (patch: Partial<SimulationParams>) => {
    setParams((prev) => ({ ...prev, ...patch }));
  };

  const handleRecordTrialFromSim = (collectedVolL: number, elapsedSec: number) => {
    const input: TrialInput = {
      rpm: liveOutput.rpm,
      suctionPressureBar: liveOutput.suctionPressureBar,
      deliveryPressureBar: liveOutput.deliveryPressureBar,
      displacementCm3: liveOutput.displacementCm3,
      collectedVolumeL: collectedVolL,
      collectionTimeSec: elapsedSec,
      torqueNm: liveOutput.torqueNm,
      torqueMode: liveOutput.torqueMode,
      leakageCoeffLpmPerBar: params.leakageCoeffLpmPerBar,
      isSample: false,
    };
    setTrials((prev) => {
      const next = [...prev, buildTrialRecord(input, prev.length + 1)];
      return next;
    });
    // Auto-check recording step in procedure
    setCompletedSteps((prev) => (prev.includes(6) ? prev : [...prev, 6]));
  };

  const handleAddTrial = (input: TrialInput) => {
    setTrials((prev) => [...prev, buildTrialRecord(input, prev.length + 1)]);
  };

  const handleUpdateTrial = (id: string, input: TrialInput) => {
    setTrials((prev) =>
      prev.map((t) =>
        t.id === id ? buildTrialRecord(input, t.trialNumber, t.id, t.timestamp) : t
      )
    );
  };

  const handleDeleteTrial = (id: string) => {
    setTrials((prev) =>
      prev
        .filter((t) => t.id !== id)
        .map((t, idx) => ({ ...t, trialNumber: idx + 1 }))
    );
    if (selectedCalcTrialId === id) {
      setSelectedCalcTrialId('live');
    }
  };

  const handleLoadSampleData = () => {
    const sampleRecords = SAMPLE_SIMULATION_TRIALS.map((inp, idx) =>
      buildTrialRecord(inp, idx + 1)
    );
    setTrials(sampleRecords);
  };

  const handleResetTrials = () => {
    setTrials([]);
    setSelectedCalcTrialId('live');
  };

  const handleResetExperiment = () => {
    setIsPumpRunning(false);
    setParams(DEFAULT_PARAMS);
    setSelectedComponentId(null);
  };

  const handleNewTrialPreset = () => {
    setParams((prev) => ({
      ...prev,
      deliveryPressureBar: Math.min(8, Number((prev.deliveryPressureBar + 1).toFixed(1))),
    }));
  };

  const handleToggleStep = (stepNum: number) => {
    setCompletedSteps((prev) =>
      prev.includes(stepNum) ? prev.filter((s) => s !== stepNum) : [...prev, stepNum].sort((a, b) => a - b)
    );
  };

  const handleSaveSession = (label: string) => {
    if (trials.length === 0) return;
    const avg = computeLabAverages(trials);
    const snapshot: SavedSession = {
      id: `sess-${Date.now()}`,
      savedAt: new Date().toISOString(),
      label,
      trialCount: trials.length,
      trials: [...trials],
      avgOverallEffPct: avg?.avgOverallEffPct ?? 0,
      avgVolEffPct: avg?.avgVolEffPct ?? 0,
      conclusion,
    };
    setSessions((prev) => [snapshot, ...prev]);
  };

  const handleLoadSession = (session: SavedSession) => {
    setTrials(session.trials);
    if (session.conclusion) setConclusion(session.conclusion);
    setActiveSection('observations');
  };

  const handleDeleteSession = (id: string) => {
    setSessions((prev) => prev.filter((s) => s.id !== id));
  };

  const handleClearAllData = () => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    setIsPumpRunning(false);
    setParams(DEFAULT_PARAMS);
    setTrials([]);
    setCompletedSteps([]);
    setInspectedComponents([]);
    setSelectedComponentId(null);
    setSelectedCalcTrialId('live');
    setStudentInfo(DEFAULT_STUDENT_INFO);
    setConclusion('');
    setSessions([]);
  };

  const completionPct = Math.round(
    (completedSteps.length / PROCEDURE_STEPS.length) * 100
  );

  const defaultTrialInput: TrialInput = {
    rpm: liveOutput.rpm,
    suctionPressureBar: liveOutput.suctionPressureBar,
    deliveryPressureBar: liveOutput.deliveryPressureBar,
    displacementCm3: liveOutput.displacementCm3,
    collectedVolumeL: Number(liveOutput.collectedVolumeL.toFixed(3)),
    collectionTimeSec: liveOutput.collectionTimeSec,
    torqueNm: Number(liveOutput.torqueNm.toFixed(3)),
    torqueMode: liveOutput.torqueMode,
    leakageCoeffLpmPerBar: params.leakageCoeffLpmPerBar,
  };

  const handleSelectSection = (id: NavSectionId) => {
    setActiveSection(id);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  return (
    <div className="min-h-screen flex bg-[#F4F7FA] text-slate-900">
      <Sidebar
        activeSection={activeSection}
        onSelect={handleSelectSection}
        trialCount={trials.length}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Clean sticky single-row top bar */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200 px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-1.5 -ml-1.5 rounded-lg text-navy-900 hover:bg-slate-100 cursor-pointer shrink-0"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h2 className="text-sm sm:text-base font-bold text-navy-900 truncate whitespace-nowrap">
              {SECTION_TITLES[activeSection]}
            </h2>
          </div>

          <div className="flex items-center gap-4 shrink-0 text-xs text-slate-600">
            <span className="hidden md:inline whitespace-nowrap">
              Hydraulics Engineering Laboratory
            </span>
            <button
              type="button"
              onClick={() => {
                if (activeSection === 'simulation') {
                  setIsPumpRunning((prev) => !prev);
                } else {
                  handleSelectSection('simulation');
                }
              }}
              className={`px-3 py-1.5 rounded-lg text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                activeSection === 'simulation' && isPumpRunning
                  ? 'bg-teal-600 hover:bg-teal-700'
                  : 'bg-navy-900 hover:bg-navy-800'
              }`}
            >
              {activeSection === 'simulation'
                ? isPumpRunning
                  ? 'Stop Pump'
                  : 'Start Pump'
                : 'Open Simulator'}
            </button>
          </div>
        </header>

        {/* Active View Content */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-[1380px] w-full mx-auto print-full-width">
          {activeSection === 'dashboard' && (
            <DashboardView
              trials={trials}
              liveOutput={liveOutput}
              isPumpRunning={isPumpRunning}
              completionPct={completionPct}
              completedStepsCount={completedSteps.length}
              inspectedCount={inspectedComponents.length}
              onNavigate={handleSelectSection}
              onStartExperiment={() => {
                setIsPumpRunning(true);
                handleSelectSection('simulation');
              }}
            />
          )}

          {activeSection === 'introduction' && (
            <IntroductionView onNavigate={handleSelectSection} />
          )}

          {activeSection === 'objectives' && (
            <ObjectivesView onNavigate={handleSelectSection} />
          )}

          {activeSection === 'theory' && <TheoryView />}

          {activeSection === 'apparatus' && (
            <ApparatusView
              liveOutput={liveOutput}
              isPumpRunning={isPumpRunning}
              selectedComponentId={selectedComponentId}
              onSelectComponent={handleSelectComponent}
              inspectedComponents={inspectedComponents}
            />
          )}

          {activeSection === 'procedure' && (
            <ProcedureView
              completedSteps={completedSteps}
              onToggleStep={handleToggleStep}
              onNavigate={handleSelectSection}
            />
          )}

          {activeSection === 'simulation' && (
            <SimulationView
              params={params}
              output={liveOutput}
              displayedOutput={displayedOutput}
              isRunning={isPumpRunning}
              selectedComponentId={selectedComponentId}
              onSelectComponent={handleSelectComponent}
              onChangeParams={handleChangeParams}
              onStart={() => setIsPumpRunning(true)}
              onStop={() => setIsPumpRunning(false)}
              onReset={handleResetExperiment}
              onRecordTrial={handleRecordTrialFromSim}
              onNewTrial={handleNewTrialPreset}
              onNavigate={handleSelectSection}
              trialCount={trials.length}
            />
          )}

          {activeSection === 'observations' && (
            <ObservationTableView
              trials={trials}
              defaultInput={defaultTrialInput}
              onAddTrial={handleAddTrial}
              onUpdateTrial={handleUpdateTrial}
              onDeleteTrial={handleDeleteTrial}
              onLoadSampleData={handleLoadSampleData}
              onResetTrials={handleResetTrials}
              onSelectForCalculation={(id) => {
                setSelectedCalcTrialId(id);
                handleSelectSection('calculations');
              }}
            />
          )}

          {activeSection === 'calculations' && (
            <CalculationsView
              trials={trials}
              liveOutput={liveOutput}
              selectedTrialId={selectedCalcTrialId}
              onSelectTrialId={setSelectedCalcTrialId}
            />
          )}

          {activeSection === 'graphs' && (
            <GraphsView trials={trials} onLoadSampleData={handleLoadSampleData} />
          )}

          {activeSection === 'results' && (
            <ResultsConclusionView
              trials={trials}
              conclusion={conclusion}
              onChangeConclusion={setConclusion}
              onNavigate={handleSelectSection}
            />
          )}

          {activeSection === 'viva' && <VivaView />}

          {activeSection === 'history' && (
            <HistoryView
              trials={trials}
              sessions={sessions}
              lastUpdated={lastUpdated}
              onSaveSession={handleSaveSession}
              onLoadSession={handleLoadSession}
              onDeleteSession={handleDeleteSession}
              onClearAllData={handleClearAllData}
              onContinueExperiment={() => handleSelectSection('simulation')}
            />
          )}

          {activeSection === 'report' && (
            <LabReportView
              studentInfo={studentInfo}
              onChangeStudentInfo={(patch) =>
                setStudentInfo((prev) => ({ ...prev, ...patch }))
              }
              trials={trials}
              conclusion={conclusion}
              onChangeConclusion={setConclusion}
              onLoadSampleData={handleLoadSampleData}
            />
          )}

          {activeSection === 'resources' && <ResourcesSafetyView />}

          {activeSection === 'about' && <AboutLabView />}
        </main>
      </div>
    </div>
  );
}
