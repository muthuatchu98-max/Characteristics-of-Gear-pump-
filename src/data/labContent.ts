import {
  ApparatusComponentInfo,
  ProcedureStep,
  TrialInput,
  VivaQuestion,
} from '../types/lab';

export const LEARNING_OBJECTIVES: string[] = [
  'Understand the working principle of an external gear pump.',
  'Identify the major components of a gear pump.',
  'Explain the suction and delivery processes.',
  'Determine theoretical and actual discharge.',
  'Calculate volumetric efficiency.',
  'Understand the effect of rotational speed on discharge.',
  'Analyse the relationship between pressure and pump performance.',
  'Calculate hydraulic power and shaft input power.',
  'Determine overall pump efficiency.',
  'Interpret the performance characteristics of a gear pump.',
];

export const APPARATUS_COMPONENTS: ApparatusComponentInfo[] = [
  {
    id: 'casing',
    number: 1,
    name: 'External Gear Pump Casing',
    category: 'Pump Core',
    function: 'Encloses the meshing gears with tight radial and axial clearances.',
    workingPrinciple:
      'Machined cast-iron or aluminum housing forming two overlapping cylindrical bores that seal around the tooth tips to trap discrete fluid pockets.',
    engineeringSignificance:
      'Tight casing clearances minimize internal slip; excessive wear increases leakage flow dramatically at high delivery pressures.',
  },
  {
    id: 'driving-gear',
    number: 2,
    name: 'Driving Gear',
    category: 'Pump Core',
    function: 'Receives mechanical power from the driving shaft and drives the meshing gear.',
    workingPrinciple:
      'Rotates clockwise (in this schematic) directly keyed to the motor shaft, carrying trapped fluid around the upper outer periphery toward discharge.',
    engineeringSignificance:
      'Tooth module, width, and number of teeth directly determine the pump displacement per revolution (Vd).',
  },
  {
    id: 'driven-gear',
    number: 3,
    name: 'Driven Gear',
    category: 'Pump Core',
    function: 'Meshes with the driving gear to prevent backflow and carry fluid around the lower side.',
    workingPrinciple:
      'Rotates counter-clockwise purely through gear meshing with the driving gear, transporting trapped fluid pockets along the lower casing wall.',
    engineeringSignificance:
      'Precision involute tooth profiles ensure continuous sealing at the mesh point so fluid cannot pass backward through the center.',
  },
  {
    id: 'driving-shaft',
    number: 4,
    name: 'Driving Shaft',
    category: 'Drive & Instrumentation',
    function: 'Transmits torque and rotational motion from the electric motor to the driving gear.',
    workingPrinciple:
      'Supported by radial bearings and sealed by a mechanical shaft seal to prevent external fluid leakage.',
    engineeringSignificance:
      'Shaft input power is directly evaluated from its rotational speed (N) and transmitted torque (T).',
  },
  {
    id: 'electric-motor',
    number: 5,
    name: 'Electric Motor',
    category: 'Drive & Instrumentation',
    function: 'Prime mover providing variable rotational speed and shaft torque.',
    workingPrinciple:
      'Converts electrical energy into mechanical rotation, controlled in the laboratory via a variable frequency drive (VFD) or speed regulator.',
    engineeringSignificance:
      'Allows testing the gear pump across a controlled speed range (300–1500 RPM) to construct constant-pressure speed curves.',
  },
  {
    id: 'suction-pipe',
    number: 6,
    name: 'Suction Pipe',
    category: 'Piping & Valves',
    function: 'Conveys fluid from the suction tank to the inlet port of the gear pump.',
    workingPrinciple:
      'Low-pressure conduit designed with short length and large diameter to minimize suction friction losses and prevent cavitation.',
    engineeringSignificance:
      'Excessive suction head loss drops inlet pressure below vapor pressure, causing aeration or cavitation damage.',
  },
  {
    id: 'suction-tank',
    number: 7,
    name: 'Suction Tank (Sump)',
    category: 'Tanks',
    function: 'Stores the working fluid supplied to the gear pump inlet.',
    workingPrinciple:
      'Open atmospheric reservoir maintaining a steady water level above the suction foot valve or intake strainer.',
    engineeringSignificance:
      'Ensures continuous, bubble-free fluid supply and receives discharged fluid back in closed-loop laboratory rigs.',
  },
  {
    id: 'delivery-pipe',
    number: 8,
    name: 'Delivery Pipe',
    category: 'Piping & Valves',
    function: 'Carries pressurized fluid from the pump outlet port to the measuring tank.',
    workingPrinciple:
      'Rigid pressure-rated piping capable of withstanding full operating pressure plus minor pressure pulsations.',
    engineeringSignificance:
      'Delivers fluid past the pressure gauge and control valves into the volumetric measuring tank.',
  },
  {
    id: 'pressure-gauge',
    number: 9,
    name: 'Pressure Gauge',
    category: 'Drive & Instrumentation',
    function: 'Measures the gauge delivery pressure (Pd) at the pump outlet.',
    workingPrinciple:
      'Bourdon tube or digital transducer deflects proportionally to static fluid pressure above atmospheric pressure.',
    engineeringSignificance:
      'Essential for calculating total pressure difference (ΔP = Pd − Ps) and hydraulic output power.',
  },
  {
    id: 'vacuum-gauge',
    number: 10,
    name: 'Vacuum Gauge',
    category: 'Drive & Instrumentation',
    function: 'Measures the sub-atmospheric suction pressure (Ps) at the pump inlet.',
    workingPrinciple:
      'Registers negative gauge pressure generated when unmeshing gear teeth create an expanding suction cavity.',
    engineeringSignificance:
      'Accounts for suction lift and inlet line friction when calculating true differential head across the pump.',
  },
  {
    id: 'flow-control-valve',
    number: 11,
    name: 'Flow Control Valve',
    category: 'Piping & Valves',
    function: 'Regulates and stabilizes fluid flow routed toward the measuring tank.',
    workingPrinciple:
      'Variable restriction orifice used to divert or throttle test flow smoothly without abrupt hydraulic shock.',
    engineeringSignificance:
      'In positive displacement rigs, flow control is paired with bypass/relief paths because blocking discharge causes dangerous pressure spikes.',
  },
  {
    id: 'pressure-control-valve',
    number: 12,
    name: 'Pressure Control Valve (Relief / Loading Valve)',
    category: 'Piping & Valves',
    function: 'Sets the desired delivery pressure and protects the pump from over-pressure.',
    workingPrinciple:
      'Spring-loaded adjustable valve that applies controlled back-pressure on the delivery line and opens to bypass fluid if pressure exceeds safe limits.',
    engineeringSignificance:
      'Mandatory safety device for every positive displacement pump installation.',
  },
  {
    id: 'measuring-tank',
    number: 13,
    name: 'Measuring Tank',
    category: 'Tanks',
    function: 'Collects a known volume of fluid over a measured interval to find actual discharge.',
    workingPrinciple:
      'Calibrated tank with cross-sectional area and piezometer/scale allowing direct reading of collected volume (V) during time (t).',
    engineeringSignificance:
      'Provides the primary empirical measurement for Qact = V / t used to compute slip and volumetric efficiency.',
  },
  {
    id: 'stop-valve',
    number: 14,
    name: 'Stop Valve (Isolating / Drain Valve)',
    category: 'Piping & Valves',
    function: 'Starts or stops collection in the measuring tank and isolates pipelines during maintenance.',
    workingPrinciple:
      'Quarter-turn ball or gate valve sealing the measuring tank drain during timed discharge collection.',
    engineeringSignificance:
      'Clean opening and closing discipline minimizes timing error in volumetric discharge readings.',
  },
  {
    id: 'rpm-indicator',
    number: 15,
    name: 'RPM Indicator (Tachometer)',
    category: 'Drive & Instrumentation',
    function: 'Displays the rotational speed (N) of the driving shaft in revolutions per minute.',
    workingPrinciple:
      'Optical or magnetic pickup counts shaft pulses per second and converts the rate directly to RPM.',
    engineeringSignificance:
      'Direct input to both theoretical discharge (Qth = Vd × N / 60) and shaft input power (2πNT / 60).',
  },
  {
    id: 'torque-indicator',
    number: 16,
    name: 'Torque Measurement Indicator',
    category: 'Drive & Instrumentation',
    function: 'Measures or reports the shaft torque (T) transmitted to the pump in N·m.',
    workingPrinciple:
      'In physical rigs, measured via a dynamometer swing-frame load cell or inline rotary torque transducer.',
    engineeringSignificance:
      'Required together with RPM to quantify shaft input power and determine overall pump efficiency.',
  },
];

