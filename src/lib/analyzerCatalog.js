// Medical & Laboratory Analyzer Catalog for Mediccon Healthcare / Dialab Lanka / Terrain UAC

export const ANALYZER_MODELS = [
  {
    id: 'SELECTRA_PRO_XL',
    name: 'Selectra Pro XL',
    manufacturer: 'ELITechGroup',
    category: 'Clinical Chemistry',
    defaultIntervalDays: 90,
    checklist: [
      'Clean & inspect sample/reagent probes and wash station',
      'Check cuvette rotor optical clarity & lamp intensity',
      'Verify ISE electrode calibration & peristaltic tubing',
      'Inspect vacuum & DI water pressure lines',
      'Verify LIS bidirectional HL7/ASTM bridge communication'
    ],
    diagnostics: [
      'Probe aspiration error: Check vacuum pump seal & syringe O-ring',
      'Cuvette blank out of range: Replace halogen lamp or run 2% Extran wash',
      'ISE slope drift: Condition Na/K/Cl electrodes & flush reference solution'
    ]
  },
  {
    id: 'IFLASH_1200',
    name: 'iFlash 1200',
    manufacturer: 'YHLO',
    category: 'CLIA Immunoassay',
    defaultIntervalDays: 90,
    checklist: [
      'Clean magnetic separation wash needles & PMT dark count check',
      'Inspect substrate A/B dispensing lines & prime',
      'Check reaction vessel incubator temperature (37.0 Â± 0.1Â°C)',
      'Clean barcode scanner window & sample carousel',
      'Verify LIS ASTM/TCP-IP port 5000 handshake'
    ],
    diagnostics: [
      'Substrate dispense timeout: Purge air bubbles from substrate line',
      'Temperature alarm: Clean Peltier heatsink fan & verify thermistor',
      'Carryover warning: Replace wash buffer & clean magnetic probe tip'
    ]
  },
  {
    id: 'AUTOLYSER_450',
    name: 'Autolyser 450',
    manufacturer: 'Dialab',
    category: 'Clinical Chemistry',
    defaultIntervalDays: 120,
    checklist: [
      'Flush reaction cuvettes & check wash nozzle alignment',
      'Inspect halogen photometer lamp & filter wheel',
      'Check reagent cooling tray (2â€“8Â°C) & condenser dust',
      'Lubricate X-Y-Z arm guide rails',
      'Verify serial/TCP LIS auto-export log'
    ],
    diagnostics: [
      'Optical drift: Clean filter wheel & run water blank calibration',
      'Cooling failure: Clean Peltier fan & check coolant level',
      'Arm collision: Re-home Z-axis sensor and inspect sample rack'
    ]
  },
  {
    id: 'MINDRAY_BC_5000',
    name: 'Mindray BC-5000',
    manufacturer: 'Mindray',
    category: '5-Part Hematology',
    defaultIntervalDays: 90,
    checklist: [
      'Clean RBC/WBC ruby apertures & run probe cleanser',
      'Check laser optical bench & sheath flow pressure',
      'Inspect lyse/diluent tubing & waste chamber float sensor',
      'Run 3-level hematology QC & verify CV%',
      'Check LIS HL7 MLLP transmission'
    ],
    diagnostics: [
      'Aperture clog: Execute Zap & Flush, soak aperture in probe cleanser',
      'Blank count high: Replace diluent filter & flush flow cell',
      'Pressure error: Inspect air compressor diaphragm & tubing clamps'
    ]
  },
  {
    id: 'MINDRAY_BS_240',
    name: 'Mindray BS-240',
    manufacturer: 'Mindray',
    category: 'Clinical Chemistry',
    defaultIntervalDays: 90,
    checklist: [
      'Clean sample/reagent probe & mixer paddle',
      'Check cuvette wash station & waste pump',
      'Verify photometer lamp hours & water bath level',
      'Run ISE & photometric calibration'
    ],
    diagnostics: [
      'Wash overflow: Clear waste tubing & check vacuum valve',
      'Lamp low energy: Replace 12V/20W halogen lamp'
    ]
  },
  {
    id: 'SYSMEX_XP_300',
    name: 'Sysmex XP-300',
    manufacturer: 'Sysmex',
    category: '3-Part Hematology',
    defaultIntervalDays: 180,
    checklist: [
      'Clean transducer chamber & rinse cup',
      'Inspect diaphragm pump & pinch valves',
      'Verify Cellpack / Stromatolyser aspiration',
      'Run Eightcheck-3WP QC'
    ],
    diagnostics: [
      'HGB blank error: Clean HGB flow cell with Cellclean',
      'Vacuum error: Check waste chamber cap seal'
    ]
  },
  {
    id: 'COBAS_C111',
    name: 'Cobas c111',
    manufacturer: 'Roche',
    category: 'Clinical Chemistry',
    defaultIntervalDays: 90,
    checklist: [
      'Replace ISE pinch tubing & clean sample needle',
      'Inspect photometer & cuvette rotor drive',
      'Check reagent disk cooling (8â€“12Â°C)',
      'Verify barcode reader & LIS connection'
    ],
    diagnostics: [
      'ISE calibration fail: Replace reference electrode & prime ISETrol',
      'Sample clot detected: Flush probe & check pressure sensor'
    ]
  },
  {
    id: 'MAGLUMI_800',
    name: 'Snibe Maglumi 800',
    manufacturer: 'Snibe',
    category: 'CLIA Immunoassay',
    defaultIntervalDays: 90,
    checklist: [
      'Clean wash needle & magnetic separation unit',
      'Check starter 1 & 2 syringe seals',
      'Verify incubator temp & dark count',
      'Clean cuvette loader track'
    ],
    diagnostics: [
      'Starter prime fail: Check O-ring on starter bottle cap',
      'Cuvette jam: Inspect loader chute & optical sensor'
    ]
  },
  {
    id: 'ERBA_XL_200',
    name: 'Erba XL-200',
    manufacturer: 'Erba Mannheim',
    category: 'Clinical Chemistry',
    defaultIntervalDays: 120,
    checklist: [
      'Clean reaction cuvettes & laundry station',
      'Check reagent cooling & probe alignment',
      'Verify photometer & DI water quality (< 1 ÂµS/cm)'
    ],
    diagnostics: [
      'Carryover issue: Increase wash cycles & replace probe'
    ]
  },
  {
    id: 'RADIOMETER_ABL800',
    name: 'Radiometer ABL800',
    manufacturer: 'Radiometer',
    category: 'Blood Gas & Electrolytes',
    defaultIntervalDays: 90,
    checklist: [
      'Inspect inlet gasket & sample probe',
      'Check gas cylinder pressure (CAL1/CAL2)',
      'Verify electrode membranes (pO2, pCO2, pH, Lac)'
    ],
    diagnostics: [
      'Gas cal fail: Check regulator pressure & tubing leaks'
    ]
  }
];

