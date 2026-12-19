import React, { useState } from 'react';
import {
  CheckCircle2,
  Circle,
  ArrowRight,
  ShieldAlert,
  BookOpen,
  Wrench,
} from 'lucide-react';
import { NavSectionId, SimulationOutput } from '../types/lab';
import {
  APPARATUS_COMPONENTS,
  LEARNING_OBJECTIVES,
  PROCEDURE_STEPS,
  SAFETY_INSTRUCTIONS,
} from '../data/labContent';
import { GearPumpSchematic } from './GearPumpSchematic';

/* ======================== INTRODUCTION ======================== */
export const IntroductionView: React.FC<{ onNavigate: (id: NavSectionId) => void }> = ({
  onNavigate,
}) => {
  const concepts = [
    {
      title: 'Positive Displacement Pumping',
      body: 'Delivers a nearly fixed geometric volume of liquid per shaft revolution by physically trapping fluid pockets inside moving cavities rather than imparting kinetic energy with an impeller.',
    },
    {
      title: 'Gear Rotation & Suction Formation',
      body: 'One gear is keyed to the driving shaft and meshes with the driven gear. As teeth separate (unmesh) on the inlet side, cavity volume expands and lowers pressure below atmospheric pressure, drawing liquid in.',
    },
    {
      title: 'Fluid Transportation & Delivery Pressure',
      body: 'Trapped liquid is carried inside the tooth spaces around the outer periphery between the gears and the casing wall. When teeth re-mesh on the outlet side, fluid is forced out against the delivery system resistance.',
    },
    {
      title: 'Internal Leakage, Slip & Volumetric Efficiency',
      body: 'Because tiny radial, axial, and meshing clearances must exist for rotation, high-pressure discharge fluid leaks back toward the suction side. This leakage is called pump slip and directly reduces volumetric efficiency.',
    },
  ];

  return (
    <div className="space-y-6">
      <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-4">
        <div className="text-xs font-medium text-teal-700">Experiment Introduction</div>
        <h2 className="text-2xl font-bold text-navy-900">Characteristics of External Gear Pump</h2>
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-5 space-y-1.5">
          <div className="text-xs font-semibold text-navy-900">Aim</div>
          <p className="text-sm leading-relaxed text-slate-700">
            To study the characteristics and performance of a gear pump by determining its discharge,
            volumetric efficiency, hydraulic power, and overall efficiency under different operating
            conditions.
          </p>
        </div>

        <div className="space-y-3 text-sm leading-relaxed text-slate-700 max-w-4xl">
          <p>
            A gear pump is a positive displacement rotary pump used to transfer fluids through the
            meshing action of rotating gears. It consists of two meshing gears enclosed within a
            closely fitted casing: one gear is connected to the driving shaft, while the other
            rotates in the opposite direction through tooth meshing.
          </p>
          <p>
            As the gears rotate, fluid enters through the suction port and becomes trapped between
            the gear teeth and the inner casing wall. The fluid is transported around the outer
            periphery of both gears and delivered through the discharge port. The closely meshing
            teeth along the centerline form a continuous seal that prevents fluid from returning
            directly through the center of the pump.
          </p>
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {concepts.map((c, idx) => (
          <article key={c.title} className="bg-white border border-slate-200 rounded-xl p-6 space-y-2">
            <div className="text-xs font-mono text-teal-700 font-semibold">0{idx + 1}</div>
            <h3 className="text-base font-bold text-navy-900">{c.title}</h3>
            <p className="text-sm leading-relaxed text-slate-600">{c.body}</p>
          </article>
        ))}
      </section>

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => onNavigate('objectives')}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-navy-900 text-white text-sm font-semibold hover:bg-navy-800 cursor-pointer"
        >
          Learning Objectives
          <ArrowRight className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => onNavigate('simulation')}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-teal-600 text-teal-700 text-sm font-semibold hover:bg-teal-50 cursor-pointer"
        >
          Open Interactive Simulation
        </button>
      </div>
    </div>
  );
};