export const PROCEDURE_STEPS: ProcedureStep[] = [
  {
    number: 1,
    title: 'Identify the Apparatus',
    summary: 'Inspect and locate all 16 major components of the gear pump test rig.',
    details: [
      'Locate the external gear pump casing, driving gear, driven gear, shaft, and electric motor.',
      'Identify the suction tank, suction pipe, vacuum gauge, delivery pipe, and pressure gauge.',
      'Locate the pressure control valve, flow control valve, stop valve, measuring tank, RPM indicator, and torque indicator.',
    ],
    targetSection: 'apparatus',
  },
  {
    number: 2,
    title: 'Initial Setup',
    summary: 'Verify hydraulic connections, fluid availability, and valve positions.',
    details: [
      'Ensure the pump coupling and suction/delivery pipe joints are properly secured.',
      'Verify sufficient water/fluid level inside the suction tank.',
      'Empty the measuring tank and confirm the pressure control valve is fully open (minimum load) before starting.',
    ],
    targetSection: 'simulation',
  },
  {
    number: 3,
    title: 'Set Pump Parameters',
    summary: 'Enter the geometric displacement and initial rotational speed.',
    details: [
      'Set the pump displacement (default 15 cm³/rev) matching the test rig specification.',
      'Select the starting rotational speed (e.g., 600 or 900 RPM).',
      'Set collection time (default 10 s) and review whether torque is Model-Derived or Measured Input.',
    ],
    targetSection: 'simulation',
  },
  {
    number: 4,
    title: 'Start the Pump',
    summary: 'Switch ON the pump and observe gear rotation and fluid movement.',
    details: [
      'Press Start Pump on the control deck.',
      'Confirm the driving gear rotates clockwise and the driven gear counter-clockwise.',
      'Verify fluid particles move along the outer periphery from suction to delivery—never through the center mesh.',
    ],
    targetSection: 'simulation',
  },
  {
    number: 5,
    title: 'Set Operating Pressure',
    summary: 'Adjust the delivery pressure using the pressure control valve.',
    details: [
      'Gradually increase delivery pressure (e.g., 1, 2, 4, 6 bar) without dead-heading the line.',
      'Observe the vacuum gauge and delivery pressure gauge readings stabilize.',
      'Notice how increasing ΔP increases internal leakage slip across clearances.',
    ],
    targetSection: 'simulation',
  },
  {
    number: 6,
    title: 'Record Discharge',
    summary: 'Collect delivered fluid in the measuring tank for the selected time.',
    details: [
      'Close the measuring tank drain/stop valve and run the collection timer.',
      'Read the total collected volume (in litres) corresponding to the elapsed collection time (in seconds).',
      'Verify the tank level rises faster at higher speeds and slower under heavy pressure slip.',
    ],
    targetSection: 'simulation',
  },
  {
    number: 7,
    title: 'Calculate Actual Discharge',
    summary: 'Determine empirical actual discharge Qact = Volume / Time.',
    details: [
      'Convert collected volume from litres to m³ (1 L = 0.001 m³).',
      'Divide collected volume by collection time (s) to obtain Qact in m³/s, and multiply by 60,000 for L/min.',
    ],
    targetSection: 'calculations',
  },
  {
    number: 8,
    title: 'Record Other Measurements',
    summary: 'Log rotational speed, suction pressure, delivery pressure, and shaft torque.',
    details: [
      'Click Record Reading to commit the trial to the Observation Table.',
      'Ensure measured inputs and derived calculations are clearly distinguished.',
    ],
    targetSection: 'observations',
  },
  {
    number: 9,
    title: 'Calculate Performance',
    summary: 'Evaluate theoretical discharge, slip, volumetric efficiency, powers, and overall efficiency.',
    details: [
      'Inspect all 8 step-by-step calculation cards for the recorded trial.',
      'Verify consistent SI units (m³/s, Pa, N·m, W) and confirm volumetric efficiency ≤ 100%.',
    ],
    targetSection: 'calculations',
  },
  {
    number: 10,
    title: 'Repeat Trials',
    summary: 'Conduct at least five trials at varied speeds and delivery pressures.',
    details: [
      'Collect a constant-pressure series (e.g., 2 bar at 500, 700, 900, 1100, 1300 RPM).',
      'Collect a constant-speed series (e.g., 900 RPM at 1, 2, 4, 6, 8 bar) to isolate leakage behavior.',
    ],
    targetSection: 'observations',
  },
  {
    number: 11,
    title: 'Plot Graphs',
    summary: 'Generate and filter performance curves from recorded observation data.',
    details: [
      'Inspect all 5 performance graphs: Speed vs Qact, Pressure vs Qact, Pressure vs ηv, Speed vs ηv, and Qact vs ηoverall.',
      'Use the comparable-condition filter when comparing trials at a common speed or pressure.',
    ],
    targetSection: 'graphs',
  },
  {
    number: 12,
    title: 'Analyse Results',
    summary: 'Interpret trends, prepare conclusions, and print the student lab report.',
    details: [
      'Review average values and edit your conclusion in Results & Conclusion.',
      'Complete the Viva Voce questions and generate your printable PDF report.',
    ],
    targetSection: 'results',
  },
];