export const SERVICE_TYPES = [
  'Preventive Maintenance (PM)',
  'Breakdown / Corrective',
  'Installation & Commissioning',
  'Calibration & QC',
  'LIS Bridge / Software Update',
  'Emergency Callout'
];

export const ENGINEERS = [
  { id: 'tech-1', empNo: '0205', name: 'Yasath', fullName: 'Mr Yasath Bujapa Alahakoon', role: 'Workshop Engineer', region: 'Colombo / Central Workshop', phone: '+94 77 123 4567', email: 'yasathjayathu2002@gmail.com' },
  { id: 'tech-4', empNo: '0193', name: 'Ayomal', fullName: 'Mr Wale Unanalage Dinush Ayomal Bandara', role: 'Comprehensive Service Manager', region: 'Islandwide', phone: '+94 77 456 7890', email: 'ayobandara918@gmail.com' },
  { id: 'tech-8', empNo: '0212', name: 'Dinusha', fullName: 'Mr Dinusha Buddhika Gunawardhana', role: 'Bio Medical Engineer', region: 'Western / Islandwide', phone: '+94 77 890 1234', email: 'dinushabuddhika2@gmail.com' },
  { id: 'tech-11', empNo: '0086', name: 'Isuru', fullName: 'Mr Watareka Gamage Isuru Niranjana', role: 'Regional Engineer - Kandy', region: 'Kandy / Central Province', phone: '+94 77 105 2479', email: 'isuruniranjana@gmail.com' },
  { id: 'tech-3', empNo: '0076', name: 'Nadeeshan', fullName: 'Mr Kuruwita Arachchige Tharindu Nadeeshan', role: 'Technical Executive', region: 'Islandwide', phone: '+94 77 345 6789', email: 'kat.nadeeshan@gmail.com' },
  { id: 'tech-7', empNo: '0191', name: 'Hasitha', fullName: 'Mr Geeganage Don Hasitha Lashan', role: 'Technical Executive - Head Of Government Sector', region: 'Government Hospitals', phone: '+94 77 789 0123', email: 'geeganagehasitha85@gmail.com' },
  { id: 'tech-10', empNo: '0196', name: 'Vimukthi', fullName: 'Mr Niriellage Poornajith Vimukthi Sri Deshapriya', role: 'Technical Executive - Head Of Private Sector', region: 'Private Laboratories & Hospitals', phone: '+94 77 012 3456', email: 'poornajithvimukthi@gmail.com' },
  { id: 'tech-5', empNo: '0258', name: 'Nisal', fullName: 'Mr Pathirage Don Thriman Nisal', role: 'Bio Medical Technician', region: 'Field Service', phone: '+94 77 567 8901', email: 'nisaldakshina20@gmail.com' },
  { id: 'tech-6', empNo: '0249', name: 'Mahesh', fullName: 'Mr Kahawe Vithanage Mahesh Madushanka', role: 'Bio Medical Technician', region: 'Field Service', phone: '+94 77 678 9012', email: 'mahesh2mediccon@gmail.com' },
  { id: 'tech-12', empNo: '0177', name: 'Kavindu', fullName: 'Mr Kavindu Kavishanka Wijayalath', role: 'Bio Medical Technician', region: 'Field Service', phone: '+94 77 228 0038', email: 'kavindu@mediccon.lk' },
  { id: 'tech-14', empNo: '0232', name: 'Yasiru', fullName: 'Mr Yasiru Gunasekara', role: 'Bio Medical Technician', region: 'Field Service', phone: '+94 77 346 0043', email: 'yasiru@mediccon.lk' },
  { id: 'tech-15', empNo: '0245', name: 'Lakshan', fullName: 'Mr Kotigalage Lakshan Maduranga Perera', role: 'Bio Medical Technician', region: 'Field Service', phone: '+94 77 104 0084', email: 'lakshan@mediccon.lk' },
  { id: 'tech-2', empNo: '-', name: 'Dulaj', fullName: 'Mr Dulaj Jayasekara', role: 'Trainnee Technician', region: 'Workshop & Field Support', phone: '+94 77 234 5678', email: 'dulajjay2006@gmail.com' },
  { id: 'tech-13', empNo: '0230', name: 'Sadee', fullName: 'Mr Edirisinghe Sadee', role: 'Area Sales Manager', region: 'Regional Sales & Support', phone: '+94 77 150 1650', email: 'sadee@mediccon.lk' },
  { id: 'tech-16', empNo: '0257', name: 'Jayani Ekanayaka', fullName: 'Ms Jayani Chathurya Ekanayake', role: 'Technical Coordinator', region: 'Coordination Desk', phone: '+94 77 000 0000', email: 'jayani@mediccon.lk' },
  { id: 'tech-17', empNo: '0150', name: 'Saluki Samindika', fullName: 'Saluki Samindika', role: 'Secretary To Chief Executive Officer', region: 'Head Office', phone: '+94 77 000 0000', email: 'saluki@mediccon.lk' },
  { id: 'tech-shehan', empNo: '-', name: 'Shehan', fullName: 'Mr Shehan', role: 'Internal Auditor / Quality Audit', region: 'Quality Audit', phone: '+94 77 000 0000', email: 'Shehanmadu98@gmail.com' }
];

export function getModelInfo(modelName) {
  if (!modelName) return null;
  const norm = modelName.trim().toLowerCase();
  return ANALYZER_MODELS.find(
    (m) => m.name.toLowerCase() === norm || m.id.toLowerCase() === norm
  ) || null;
}