/* ======================== OBJECTIVES ======================== */
export const ObjectivesView: React.FC<{ onNavigate: (id: NavSectionId) => void }> = ({
  onNavigate,
}) => (
  <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
    <div>
      <div className="text-xs font-medium text-teal-700">Learning Outcomes</div>
      <h2 className="text-2xl font-bold text-navy-900 mt-1">Learning Objectives</h2>
      <p className="text-sm text-slate-600 mt-1">
        After completing this virtual laboratory experiment, students should be able to:
      </p>
    </div>

    <ol className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
      {LEARNING_OBJECTIVES.map((obj, idx) => (
        <li
          key={idx}
          className="flex items-start gap-3 p-4 rounded-lg bg-slate-50 border border-slate-200"
        >
          <span className="font-mono text-xs font-bold text-teal-700 mt-0.5 shrink-0">
            {String(idx + 1).padStart(2, '0')}.
          </span>
          <span className="text-sm text-navy-900 leading-snug">{obj}</span>
        </li>
      ))}
    </ol>

    <div className="pt-2">
      <button
        type="button"
        onClick={() => onNavigate('theory')}
        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-navy-900 text-white text-sm font-semibold hover:bg-navy-800 cursor-pointer"
      >
        Proceed to Theory &amp; Equations
        <ArrowRight className="w-4 h-4" />
      </button>
    </div>
  </div>
);

/* ======================== THEORY ======================== */
export const TheoryView: React.FC = () => {
  const equations = [
    {
      num: '6.1',
      title: 'Theoretical Discharge',
      formula: 'Qth = Vd × N  =  Vd × (RPM / 60)',
      vars: 'Vd = displacement per revolution (m³/rev), N = rotational speed (rev/s)',
      unit: 'm³/s (or L/min)',
      meaning:
        'Represents the ideal volumetric flow rate swept by the gear tooth pockets assuming zero clearance leakage.',
    },
    {
      num: '6.2',
      title: 'Actual Discharge',
      formula: 'Qact = Volume collected / Time',
      vars: 'Volume = water collected in measuring tank (m³), Time = collection interval (s)',
      unit: 'm³/s (or L/min)',
      meaning:
        'The experimentally measured net flow delivered at the outlet port; always less than Qth in real operation due to slip.',
    },
    {
      num: '6.3',
      title: 'Pump Slip & Percentage Slip',
      formula: 'Slip = Qth − Qact   |   % Slip = ((Qth − Qact) / Qth) × 100',
      vars: 'Qth, Qact in consistent flow units',
      unit: 'm³/s or L/min (%)',
      meaning:
        'Quantifies internal backflow from delivery to suction across radial, axial, and tooth-mesh clearances.',
    },
    {
      num: '6.4',
      title: 'Volumetric Efficiency',
      formula: 'ηv = (Qact / Qth) × 100',
      vars: 'ηv = volumetric efficiency (%)',
      unit: '%',
      meaning:
        'Measures how effectively the pump retains displaced fluid against pressure-driven internal leakage.',
    },
    {
      num: '6.5',
      title: 'Hydraulic Output Power',
      formula: 'Ph = ΔP × Qact',
      vars: 'ΔP = Pd − Ps across pump (Pa), Qact = actual discharge (m³/s)',
      unit: 'W (J/s)',
      meaning:
        'Useful rate of hydraulic energy transferred by the pump to the fluid stream.',
    },
    {
      num: '6.6',
      title: 'Shaft Input Power',
      formula: 'Pshaft = (2π × N × T) / 60',
      vars: 'N = pump speed (RPM), T = shaft torque (N·m)',
      unit: 'W (J/s)',
      meaning:
        'Mechanical power supplied by the electric motor to the driving shaft. Note: when torque is not measured directly by a dynamometer, the simulation uses a clearly labeled model-derived torque estimate.',
    },
    {
      num: '6.7',
      title: 'Overall Efficiency',
      formula: 'ηoverall = (Ph / Pshaft) × 100',
      vars: 'Ph = hydraulic output power (W), Pshaft = shaft input power (W)',
      unit: '%',
      meaning:
        'Combined measure of volumetric efficiency (slip losses) and mechanical efficiency (bearing, seal, and viscous drag losses).',
    },
  ];

  return (
    <div className="space-y-6">
      <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-3">
        <div className="text-xs font-medium text-teal-700">Scientific Principles</div>
        <h2 className="text-2xl font-bold text-navy-900">Theory &amp; Mathematical Equations</h2>
        <p className="text-sm leading-relaxed text-slate-700 max-w-4xl">
          All internal calculations in this virtual laboratory are executed in consistent SI units
          (m³/s, m³/rev, Pa, N·m, s, W) and converted to laboratory display units (L/min, cm³/rev,
          bar, L) only at presentation.
        </p>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {equations.map((eq) => (
          <article key={eq.num} className="bg-white border border-slate-200 rounded-xl p-5 space-y-2.5">
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="text-sm font-bold text-navy-900">
                {eq.num} {eq.title}
              </h3>
              <span className="text-xs font-mono text-slate-500">{eq.unit}</span>
            </div>
            <div className="bg-navy-950 text-teal-300 font-mono text-sm px-4 py-3 rounded-lg overflow-x-auto whitespace-nowrap">
              {eq.formula}
            </div>
            <p className="text-xs font-mono text-slate-600">{eq.vars}</p>
            <p className="text-xs leading-relaxed text-slate-700">{eq.meaning}</p>
          </article>
        ))}

        {/* 6.8 Unit Conversions & Model Assumptions */}
        <article className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
          <h3 className="text-sm font-bold text-navy-900">6.8 Unit Conversions</h3>
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 font-mono text-xs text-navy-900 space-y-1.5">
            <div>1 bar = 100,000 Pa (10⁵ N/m²)</div>
            <div>1 litre = 0.001 m³ (10⁻³ m³)</div>
            <div>1 cm³/rev = 1 × 10⁻⁶ m³/rev</div>
            <div>1 L/min = 1.6667 × 10⁻⁵ m³/s</div>
          </div>
          <p className="text-xs leading-relaxed text-slate-600">
            <strong>Simplified Simulation Assumptions:</strong> Internal leakage is modeled as a
            linear function of pressure difference (<span className="font-mono">Qleak = Cleak × ΔP</span>),
            fluid viscosity is treated as constant (no thermal thinning), and shaft torque in
            Model-Derived mode assumes a constant mechanical efficiency plus fixed seal/bearing
            friction (0.25 N·m).
          </p>
        </article>
      </div>
    </div>
  );
};