export const VIVA_QUESTIONS: VivaQuestion[] = [
  {
    id: 1,
    topic: 'Fundamentals',
    question: 'What is a gear pump?',
    answer:
      'A gear pump is a rotary positive displacement pump that transfers fluid by trapping fixed volumes of liquid between the teeth of two meshing gears and a closely fitted casing, carrying the fluid from the suction port to the delivery port.',
  },
  {
    id: 2,
    topic: 'Working Principle',
    question: 'What is the working principle of a gear pump?',
    answer:
      'As the meshing gears rotate and unmesh at the suction side, the cavity volume expands and creates a partial vacuum, drawing fluid into the pump. The fluid is trapped in the spaces between the gear teeth and the outer casing wall, transported around the periphery, and forced out at the delivery side as the teeth re-mesh.',
  },
  {
    id: 3,
    topic: 'Classification',
    question: 'Why is a gear pump called a positive displacement pump?',
    answer:
      'Because for every revolution of the shaft, it positively traps and displaces an almost fixed geometric volume of fluid regardless of minor changes in delivery pressure, unlike rotodynamic (centrifugal) pumps whose flow drops sharply with head.',
  },
  {
    id: 4,
    topic: 'Components',
    question: 'What is the function of the driving gear?',
    answer:
      'The driving gear is mounted directly on the input shaft connected to the electric motor. It transmits torque to the driven gear through tooth meshing while carrying trapped fluid around its outer casing periphery toward the discharge port.',
  },
  {
    id: 5,
    topic: 'Components',
    question: 'What is the function of the driven gear?',
    answer:
      'The driven (idler) gear rotates in the opposite direction via meshing with the driving gear. It carries the other half of the fluid pockets along the opposite casing wall and continuously seals the center line to prevent fluid backflow.',
  },
  {
    id: 6,
    topic: 'Suction',
    question: 'How does suction occur in a gear pump?',
    answer:
      'When gear teeth come out of mesh on the inlet side, the volume between consecutive teeth and the casing expands. This expansion lowers the local pressure below atmospheric pressure, creating a partial vacuum that forces fluid from the suction tank into the pump.',
  },
  {
    id: 7,
    topic: 'Delivery',
    question: 'How does fluid reach the delivery port?',
    answer:
      'Fluid never passes through the center between the meshing teeth. Instead, it is carried inside the tooth pockets around the outer periphery of both gears along the inner wall of the casing until the teeth re-mesh at the delivery side, squeezing the fluid into the discharge pipe.',
  },
  {
    id: 8,
    topic: 'Discharge',
    question: 'What is theoretical discharge?',
    answer:
      'Theoretical discharge (Qth) is the ideal volume flow rate predicted purely from pump geometry and speed assuming zero internal leakage: Qth = Vd × N (where Vd is displacement per revolution in m³/rev and N is speed in rev/s).',
  },
  {
    id: 9,
    topic: 'Discharge',
    question: 'What is actual discharge?',
    answer:
      'Actual discharge (Qact) is the true volume flow rate delivered by the pump and measured experimentally—for example, using a calibrated measuring tank: Qact = Collected Volume / Collection Time. It is always lower than Qth due to internal slip.',
  },
  {
    id: 10,
    topic: 'Losses',
    question: 'What is pump slip?',
    answer:
      'Pump slip is the difference between theoretical discharge and actual discharge (Slip = Qth − Qact). It represents the volume of fluid per unit time that leaks back from the high-pressure delivery side to the low-pressure suction side through internal clearances.',
  },
  {
    id: 11,
    topic: 'Efficiency',
    question: 'What is volumetric efficiency?',
    answer:
      'Volumetric efficiency (ηv) is the ratio of actual discharge to theoretical discharge expressed as a percentage: ηv = (Qact / Qth) × 100%. It measures how effectively internal clearances resist backward leakage.',
  },
  {
    id: 12,
    topic: 'Leakage',
    question: 'What causes internal leakage in an external gear pump?',
    answer:
      'Internal leakage occurs through three main clearance paths: (1) radial clearance between gear tooth tips and the casing bore, (2) axial side clearance between gear faces and wear/side plates, and (3) slight clearance along the line of tooth meshing.',
  },
  {
    id: 13,
    topic: 'Characteristics',
    question: 'How does delivery pressure affect actual discharge?',
    answer:
      'Because internal leakage is driven by the pressure difference ΔP across the pump, raising the delivery pressure increases slip. Consequently, actual discharge and volumetric efficiency gradually decrease as delivery pressure rises at a constant speed.',
  },
  {
    id: 14,
    topic: 'Applications',
    question: 'What are the practical applications of gear pumps?',
    answer:
      'Gear pumps are widely used in hydraulic power packs, engine lubrication systems, oil circulation, heavy construction machinery (excavators, loaders), fuel transfer, polymer/chemical metering, and viscous industrial fluid handling.',
  },
  {
    id: 15,
    topic: 'Comparison',
    question: 'What are the advantages and limitations of gear pumps?',
    answer:
      'Advantages: compact design, self-priming capability, steady discharge with low pulsation, high pressure tolerance, and suitability for viscous fluids. Limitations: fixed displacement, sensitivity to abrasive particles (causing wear and higher slip), noise at high speeds, and risk of catastrophic pressure build-up if operated without a relief valve.',
  },
];

