import React, { useMemo } from 'react';
import { Printer } from 'lucide-react';
import { StudentInfo, TrialRecord } from '../types/lab';
import {
  APPARATUS_COMPONENTS,
  LEARNING_OBJECTIVES,
  PROCEDURE_STEPS,
  VIVA_QUESTIONS,
} from '../data/labContent';
import { computeLabAverages, generateSuggestedConclusion } from '../utils/hydraulics';
import { GraphsView } from './GraphsView';

interface LabReportViewProps {
  studentInfo: StudentInfo;
  onChangeStudentInfo: (patch: Partial<StudentInfo>) => void;
  trials: TrialRecord[];
  conclusion: string;
  onChangeConclusion: (val: string) => void;
  onLoadSampleData: () => void;
}

export const LabReportView: React.FC<LabReportViewProps> = ({
  studentInfo,
  onChangeStudentInfo,
  trials,
  conclusion,
  onChangeConclusion,
  onLoadSampleData,
}) => {
  const avg = useMemo(() => computeLabAverages(trials), [trials]);
  const sampleTrial = trials.length > 0 ? trials[0] : null;
  const displayConclusion = conclusion.trim() || generateSuggestedConclusion(trials);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Editable controls bar (hidden when printing) */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4 no-print">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-navy-900">Student Lab Report Generator</h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Fill in your student details below, then use your browser&apos;s Print to PDF dialog to
              save a formatted A4 academic report.
            </p>
          </div>
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-navy-900 hover:bg-navy-800 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
          >
            <Printer className="w-4 h-4 text-teal-400" />
            Print / Save as PDF
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs pt-2 border-t border-slate-100">
          <label className="space-y-1">
            <span className="font-semibold text-navy-900">Student Name</span>
            <input
              type="text"
              value={studentInfo.studentName}
              onChange={(e) => onChangeStudentInfo({ studentName: e.target.value })}
              placeholder="Enter full name"
              className="w-full px-2.5 py-1.5 border border-slate-300 rounded-md"
            />
          </label>
          <label className="space-y-1">
            <span className="font-semibold text-navy-900">Register Number</span>
            <input
              type="text"
              value={studentInfo.registerNumber}
              onChange={(e) => onChangeStudentInfo({ registerNumber: e.target.value })}
              placeholder="e.g., CE2026-014"
              className="w-full px-2.5 py-1.5 border border-slate-300 rounded-md font-mono"
            />
          </label>
          <label className="space-y-1">
            <span className="font-semibold text-navy-900">Date of Experiment</span>
            <input
              type="date"
              value={studentInfo.dateOfExperiment}
              onChange={(e) => onChangeStudentInfo({ dateOfExperiment: e.target.value })}
              className="w-full px-2.5 py-1.5 border border-slate-300 rounded-md font-mono"
            />
          </label>
          <label className="space-y-1">
            <span className="font-semibold text-navy-900">Department</span>
            <input
              type="text"
              value={studentInfo.department}
              onChange={(e) => onChangeStudentInfo({ department: e.target.value })}
              className="w-full px-2.5 py-1.5 border border-slate-300 rounded-md"
            />
          </label>
          <label className="space-y-1">
            <span className="font-semibold text-navy-900">Institution</span>
            <input
              type="text"
              value={studentInfo.institution}
              onChange={(e) => onChangeStudentInfo({ institution: e.target.value })}
              placeholder="College / University name"
              className="w-full px-2.5 py-1.5 border border-slate-300 rounded-md"
            />
          </label>
          <label className="space-y-1">
            <span className="font-semibold text-navy-900">Course Name</span>
            <input
              type="text"
              value={studentInfo.courseName}
              onChange={(e) => onChangeStudentInfo({ courseName: e.target.value })}
              className="w-full px-2.5 py-1.5 border border-slate-300 rounded-md"
            />
          </label>
        </div>
      </div>

      {/* Printable Academic Report Document */}
      <article className="bg-white border border-slate-200 rounded-xl p-6 sm:p-10 space-y-7 text-slate-900 print-flat print-full-width">
        {/* Report Title Header */}
        <header className="border-b-2 border-navy-900 pb-4 flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-teal-700">
              {studentInfo.institution || 'Civil & Hydraulics Engineering Virtual Laboratory'}
            </p>
            <h1 className="text-2xl font-bold text-navy-900 mt-1">
              Experiment: Characteristics of External Gear Pump
            </h1>
            <p className="text-xs text-slate-600 mt-1">
              {studentInfo.department} <span aria-hidden="true">·</span> {studentInfo.courseName}
            </p>
          </div>
          <div className="text-xs font-mono text-slate-700 space-y-0.5 text-left sm:text-right">
            <div>Name: <strong>{studentInfo.studentName || '____________________'}</strong></div>
            <div>Reg. No: <strong>{studentInfo.registerNumber || '________________'}</strong></div>
            <div>Date: <strong>{studentInfo.dateOfExperiment}</strong></div>
          </div>
        </header>

        {/* 1. Aim */}
        <section className="space-y-1.5 print-avoid-break">
          <h2 className="text-sm font-bold text-navy-900 uppercase tracking-wide border-b border-slate-200 pb-1">
            1. Aim
          </h2>
          <p className="text-xs leading-relaxed">
            To study the characteristics and performance of an external gear pump by determining its
            theoretical discharge, actual discharge, slip, volumetric efficiency, hydraulic power,
            shaft input power, and overall efficiency under different operating conditions.
          </p>
        </section>

        {/* 2. Objectives */}
        <section className="space-y-1.5 print-avoid-break">
          <h2 className="text-sm font-bold text-navy-900 uppercase tracking-wide border-b border-slate-200 pb-1">
            2. Learning Objectives
          </h2>
          <ol className="text-xs leading-relaxed list-decimal list-inside grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1">
            {LEARNING_OBJECTIVES.map((obj, idx) => (
              <li key={idx}>{obj}</li>
            ))}
          </ol>
        </section>

        {/* 3. Theory */}
        <section className="space-y-2 print-avoid-break">
          <h2 className="text-sm font-bold text-navy-900 uppercase tracking-wide border-b border-slate-200 pb-1">
            3. Theory &amp; Key Equations
          </h2>
          <p className="text-xs leading-relaxed">
            An external gear pump is a positive displacement rotary pump. Unmeshing gear teeth at
            the suction port create a partial vacuum that draws fluid in; the fluid is transported
            around the outer casing periphery inside the tooth pockets and expelled at the delivery
            port as the teeth re-mesh.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 font-mono text-[11px] bg-slate-50 border border-slate-200 rounded-lg p-3">
            <div>Qth = Vd × (RPM / 60)</div>
            <div>Qact = Volume / Time</div>
            <div>Slip = Qth − Qact</div>
            <div>ηv = (Qact / Qth) × 100%</div>
            <div>Ph = ΔP × Qact (W)</div>
            <div>Pshaft = 2πNT / 60 (W)</div>
            <div>ηoverall = (Ph / Pshaft) × 100%</div>
            <div>1 bar = 100,000 Pa · 1 L = 0.001 m³</div>
          </div>
        </section>

        {/* 4. Apparatus */}
        <section className="space-y-1.5 print-avoid-break">
          <h2 className="text-sm font-bold text-navy-900 uppercase tracking-wide border-b border-slate-200 pb-1">
            4. Apparatus
          </h2>
          <p className="text-xs leading-relaxed">
            {APPARATUS_COMPONENTS.map((c) => c.name).join(', ')}.
          </p>
        </section>

        {/* 5. Procedure */}
        <section className="space-y-1.5 print-avoid-break">
          <h2 className="text-sm font-bold text-navy-900 uppercase tracking-wide border-b border-slate-200 pb-1">
            5. Experimental Procedure
          </h2>
          <ol className="text-xs leading-relaxed list-decimal list-inside space-y-0.5">
            {PROCEDURE_STEPS.map((s) => (
              <li key={s.number}>
                <strong>{s.title}:</strong> {s.summary}
              </li>
            ))}
          </ol>
        </section>

        {/* 6. Observation Table */}
        <section className="space-y-2 print-break-before">
          <h2 className="text-sm font-bold text-navy-900 uppercase tracking-wide border-b border-slate-200 pb-1">
            6. Observation Table
          </h2>
          {trials.length === 0 ? (
            <p className="text-xs text-slate-600">No experimental trials recorded yet.</p>
          ) : (
            <>
              {trials.some((t) => t.isSample) && (
                <p className="text-[11px] font-semibold text-amber-800">
                  Note: Dataset includes rows marked SAMPLE SIMULATION DATA.
                </p>
              )}
              <div className="overflow-x-auto">
                <table className="w-full text-[10px] border-collapse border border-slate-300 font-mono tabular-nums">
                  <thead>
                    <tr className="bg-slate-100 text-navy-900">
                      <th className="border border-slate-300 p-1.5">Trial</th>
                      <th className="border border-slate-300 p-1.5">RPM</th>
                      <th className="border border-slate-300 p-1.5">P (bar)</th>
                      <th className="border border-slate-300 p-1.5">Vd (cm³)</th>
                      <th className="border border-slate-300 p-1.5">Vol (L)</th>
                      <th className="border border-slate-300 p-1.5">t (s)</th>
                      <th className="border border-slate-300 p-1.5">Qact</th>
                      <th className="border border-slate-300 p-1.5">Qth</th>
                      <th className="border border-slate-300 p-1.5">Slip</th>
                      <th className="border border-slate-300 p-1.5">ηv (%)</th>
                      <th className="border border-slate-300 p-1.5">T (N·m)</th>
                      <th className="border border-slate-300 p-1.5">Ph (W)</th>
                      <th className="border border-slate-300 p-1.5">Psh (W)</th>
                      <th className="border border-slate-300 p-1.5">ηov (%)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {trials.map((t) => (
                      <tr key={t.id} className="text-right">
                        <td className="border border-slate-300 p-1.5 text-center font-sans">
                          {t.trialNumber}
                          {t.isSample ? '*' : ''}
                        </td>
                        <td className="border border-slate-300 p-1.5">{t.rpm.toFixed(0)}</td>
                        <td className="border border-slate-300 p-1.5">{t.deliveryPressureBar.toFixed(2)}</td>
                        <td className="border border-slate-300 p-1.5">{t.displacementCm3.toFixed(1)}</td>
                        <td className="border border-slate-300 p-1.5">{t.collectedVolumeL.toFixed(3)}</td>
                        <td className="border border-slate-300 p-1.5">{t.collectionTimeSec.toFixed(1)}</td>
                        <td className="border border-slate-300 p-1.5">{t.actualDischargeLpm.toFixed(2)}</td>
                        <td className="border border-slate-300 p-1.5">{t.theoreticalDischargeLpm.toFixed(2)}</td>
                        <td className="border border-slate-300 p-1.5">{t.slipLpm.toFixed(2)}</td>
                        <td className="border border-slate-300 p-1.5">{t.volumetricEfficiencyPct.toFixed(1)}</td>
                        <td className="border border-slate-300 p-1.5">{t.torqueNm.toFixed(3)}</td>
                        <td className="border border-slate-300 p-1.5">{t.hydraulicPowerW.toFixed(1)}</td>
                        <td className="border border-slate-300 p-1.5">{t.shaftPowerW.toFixed(1)}</td>
                        <td className="border border-slate-300 p-1.5">{t.overallEfficiencyPct.toFixed(1)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </section>

        {/* 7. Sample Calculation */}
        <section className="space-y-1.5 print-avoid-break">
          <h2 className="text-sm font-bold text-navy-900 uppercase tracking-wide border-b border-slate-200 pb-1">
            7. Sample Calculation {sampleTrial ? `(Trial #${sampleTrial.trialNumber})` : ''}
          </h2>
          {sampleTrial ? (
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 font-mono text-[11px] space-y-1 leading-relaxed">
              <div>
                Qth = Vd × RPM / 60 = {sampleTrial.displacementCm3} × {sampleTrial.rpm} / 60 ={' '}
                {(sampleTrial.displacementCm3 * sampleTrial.rpm / 60).toFixed(2)} cm³/s ={' '}
                {sampleTrial.theoreticalDischargeLpm.toFixed(3)} L/min
              </div>
              <div>
                Qact = V / t = {sampleTrial.collectedVolumeL.toFixed(3)} L /{' '}
                {sampleTrial.collectionTimeSec} s = {sampleTrial.actualDischargeLpm.toFixed(3)} L/min
              </div>
              <div>
                Slip = Qth − Qact = {sampleTrial.slipLpm.toFixed(3)} L/min ({sampleTrial.slipPercent.toFixed(2)}%)
              </div>
              <div>
                ηv = (Qact / Qth) × 100 = {sampleTrial.volumetricEfficiencyPct.toFixed(2)}%
              </div>
              <div>
                Ph = ΔP × Qact = {(sampleTrial.deltaPBar * 100000).toFixed(0)} Pa ×{' '}
                {sampleTrial.actualDischargeM3s.toExponential(3)} m³/s ={' '}
                {sampleTrial.hydraulicPowerW.toFixed(2)} W
              </div>
              <div>
                Pshaft = 2πNT / 60 = {sampleTrial.shaftPowerW.toFixed(2)} W ({sampleTrial.torqueMode === 'model' ? 'Model-Derived' : 'Measured'})
              </div>
              <div>
                ηoverall = (Ph / Pshaft) × 100 = {sampleTrial.overallEfficiencyPct.toFixed(2)}%
              </div>
            </div>
          ) : (
            <p className="text-xs text-slate-600">Record a trial to populate the sample calculation.</p>
          )}
        </section>

        {/* 8. Performance Graphs */}
        <section className="space-y-3 print-break-before">
          <h2 className="text-sm font-bold text-navy-900 uppercase tracking-wide border-b border-slate-200 pb-1">
            8. Performance Graphs
          </h2>
          <GraphsView trials={trials} onLoadSampleData={onLoadSampleData} compactForPrint />
        </section>

        {/* 9. Results & Conclusion */}
        <section className="space-y-2.5 print-avoid-break">
          <h2 className="text-sm font-bold text-navy-900 uppercase tracking-wide border-b border-slate-200 pb-1">
            9. Results &amp; Conclusion
          </h2>
          {avg && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs font-mono">
              <div className="p-2.5 bg-slate-50 border border-slate-200 rounded">
                <span className="font-sans text-slate-500 block text-[10px]">Avg Qth</span>
                {avg.avgQThLpm.toFixed(2)} L/min
              </div>
              <div className="p-2.5 bg-slate-50 border border-slate-200 rounded">
                <span className="font-sans text-slate-500 block text-[10px]">Avg Qact</span>
                {avg.avgQActLpm.toFixed(2)} L/min
              </div>
              <div className="p-2.5 bg-slate-50 border border-slate-200 rounded">
                <span className="font-sans text-slate-500 block text-[10px]">Avg ηv</span>
                {avg.avgVolEffPct.toFixed(2)}%
              </div>
              <div className="p-2.5 bg-slate-50 border border-slate-200 rounded">
                <span className="font-sans text-slate-500 block text-[10px]">Avg ηoverall</span>
                {avg.avgOverallEffPct.toFixed(2)}%
              </div>
            </div>
          )}
          <textarea
            rows={4}
            value={displayConclusion}
            onChange={(e) => onChangeConclusion(e.target.value)}
            className="w-full p-2.5 text-xs leading-relaxed border border-slate-300 rounded-md no-print"
          />
          <p className="hidden print-only text-xs leading-relaxed">{displayConclusion}</p>
        </section>

        {/* 10. Viva Voce Reference */}
        <section className="space-y-2 print-break-before">
          <h2 className="text-sm font-bold text-navy-900 uppercase tracking-wide border-b border-slate-200 pb-1">
            10. Viva Voce Questions
          </h2>
          <ol className="text-[11px] leading-relaxed list-decimal list-inside space-y-1">
            {VIVA_QUESTIONS.map((q) => (
              <li key={q.id}>
                <strong>{q.question}</strong>
              </li>
            ))}
          </ol>
        </section>
      </article>
    </div>
  );
};