/* ======================== APPARATUS ======================== */
export const ApparatusView: React.FC<{
  liveOutput: SimulationOutput;
  isPumpRunning: boolean;
  selectedComponentId: string | null;
  onSelectComponent: (id: string) => void;
  inspectedComponents: string[];
}> = ({
  liveOutput,
  isPumpRunning,
  selectedComponentId,
  onSelectComponent,
  inspectedComponents,
}) => {
  const [rigImgFailed, setRigImgFailed] = useState(false);

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-7 space-y-2.5">
          <div className="text-xs font-medium text-teal-700">Interactive Rig Explorer</div>
          <h2 className="text-2xl font-bold text-navy-900">Apparatus &amp; Test Rig Components</h2>
          <p className="text-sm leading-relaxed text-slate-600">
            Explore all 16 major components of an external gear pump hydraulic test rig. Click any
            component in the interactive schematic below or choose it from the directory to review
            its function, working principle, and engineering significance.
          </p>
          <p className="text-xs font-mono text-slate-500 tabular-nums">
            Components inspected: {inspectedComponents.length} / {APPARATUS_COMPONENTS.length}
          </p>
        </div>
        <div className="lg:col-span-5 bg-slate-50 border border-slate-200 rounded-lg overflow-hidden min-h-[180px] flex items-center justify-center">
          {!rigImgFailed ? (
            <img
              src="/src/assets/images/hydraulic_rig_bench_1797671410379.jpg"
              alt="Isometric illustration of a laboratory external gear pump test rig bench with motor, gauges, pipes, and measuring tank"
              referrerPolicy="no-referrer"
              onError={() => setRigImgFailed(true)}
              className="w-full h-full object-cover max-h-[220px]"
            />
          ) : (
            <div className="p-6 text-center text-slate-500">
              <Wrench className="w-8 h-8 mx-auto mb-2 text-teal-700" />
              <div className="text-xs font-semibold text-navy-900">Gear Pump Test Rig Bench</div>
            </div>
          )}
        </div>
      </div>

      {/* Interactive clickable schematic */}
      <GearPumpSchematic
        output={liveOutput}
        isRunning={isPumpRunning}
        tankFillPct={48}
        selectedComponentId={selectedComponentId}
        onSelectComponent={onSelectComponent}
      />

      {/* Full 16-component clickable directory */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {APPARATUS_COMPONENTS.map((comp) => {
          const isSelected = selectedComponentId === comp.id;
          const isInspected = inspectedComponents.includes(comp.id);
          return (
            <button
              key={comp.id}
              type="button"
              onClick={() => onSelectComponent(comp.id)}
              className={`text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                isSelected
                  ? 'bg-teal-50/70 border-teal-500'
                  : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-mono font-semibold text-teal-700">
                  {String(comp.number).padStart(2, '0')}
                </span>
                <span className="text-[11px] text-slate-500">
                  {isInspected ? 'Inspected' : comp.category}
                </span>
              </div>
              <div className="text-sm font-bold text-navy-900 mt-1.5 leading-snug">
                {comp.name}
              </div>
              <p className="text-xs text-slate-600 mt-1 line-clamp-2">{comp.function}</p>
            </button>
          );
        })}
      </div>
    </div>
  );
};

/* ======================== PROCEDURE ======================== */
export const ProcedureView: React.FC<{
  completedSteps: number[];
  onToggleStep: (stepNum: number) => void;
  onNavigate: (id: NavSectionId) => void;
}> = ({ completedSteps, onToggleStep, onNavigate }) => {
  const pct = Math.round((completedSteps.length / PROCEDURE_STEPS.length) * 100);

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-navy-900">Experimental Procedure</h2>
          <p className="text-sm text-slate-600 mt-0.5">
            Follow these 12 guided steps to complete the gear pump performance study. Check off each
            step as you finish it.
          </p>
        </div>
        <div className="text-right">
          <div className="text-2xl font-mono font-bold text-teal-700 tabular-nums">{pct}%</div>
          <div className="text-xs text-slate-500 tabular-nums">
            {completedSteps.length} / {PROCEDURE_STEPS.length} completed
          </div>
        </div>
      </div>

      <div className="space-y-3">
        {PROCEDURE_STEPS.map((step) => {
          const done = completedSteps.includes(step.number);
          return (
            <div
              key={step.number}
              className={`bg-white border rounded-xl p-5 transition-colors ${
                done ? 'border-teal-300 bg-teal-50/20' : 'border-slate-200'
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <button
                  type="button"
                  onClick={() => onToggleStep(step.number)}
                  className="flex items-start gap-3 text-left flex-1 cursor-pointer"
                >
                  {done ? (
                    <CheckCircle2 className="w-5 h-5 text-teal-600 shrink-0 mt-0.5" />
                  ) : (
                    <Circle className="w-5 h-5 text-slate-300 shrink-0 mt-0.5" />
                  )}
                  <div className="space-y-1.5">
                    <h3
                      className={`text-sm sm:text-base font-bold ${
                        done ? 'text-teal-900' : 'text-navy-900'
                      }`}
                    >
                      Step {step.number} — {step.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600">{step.summary}</p>
                    <ul className="space-y-1 pt-1 text-xs text-slate-600 list-disc list-inside">
                      {step.details.map((d, i) => (
                        <li key={i}>{d}</li>
                      ))}
                    </ul>
                  </div>
                </button>
                {step.targetSection && (
                  <button
                    type="button"
                    onClick={() => onNavigate(step.targetSection!)}
                    className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-navy-900 hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Open
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ======================== LEARNING RESOURCES & SAFETY ======================== */
export const ResourcesSafetyView: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-2">
        <div className="inline-flex items-center gap-1.5 text-xs font-medium text-teal-700">
          <BookOpen className="w-3.5 h-3.5" />
          Reference Material &amp; Laboratory Safety
        </div>
        <h2 className="text-2xl font-bold text-navy-900">Learning Resources &amp; Safety Instructions</h2>
        <p className="text-sm text-slate-600 max-w-3xl">
          Background reading on positive displacement pump families, external vs. internal gear
          pumps, practical applications, experimental precautions, and mandatory physical lab safety
          rules.
        </p>
      </div>

      {/* Comparison: External vs Internal Gear Pump */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h3 className="text-base font-bold text-navy-900">External vs. Internal Gear Pump</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-navy-900">
                <th className="py-3 px-4 font-semibold">Characteristic</th>
                <th className="py-3 px-4 font-semibold">External Gear Pump</th>
                <th className="py-3 px-4 font-semibold">Internal Gear Pump</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-slate-700">
              <tr>
                <td className="py-3 px-4 font-semibold text-navy-900">Gear Arrangement</td>
                <td className="py-3 px-4">Two identical external gears meshing side by side</td>
                <td className="py-3 px-4">Smaller inner rotor inside a larger outer gear with crescent seal</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-semibold text-navy-900">Pressure Capability</td>
                <td className="py-3 px-4">High operating pressures (compact rigid shafts)</td>
                <td className="py-3 px-4">Low to moderate pressures</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-semibold text-navy-900">Fluid Viscosity</td>
                <td className="py-3 px-4">Clean light to medium viscous oils &amp; hydraulic fluids</td>
                <td className="py-3 px-4">Excellent for very high viscosity liquids &amp; gentle shear</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-semibold text-navy-900">Flow Pulsation &amp; Noise</td>
                <td className="py-3 px-4">Low pulsation; moderate noise at high RPM</td>
                <td className="py-3 px-4">Very smooth flow and quieter operation</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Topics grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {[
          {
            title: 'Types of Positive Displacement Pumps',
            text: 'Reciprocating pumps (piston, plunger, diaphragm) and rotary pumps (external/internal gear, vane, screw, lobe, peristaltic). All displace fixed volumes per cycle.',
          },
          {
            title: 'Pump Efficiency Breakdown',
            text: 'Overall efficiency ηoverall = ηv × ηm. Volumetric efficiency captures internal leakage slip, while mechanical efficiency captures bearing, seal, and viscous fluid friction.',
          },
          {
            title: 'Practical Engineering Applications',
            text: 'Hydraulic power units, engine lubrication systems, oil circulation, fuel transfer, construction excavators/loaders, and metered industrial chemical transfer.',
          },
          {
            title: 'Advantages & Limitations',
            text: 'Compact, self-priming, steady discharge, high pressure tolerance. Sensitive to abrasive grit (wear increases slip), fixed displacement, requires a pressure relief valve.',
          },
          {
            title: 'Common Experimental Errors',
            text: 'Air trapped in suction line, stopwatch reaction lag on tank readings, parallax error on Bourdon gauges, and failing to wait for pressure stabilization.',
          },
          {
            title: 'Instrument Reading Precautions',
            text: 'Zero-check pressure gauges before starting, read piezometer meniscus at eye level, keep collection time ≥ 10 s for better precision, and repeat doubtful trials.',
          },
        ].map((card) => (
          <article key={card.title} className="bg-white border border-slate-200 rounded-xl p-5 space-y-2">
            <h3 className="text-sm font-bold text-navy-900">{card.title}</h3>
            <p className="text-xs leading-relaxed text-slate-600">{card.text}</p>
          </article>
        ))}
      </section>

      {/* Dedicated Safety Instructions */}
      <section className="bg-white border border-amber-300 rounded-xl p-6 space-y-4">
        <div className="flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
          <div>
            <h3 className="text-base font-bold text-navy-900">
              Laboratory Safety Instructions (For Physical Laboratory Work)
            </h3>
            <p className="text-xs text-slate-600 mt-0.5">
              These are educational safety guidelines applicable when operating a real external gear
              pump test rig in a Civil / Hydraulics Engineering laboratory.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {SAFETY_INSTRUCTIONS.map((item, idx) => (
            <div key={item.title} className="bg-amber-50/50 border border-amber-200 rounded-lg p-4 space-y-1">
              <div className="text-xs font-bold text-amber-950">
                {idx + 1}. {item.title}
              </div>
              <p className="text-xs leading-relaxed text-amber-900/90">{item.detail}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

/* ======================== ABOUT ======================== */
export const AboutLabView: React.FC = () => (
  <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6 max-w-4xl">
    <div className="space-y-2">
      <div className="text-xs font-medium text-teal-700">About Virtual Laboratory</div>
      <h2 className="text-2xl font-bold text-navy-900">
        Civil &amp; Hydraulics Engineering Virtual Laboratory
      </h2>
      <p className="text-sm leading-relaxed text-slate-700">
        This interactive browser-based laboratory is designed for undergraduate and diploma Civil
        Engineering students studying positive displacement hydraulic machinery. It runs completely
        in the browser with no external backend or paid API required, persisting experimental trials
        and report drafts locally in browser storage.
      </p>
    </div>

    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
      <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-1">
        <div className="font-semibold text-navy-900">Academic Scope</div>
        <p className="text-slate-600">
          Department: Civil Engineering · Laboratory: Hydraulics Engineering · Experiment:
          Characteristics of External Gear Pump
        </p>
      </div>
      <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-1">
        <div className="font-semibold text-navy-900">Data Persistence</div>
        <p className="text-slate-600">
          Saved locally under key <span className="font-mono">ce_hydraulics_gear_pump_v1</span>,
          kept independent from other laboratory modules.
        </p>
      </div>
      <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-1 sm:col-span-2">
        <div className="font-semibold text-navy-900">Scientific Model Note</div>
        <p className="text-slate-600 leading-relaxed">
          All discharge, slip, volumetric efficiency, hydraulic power, shaft power, and overall
          efficiency formulas follow standard fluid machinery textbook equations in SI units.
          Internal leakage uses a simplified configurable laminar slip coefficient (Qleak = Cleak ×
          ΔP) for instructional clarity. Torque calculations clearly distinguish between
          model-derived estimates and independently entered measured torque readings.
        </p>
      </div>
    </div>
  </div>
);