/**
 * Clearly labeled SAMPLE SIMULATION DATA for students who want to explore graphs & reports immediately.
 * Never presented as actual student measurements.
 */
export const SAMPLE_SIMULATION_TRIALS: TrialInput[] = [
  {
    rpm: 600,
    suctionPressureBar: -0.084,
    deliveryPressureBar: 2.0,
    displacementCm3: 15,
    collectedVolumeL: 1.344,
    collectionTimeSec: 10,
    torqueNm: 0.812,
    torqueMode: 'model',
    leakageCoeffLpmPerBar: 0.45,
    isSample: true,
    notes: 'Constant pressure (2 bar) speed sweep',
  },
  {
    rpm: 900,
    suctionPressureBar: -0.111,
    deliveryPressureBar: 2.0,
    displacementCm3: 15,
    collectedVolumeL: 2.092,
    collectionTimeSec: 10,
    torqueNm: 0.819,
    torqueMode: 'model',
    leakageCoeffLpmPerBar: 0.45,
    isSample: true,
    notes: 'Constant pressure (2 bar) baseline point',
  },
  {
    rpm: 1200,
    suctionPressureBar: -0.138,
    deliveryPressureBar: 2.0,
    displacementCm3: 15,
    collectedVolumeL: 2.84,
    collectionTimeSec: 10,
    torqueNm: 0.827,
    torqueMode: 'model',
    leakageCoeffLpmPerBar: 0.45,
    isSample: true,
    notes: 'Constant pressure (2 bar) high speed',
  },
  {
    rpm: 900,
    suctionPressureBar: -0.111,
    deliveryPressureBar: 4.0,
    displacementCm3: 15,
    collectedVolumeL: 1.942,
    collectionTimeSec: 10,
    torqueNm: 1.381,
    torqueMode: 'model',
    leakageCoeffLpmPerBar: 0.45,
    isSample: true,
    notes: 'Constant speed (900 RPM) elevated pressure',
  },
  {
    rpm: 900,
    suctionPressureBar: -0.111,
    deliveryPressureBar: 6.0,
    displacementCm3: 15,
    collectedVolumeL: 1.792,
    collectionTimeSec: 10,
    torqueNm: 1.943,
    torqueMode: 'model',
    leakageCoeffLpmPerBar: 0.45,
    isSample: true,
    notes: 'Constant speed (900 RPM) high pressure',
  },
];

export const SAFETY_INSTRUCTIONS: { title: string; detail: string }[] = [
  {
    title: 'Never Run Dry',
    detail:
      'Avoid operating a gear pump without sufficient fluid in the suction tank. Dry operation rapidly destroys bearings, mechanical seals, and precision tooth clearances.',
  },
  {
    title: 'Never Block the Delivery Line',
    detail:
      'A positive displacement pump continuously pushes fluid per revolution. Closing the delivery valve completely without a relief valve can burst pipes, damage gauges, or overload the motor.',
  },
  {
    title: 'Observe Maximum Operating Pressure',
    detail:
      'Stay within the rated pressure limit set by the laboratory pressure relief valve and verify Bourdon gauge range before loading.',
  },
  {
    title: 'Inspect Pipe Connections & Couplings',
    detail:
      'Check suction joints for air leaks (which cause noisy cavitation) and delivery flanges for tight mechanical fastening prior to energizing the motor.',
  },
  {
    title: 'Rotating Equipment Safety',
    detail:
      'Keep hands, loose clothing, lanyards, and tools strictly away from the exposed shaft coupling and motor fan guard during operation.',
  },
  {
    title: 'Isolate Power Before Adjustments',
    detail:
      'Stop the electric motor and isolate the supply switch before modifying pipe connections, clearing strainers, or adjusting coupling guards.',
  },
];
