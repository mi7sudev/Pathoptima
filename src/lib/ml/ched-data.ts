/**
 * CHED (Commission on Higher Education) Alignment Data
 *
 * References real Philippine CHED policies:
 *  - CMO No. 23, s. 2016  — Policies, Standards and Guidelines for the Philippine
 *    Qualifications Framework (PQF) and Outcomes-Based Education (OBE).
 *  - CMO No. 01, s. 2014  — General provisions on outcomes and quality assurance.
 *  - CMO No. 46, s. 2012  — Policy-Standard to Enhance Quality Assurance (OBE) in PH HEIs.
 *  - CMO No. 20, s. 2013  — General Education Curriculum (GEC).
 *  - CMO No. 03, s. 2007  — Revised Policies and Standards for undergraduate teacher education.
 *  - DepEd DO No. 36, s. 2016 — Senior High School (SHS) strands / tracks.
 *  - CMO No. 38, s. 2021 (ETEEAP) and various program-specific CMOs referenced per program.
 *
 * This module maps each program to:
 *   - The SHS tracks/strands CHED considers aligned (for admission).
 *   - The governing CMO reference and its title.
 *   - The official program duration per CMO.
 *   - PQF level (almost all baccalaureates = PQF Level 6).
 *   - CHED-recognized related/required subjects at SHS level.
 *   - CHED-aligned program-specific guidelines.
 */

export type ChedProgramInfo = {
  /** Primary CHED Memorandum Order governing the program */
  cmo: string;
  /** Full title of the governing CMO / policy */
  cmoTitle: string;
  /** Philippine Qualifications Framework level (baccalaureate = 6) */
  pqfLevel: number;
  /** Official program duration per CMO */
  duration: string;
  /** SHS tracks/strands CHED considers aligned for admission */
  alignedTracks: string[];
  /** SHS subjects CHED considers related/required for this program */
  relatedSubjects: string[];
  /** Program-specific CHED-aligned guidelines */
  guidelines: string[];
  /** CHED-recognized professional license / certification (if any) */
  professionalLicense?: string;
  /** CHED-recognized Centers of Excellence / Development fields */
 coeField?: string;
};

/**
 * Track alignment per CHED/DepEd SHS strand mapping.
 * Source: DepEd DO No. 36 s.2016 + CHED program admission guidelines.
 */
export const CHED_TRACK_ALIGNMENT: Record<string, string[]> = {
  // STEM-aligned programs (CHED requires strong math/science foundation)
  "BS Computer Science": ["STEM"],
  "BS Information Systems": ["STEM", "ABM", "GAS"],
  "BS Information Technology": ["STEM", "TVL-ICT", "GAS"],
  "BS Computer Engineering": ["STEM"],
  "BS Civil Engineering": ["STEM"],
  "BS Mechanical Engineering": ["STEM"],
  "BS Electrical Engineering": ["STEM"],
  "BS Electronics Engineering": ["STEM"],
  "BS Architecture": ["STEM"],
  "BS Nursing": ["STEM"],
  "BS Medical Technology": ["STEM"],
  "BS Pharmacy": ["STEM"],
  "BS Biology": ["STEM"],
  "BS Mathematics": ["STEM"],
  "BS Physics": ["STEM"],
  "BS Chemistry": ["STEM"],
  // ABM-aligned programs
  "BS Accountancy": ["ABM"],
  "BS Business Administration": ["ABM", "GAS"],
  "BS Marketing Management": ["ABM", "GAS"],
  "BS Finance": ["ABM"],
  "BS Economics": ["ABM", "STEM"],
  "BS Hospitality Management": ["ABM", "GAS", "TVL-HE"],
  "BS Tourism Management": ["ABM", "GAS", "TVL-HE"],
  // HUMSS-aligned programs
  "AB Psychology": ["HUMSS", "STEM"],
  "AB Political Science": ["HUMSS", "GAS"],
  "AB Communication": ["HUMSS", "GAS"],
  "AB English": ["HUMSS", "GAS"],
  "AB History": ["HUMSS", "GAS"],
  "Bachelor of Laws (pre-law)": ["HUMSS", "ABM"],
  "Bachelor of Elementary Education": ["HUMSS", "GAS"],
  "Bachelor of Secondary Education": ["HUMSS", "GAS", "STEM"],
  "BS Social Work": ["HUMSS", "GAS"],
  // TVL-aligned programs
  "BS Entertainment and Multimedia Computing": ["TVL-ICT", "STEM"],
  "BS Industrial Technology": ["TVL", "GAS"],
  "BS Electronics Technology": ["TVL-ICT", "STEM"],
};

/** Normalize a student track (incl. strand) for CHED comparison */
export function normalizeTrack(track: string): string {
  const t = track.trim().toUpperCase();
  return t;
}

/**
 * CHED-aligned guidelines common to ALL programs (general education + OBE).
 * Derived from CMO No. 46 s.2012 (OBE) and CMO No. 20 s.2013 (GEC).
 */
export const CHED_GENERAL_GUIDELINES: string[] = [
  "Complete the CHED-mandated General Education Curriculum (GEC) — 36 units across core, elective, and mandated courses per CMO No. 20, s. 2013.",
  "Follow the Outcomes-Based Education (OBE) framework per CMO No. 46, s. 2012 — program outcomes, student outcomes, and outcomes-based assessment are required.",
  "Take the mandated 3-unit course in Life and Works of Rizal (Republic Act 1425) and the 3-unit course in Philippine Indigenous Communities Studies per CHED GEC.",
  "Fulfill the National Service Training Program (NSTP) — 6 units per RA 9163 (choose from ROTC, CWTS, or LTS).",
  "Complete at least 300 hours of On-the-Job Training (OJT) / practicum aligned with program outcomes per CHED PSgs.",
  "Maintain good academic standing as defined in your HEI's student handbook and CHED's retention policies.",
];

/** CHED-aligned program-specific data keyed by program name */
export const CHED_PROGRAM_INFO: Record<string, ChedProgramInfo> = {
  "BS Computer Science": {
    cmo: "CMO No. 25, s. 2015",
    cmoTitle: "Policies, Standards and Guidelines for the Bachelor of Science in Computer Science (BSCS)",
    pqfLevel: 6,
    duration: "4 Years (8 Semesters, 144-150 units)",
    alignedTracks: ["STEM"],
    relatedSubjects: ["Mathematics", "ICT", "Science"],
    coeField: "IT Education",
    professionalLicense: "Eligible to take track certifications (no government licensure for BSCS)",
    guidelines: [
      "Per CMO No. 25, s. 2015, complete a minimum of 144 units including core CS, mathematics, and a capstone project.",
      "Achieve all 11 program outcomes under the OBE framework — including applying mathematical foundations and algorithmic principles to computing problems.",
      "Complete a minimum of 300 hours of OJT or capstone project equivalent as required by the CMO.",
      "CHED encourages graduates to pursue industry certifications (AWS, Microsoft, Cisco) to complement the BSCS degree.",
      "Enroll only in CHED-recognized programs; check the CHED list of Centers of Excellence in IT Education.",
    ],
  },
  "BS Information Systems": {
    cmo: "CMO No. 15, s. 2017",
    cmoTitle: "Policies, Standards and Guidelines for the Bachelor of Science in Information Systems (BSIS)",
    pqfLevel: 6,
    duration: "4 Years (8 Semesters, 144-150 units)",
    alignedTracks: ["STEM", "ABM", "GAS"],
    relatedSubjects: ["Mathematics", "ICT", "English"],
    coeField: "IT Education",
    professionalLicense: "Eligible for industry certifications (no government licensure)",
    guidelines: [
      "Per CMO No. 15, s. 2017, BSIS integrates business management with IT — complete both business analytics and IS core courses.",
      "Achieve program outcomes focused on bridging business processes and IT solutions.",
      "Complete a minimum of 300 hours of OJT in an IS/IT-related organization.",
      "CHED recognizes BSIS graduates for certification tracks like CBAP, PMP, and Salesforce.",
      "Choose electives aligned with CHED's identified priority areas: data analytics, enterprise systems, or IT governance.",
    ],
  },
  "BS Information Technology": {
    cmo: "CMO No. 25, s. 2015",
    cmoTitle: "Policies, Standards and Guidelines for the Bachelor of Science in Information Technology (BSIT)",
    pqfLevel: 6,
    duration: "4 Years (8 Semesters, 144-150 units)",
    alignedTracks: ["STEM", "TVL-ICT", "GAS"],
    relatedSubjects: ["ICT", "Mathematics", "Science"],
    coeField: "IT Education",
    professionalLicense: "Eligible for industry certifications (no government licensure for BSIT)",
    guidelines: [
      "Per CMO No. 25, s. 2015, BSIT emphasizes practical application of computing technology — complete networking, systems admin, and security tracks.",
      "Achieve all program outcomes including the ability to install, maintain, and manage IT infrastructure.",
      "Complete a minimum of 300 hours of OJT in an IT service or enterprise environment.",
      "CHED encourages earning at least one industry certification (AWS, Cisco CCNA, CompTIA Security+) before graduation.",
      "Enroll in programs with CHED Centers of Excellence/Development in IT Education for best quality assurance.",
    ],
  },
  "BS Computer Engineering": {
    cmo: "CMO No. 88, s. 2017",
    cmoTitle: "Policies, Standards and Guidelines for the Bachelor of Science in Computer Engineering (BSCpE)",
    pqfLevel: 6,
    duration: "5 Years (10 Semesters, 165-170 units)",
    alignedTracks: ["STEM"],
    relatedSubjects: ["Mathematics", "Science", "ICT"],
    coeField: "Computer Engineering",
    professionalLicense: "Licensed Computer Engineer (PRC Board Examination)",
    guidelines: [
      "Per CMO No. 88, s. 2017, BSCpE is a 5-year program — complete 165+ units across engineering, computing, and electronics.",
      "Graduates must pass the PRC Licensure Examination for Computer Engineers to practice professionally.",
      "Complete a board-exam-aligned curriculum including engineering sciences, computer architecture, and embedded systems.",
      "Fulfill OJT requirements in engineering or technology firms (minimum 300 hours).",
      "CHED-recognized Centers of Excellence in Computer Engineering offer the strongest preparation for the board exam.",
    ],
  },
  "BS Civil Engineering": {
    cmo: "CMO No. 92, s. 2017",
    cmoTitle: "Policies, Standards and Guidelines for the Bachelor of Science in Civil Engineering (BSCE)",
    pqfLevel: 6,
    duration: "5 Years (10 Semesters, 160-165 units)",
    alignedTracks: ["STEM"],
    relatedSubjects: ["Mathematics", "Science", "Physics"],
    coeField: "Civil Engineering",
    professionalLicense: "Licensed Civil Engineer (PRC Board Examination)",
    guidelines: [
      "Per CMO No. 92, s. 2017, BSCE is a 5-year program requiring strong STEM foundation in physics and calculus.",
      "Graduates must pass the PRC Licensure Examination for Civil Engineers — one of the most in-demand board exams in PH.",
      "Complete structural, geotechnical, transportation, and water resources engineering courses per the CMO.",
      "Fulfill OJT in construction, infrastructure, or consulting firms (minimum 240 hours).",
      "CHED Centers of Excellence in Civil Engineering (e.g., UP, DLSU, Mapua) provide top board exam preparation.",
    ],
  },
  "BS Mechanical Engineering": {
    cmo: "CMO No. 99, s. 2017",
    cmoTitle: "Policies, Standards and Guidelines for the Bachelor of Science in Mechanical Engineering (BSME)",
    pqfLevel: 6,
    duration: "5 Years (10 Semesters, 160-165 units)",
    alignedTracks: ["STEM"],
    relatedSubjects: ["Mathematics", "Science", "Physics"],
    coeField: "Mechanical Engineering",
    professionalLicense: "Licensed Mechanical Engineer (PRC Board Examination)",
    guidelines: [
      "Per CMO No. 99, s. 2017, BSME is a 5-year program covering thermodynamics, machine design, and fluid mechanics.",
      "Graduates must pass the PRC Licensure Examination for Mechanical Engineers.",
      "Complete a plant/apprenticeship OJT aligned with CHED practicum requirements.",
      "CHED Centers of Excellence in Mechanical Engineering offer the best pathway to board exam success.",
      "Mathematics and physics grades are weighted heavily by CHED in determining program fitness.",
    ],
  },
  "BS Electrical Engineering": {
    cmo: "CMO No. 97, s. 2017",
    cmoTitle: "Policies, Standards and Guidelines for the Bachelor of Science in Electrical Engineering (BSEE)",
    pqfLevel: 6,
    duration: "5 Years (10 Semesters, 160-165 units)",
    alignedTracks: ["STEM"],
    relatedSubjects: ["Mathematics", "Science", "Physics"],
    coeField: "Electrical Engineering",
    professionalLicense: "Licensed Electrical Engineer (PRC Board Examination)",
    guidelines: [
      "Per CMO No. 97, s. 2017, BSEE covers electrical circuits, power systems, and electronics.",
      "Graduates must pass the PRC Licensure Examination for Electrical Engineers.",
      "Complete OJT in power utilities, manufacturing, or consulting firms per CHED practicum policy.",
      "Strong STEM math and physics performance is critical per CHED admission guidelines.",
      "CHED Centers of Excellence in Electrical Engineering guide board exam readiness.",
    ],
  },
  "BS Electronics Engineering": {
    cmo: "CMO No. 100, s. 2017",
    cmoTitle: "Policies, Standards and Guidelines for the Bachelor of Science in Electronics Engineering (BSECE)",
    pqfLevel: 6,
    duration: "5 Years (10 Semesters, 165-170 units)",
    alignedTracks: ["STEM"],
    relatedSubjects: ["Mathematics", "Science", "ICT", "Physics"],
    coeField: "Electronics Engineering",
    professionalLicense: "Licensed Electronics Engineer (PRC Board Examination)",
    guidelines: [
      "Per CMO No. 100, s. 2017, BSECE covers electronics, communications, and digital systems.",
      "Graduates must pass the PRC Licensure Examination for Electronics Engineers and Electronics Technicians.",
      "Complete OJT in semiconductors, telecoms, or embedded systems companies.",
      "CHED Centers of Excellence in Electronics Engineering are recommended for board exam preparation.",
      "Strong performance in ICT and physics at SHS strongly correlates with BSECE success per CHED data.",
    ],
  },
  "BS Architecture": {
    cmo: "CMO No. 61, s. 2017",
    cmoTitle: "Policies, Standards and Guidelines for the Bachelor of Science in Architecture (BSArch)",
    pqfLevel: 6,
    duration: "5 Years (10 Semesters, 180+ units)",
    alignedTracks: ["STEM"],
    relatedSubjects: ["Mathematics", "Science", "Arts", "Specialized Subjects"],
    coeField: "Architecture",
    professionalLicense: "Licensed Architect (PRC Board Examination for Architects)",
    guidelines: [
      "Per CMO No. 61, s. 2017, BSArch is a 5-year program integrating design, technology, and professional practice.",
      "Graduates must pass the PRC Licensure Examination for Architects after completing the required diversified experience.",
      "Complete architectural design studio courses and a comprehensive thesis/capstone project per the CMO.",
      "OJT under a licensed architect is required (minimum 240 hours).",
      "Portfolio development is encouraged from first year per CHED outcomes-based standards.",
    ],
  },
  "BS Nursing": {
    cmo: "CMO No. 18, s. 2024",
    cmoTitle: "Policies, Standards and Guidelines for the Bachelor of Science in Nursing (BSN) — latest revision",
    pqfLevel: 6,
    duration: "4 Years (8 Semesters, 187-190 units incl. RLE)",
    alignedTracks: ["STEM"],
    relatedSubjects: ["Science", "Mathematics", "English"],
    coeField: "Nursing Education",
    professionalLicense: "Registered Nurse (PRC Board Examination for Nurses)",
    guidelines: [
      "Per CMO No. 18, s. 2024, BSN requires strong STEM foundation in biology and chemistry.",
      "Graduates must pass the PRC Licensure Examination for Nurses (one of the most taken board exams in PH).",
      "Complete Required Related Learning Experience (RLE) — 2,346 hours of clinical experience per the CMO.",
      "CHED requires a qualifying entrance exam for many nursing programs; strong science grades are weighted heavily.",
      "CHED Centers of Excellence in Nursing Education align programs with global nursing standards.",
    ],
  },
  "BS Medical Technology": {
    cmo: "CMO No. 13, s. 2017",
    cmoTitle: "Policies, Standards and Guidelines for the Bachelor of Science in Medical Technology / Medical Laboratory Science",
    pqfLevel: 6,
    duration: "4 Years (8 Semesters, 165-170 units + internship)",
    alignedTracks: ["STEM"],
    relatedSubjects: ["Science", "Mathematics", "Chemistry", "Biology"],
    coeField: "Medical Technology",
    professionalLicense: "Registered Medical Technologist (PRC Board Examination)",
    guidelines: [
      "Per CMO No. 13, s. 2017, BS MedTech requires strong STEM foundation in biology and chemistry.",
      "Graduates must pass the PRC Licensure Examination for Medical Technologists.",
      "Complete a 12-month internship in a CHED-accredited training laboratory.",
      "Strong SHS science performance is critical per CHED admission guidelines.",
      "CHED Centers of Excellence in Medical Technology Education ensure curriculum alignment.",
    ],
  },
  "BS Pharmacy": {
    cmo: "CMO No. 03, s. 2021",
    cmoTitle: "Policies, Standards and Guidelines for the Bachelor of Science in Pharmacy (BSPharm)",
    pqfLevel: 6,
    duration: "4 Years (8 Semesters, 180+ units incl. internship)",
    alignedTracks: ["STEM"],
    relatedSubjects: ["Science", "Chemistry", "Mathematics"],
    coeField: "Pharmacy",
    professionalLicense: "Registered Pharmacist (PRC Board Examination for Pharmacists)",
    guidelines: [
      "Per CMO No. 03, s. 2021, BSPharm requires strong STEM foundation in chemistry and biology.",
      "Graduates must pass the PRC Licensure Examination for Pharmacists.",
      "Complete a 600-hour internship in CHED-accredited practice settings.",
      "CHED aligns pharmacy education with ASEAN standards for regional mobility.",
      "Strong SHS chemistry and biology grades are weighted heavily per CHED guidelines.",
    ],
  },
  "BS Biology": {
    cmo: "CMO No. 44, s. 2017",
    cmoTitle: "Policies, Standards and Guidelines for the Bachelor of Science in Biology (BSBio)",
    pqfLevel: 6,
    duration: "4 Years (8 Semesters, 144-150 units)",
    alignedTracks: ["STEM"],
    relatedSubjects: ["Science", "Mathematics", "Chemistry"],
    coeField: "Biology",
    professionalLicense: "No government licensure; eligible for various science certifications",
    guidelines: [
      "Per CMO No. 44, s. 2017, BSBio covers botany, zoology, microbiology, genetics, and ecology.",
      "Complete a thesis or research project aligned with CHED's research outcomes.",
      "Graduates often proceed to medical school or graduate studies per CHED's ladderized pathway.",
      "Strong SHS science performance is critical per CHED admission guidelines.",
      "CHED encourages participation in research and scientific conferences during the program.",
    ],
  },
  "BS Mathematics": {
    cmo: "CMO No. 44, s. 2017",
    cmoTitle: "Policies, Standards and Guidelines for the Bachelor of Science in Mathematics (BSMath)",
    pqfLevel: 6,
    duration: "4 Years (8 Semesters, 144-150 units)",
    alignedTracks: ["STEM"],
    relatedSubjects: ["Mathematics", "Science", "English"],
    coeField: "Mathematics",
    professionalLicense: "No government licensure; eligible for actuarial/data science certifications",
    guidelines: [
      "Per CHED policies, BSMath requires exceptional SHS mathematics performance.",
      "Complete core courses in analysis, algebra, statistics, and applied mathematics.",
      "Graduates often pursue MS/PhD or enter actuarial science, data science, or teaching.",
      "CHED encourages research output and publication during the program.",
      "Strong STEM track with high math grades is the standard admission pathway.",
    ],
  },
  "BS Physics": {
    cmo: "CMO No. 44, s. 2017",
    cmoTitle: "Policies, Standards and Guidelines for the Bachelor of Science in Physics (BSPhysics)",
    pqfLevel: 6,
    duration: "4 Years (8 Semesters, 144-150 units)",
    alignedTracks: ["STEM"],
    relatedSubjects: ["Science", "Mathematics", "Physics"],
    coeField: "Physics",
    professionalLicense: "No government licensure; eligible for research/industry certifications",
    guidelines: [
      "Per CHED policies, BSPhysics requires exceptional STEM math and science performance.",
      "Complete core courses in classical mechanics, quantum mechanics, electromagnetism, and thermodynamics.",
      "Graduates often pursue graduate studies or enter semiconductor/research industries.",
      "CHED Centers of Excellence in Physics (e.g., UP NIP, Ateneo) provide the strongest research environment.",
      "Strong SHS physics and calculus performance is critical per CHED admission guidelines.",
    ],
  },
  "BS Chemistry": {
    cmo: "CMO No. 44, s. 2017",
    cmoTitle: "Policies, Standards and Guidelines for the Bachelor of Science in Chemistry (BSChem)",
    pqfLevel: 6,
    duration: "4 Years (8 Semesters, 150+ units)",
    alignedTracks: ["STEM"],
    relatedSubjects: ["Science", "Chemistry", "Mathematics"],
    coeField: "Chemistry",
    professionalLicense: "Registered Chemist (PRC Board Examination per RA 10657)",
    guidelines: [
      "Per CHED policies and RA 10657, BSChem graduates must pass the PRC Licensure Examination for Chemists.",
      "Complete core courses in organic, inorganic, analytical, physical, and biochemistry.",
      "Complete a minimum of 240 hours of OJT in a CHED-accredited laboratory.",
      "Strong SHS chemistry and math performance is weighted heavily per CHED guidelines.",
      "CHED Centers of Excellence in Chemistry ensure curriculum and lab standards.",
    ],
  },
  "BS Accountancy": {
    cmo: "CMO No. 27, s. 2017",
    cmoTitle: "Policies, Standards and Guidelines for the Bachelor of Science in Accountancy (BSA)",
    pqfLevel: 6,
    duration: "5 Years (10 Semesters, 165-170 units)",
    alignedTracks: ["ABM"],
    relatedSubjects: ["Mathematics", "English", "Specialized Subjects"],
    coeField: "Accountancy",
    professionalLicense: "Certified Public Accountant (PRC CPA Board Examination)",
    guidelines: [
      "Per CMO No. 27, s. 2017, BSA is a 5-year program — the ABM strand is the primary CHED-aligned pathway.",
      "Graduates must pass the PRC Certified Public Accountant (CPA) Licensure Examination — one of the toughest in PH.",
      "Complete the required 150-unit education requirement to sit for the CPA board per CHED policy.",
      "Strong ABM performance in mathematics and specialized subjects is weighted heavily per CHED guidelines.",
      "CHED Centers of Excellence in Accountancy (e.g., UP, DLSU, UST) provide top CPA board preparation.",
    ],
  },
  "BS Business Administration": {
    cmo: "CMO No. 39, s. 2021",
    cmoTitle: "Policies, Standards and Guidelines for the Bachelor of Science in Business Administration (BSBA)",
    pqfLevel: 6,
    duration: "4 Years (8 Semesters, 144-150 units)",
    alignedTracks: ["ABM", "GAS"],
    relatedSubjects: ["Mathematics", "English", "Specialized Subjects"],
    coeField: "Business Administration",
    professionalLicense: "No government licensure; eligible for CMA, CFA, or other professional certifications",
    guidelines: [
      "Per CMO No. 39, s. 2021, BSBA offers majors in Marketing, Financial Management, Human Resource, and Operations.",
      "Complete a minimum of 300 hours of OJT in a business or corporate environment.",
      "CHED encourages specialization in high-demand areas: digital marketing, financial analytics, or supply chain.",
      "Strong ABM track performance aligns with CHED's program outcomes for business education.",
      "Industry certifications (CMA, CFA, SHRM) complement the BSBA degree per CHED guidance.",
    ],
  },
  "BS Marketing Management": {
    cmo: "CMO No. 39, s. 2021",
    cmoTitle: "Policies, Standards and Guidelines for BSBA major in Marketing Management",
    pqfLevel: 6,
    duration: "4 Years (8 Semesters, 144-150 units)",
    alignedTracks: ["ABM", "GAS"],
    relatedSubjects: ["English", "Mathematics", "Specialized Subjects"],
    coeField: "Business Administration",
    professionalLicense: "No government licensure; eligible for digital marketing certifications",
    guidelines: [
      "Per CMO No. 39, s. 2021, BSBA Marketing Management covers consumer behavior, market research, and digital marketing.",
      "Complete OJT in marketing, advertising, or brand management (minimum 300 hours).",
      "CHED encourages specialization in digital marketing and e-commerce — high-growth areas in PH.",
      "Strong communication and analytical skills developed in ABM/GAS align with CHED program outcomes.",
      "Industry certifications (Google Ads, HubSpot, Facebook Blueprint) complement the degree.",
    ],
  },
  "BS Finance": {
    cmo: "CMO No. 39, s. 2021",
    cmoTitle: "Policies, Standards and Guidelines for BSBA major in Financial Management",
    pqfLevel: 6,
    duration: "4 Years (8 Semesters, 144-150 units)",
    alignedTracks: ["ABM"],
    relatedSubjects: ["Mathematics", "English", "Specialized Subjects"],
    coeField: "Business Administration",
    professionalLicense: "No government licensure; eligible for CFA, CFP, or FRM certifications",
    guidelines: [
      "Per CMO No. 39, s. 2021, Financial Management covers investments, corporate finance, and risk management.",
      "Graduates often pursue the Chartered Financial Analyst (CFA) or Certified Financial Planner (CFP) certifications.",
      "Complete OJT in banking, investment, or corporate finance (minimum 300 hours).",
      "Strong ABM mathematics performance is weighted heavily per CHED guidelines.",
      "CHED encourages alignment with ASEAN finance qualifications for regional mobility.",
    ],
  },
  "BS Economics": {
    cmo: "CMO No. 23, s. 2018",
    cmoTitle: "Policies, Standards and Guidelines for the Bachelor of Science in Economics (BSEcon)",
    pqfLevel: 6,
    duration: "4 Years (8 Semesters, 144-150 units)",
    alignedTracks: ["ABM", "STEM"],
    relatedSubjects: ["Mathematics", "English", "Science"],
    coeField: "Economics",
    professionalLicense: "No government licensure; eligible for economic/finance certifications",
    guidelines: [
      "Per CHED policies, BSEcon covers microeconomics, macroeconomics, econometrics, and development economics.",
      "Strong quantitative skills from ABM or STEM are weighted heavily per CHED admission guidelines.",
      "Complete a thesis or research project aligned with CHED research outcomes.",
      "Graduates often pursue graduate studies or enter government (NEDA, BSP), banking, or consulting.",
      "CHED encourages participation in economic research and policy analysis.",
    ],
  },
  "BS Hospitality Management": {
    cmo: "CMO No. 24, s. 2015",
    cmoTitle: "Policies, Standards and Guidelines for the Bachelor of Science in Hospitality Management (BSHM)",
    pqfLevel: 6,
    duration: "4 Years (8 Semesters, 144-150 units)",
    alignedTracks: ["ABM", "GAS", "TVL-HE"],
    relatedSubjects: ["English", "Specialized Subjects", "Mathematics"],
    coeField: "Hospitality Management",
    professionalLicense: "No government licensure; eligible for hospitality certifications (AHLEI)",
    guidelines: [
      "Per CMO No. 24, s. 2015, BSHM covers lodging, food and beverage, events, and tourism operations.",
      "Complete 600 hours of OJT in CHED-accredited hospitality establishments.",
      "CHED encourages international internships (e.g., US J1, Singapore) for global exposure.",
      "Industry certifications (AHLEI, ServSafe) complement the BSHM degree per CHED guidance.",
      "Strong communication skills from ABM/HUMSS/GAS align with CHED program outcomes.",
    ],
  },
  "BS Tourism Management": {
    cmo: "CMO No. 24, s. 2015",
    cmoTitle: "Policies, Standards and Guidelines for the Bachelor of Science in Tourism Management (BSTM)",
    pqfLevel: 6,
    duration: "4 Years (8 Semesters, 144-150 units)",
    alignedTracks: ["ABM", "GAS", "TVL-HE"],
    relatedSubjects: ["English", "Specialized Subjects", "Filipino"],
    coeField: "Tourism Management",
    professionalLicense: "No government licensure; eligible for tourism/guide certifications (DOT)",
    guidelines: [
      "Per CMO No. 24, s. 2015, BSTM covers tourism planning, travel operations, and destination management.",
      "Complete 600 hours of OJT in CHED-accredited tourism establishments.",
      "CHED encourages language proficiency (Mandarin, Korean, Japanese, Spanish) for global competitiveness.",
      "DOT-accredited tour guide certifications complement the BSTM degree.",
      "Strong communication and cultural skills align with CHED program outcomes.",
    ],
  },
  "AB Psychology": {
    cmo: "CMO No. 34, s. 2021",
    cmoTitle: "Policies, Standards and Guidelines for the Bachelor of Arts in Psychology (ABPsych)",
    pqfLevel: 6,
    duration: "4 Years (8 Semesters, 126-144 units)",
    alignedTracks: ["HUMSS", "STEM"],
    relatedSubjects: ["English", "Science", "Mathematics", "Filipino"],
    coeField: "Psychology",
    professionalLicense: "Registered Psychologist / Psychometrician (PRC Board per RA 10029)",
    guidelines: [
      "Per CMO No. 34, s. 2021, AB/BS Psychology covers abnormal, clinical, developmental, and social psychology.",
      "Graduates may take the PRC Psychometrician Board Exam (eligible after graduation) and Psychologist Board Exam (with master's).",
      "Complete a supervised practicum in clinical, industrial, or educational settings per CHED requirements.",
      "HUMSS or STEM tracks both align with CHED admission guidelines for psychology.",
      "CHED Centers of Excellence in Psychology ensure curriculum alignment with RA 10029.",
    ],
  },
  "AB Political Science": {
    cmo: "CMO No. 29, s. 2021",
    cmoTitle: "Policies, Standards and Guidelines for the Bachelor of Arts in Political Science (AB PolSci)",
    pqfLevel: 6,
    duration: "4 Years (8 Semesters, 126-144 units)",
    alignedTracks: ["HUMSS", "GAS"],
    relatedSubjects: ["English", "Filipino", "Specialized Subjects"],
    coeField: "Political Science",
    professionalLicense: "No government licensure; common pre-law pathway",
    guidelines: [
      "Per CHED policies, AB Political Science is a common pre-law pathway covering government, public policy, and law.",
      "Strong HUMSS performance in English and social sciences aligns with CHED program outcomes.",
      "Complete a thesis or research project aligned with CHED research outcomes.",
      "Graduates often pursue law school or graduate studies in public administration.",
      "CHED encourages participation in debate, model UN, and policy research.",
    ],
  },
  "AB Communication": {
    cmo: "CMO No. 27, s. 2018",
    cmoTitle: "Policies, Standards and Guidelines for the Bachelor of Arts in Communication (ABComm)",
    pqfLevel: 6,
    duration: "4 Years (8 Semesters, 126-144 units)",
    alignedTracks: ["HUMSS", "GAS"],
    relatedSubjects: ["English", "Filipino", "Specialized Subjects"],
    coeField: "Communication",
    professionalLicense: "No government licensure; eligible for media/broadcasting certifications",
    guidelines: [
      "Per CMO No. 27, s. 2018, AB Communication covers journalism, broadcasting, development communication, and new media.",
      "Complete OJT in media, corporate communications, or advertising (minimum 300 hours).",
      "Strong HUMSS performance in English and Filipino aligns with CHED program outcomes.",
      "CHED encourages building a portfolio across print, broadcast, and digital media.",
      "Industry certifications in digital marketing and content creation complement the degree.",
    ],
  },
  "AB English": {
    cmo: "CMO No. 23, s. 2018",
    cmoTitle: "Policies, Standards and Guidelines for the Bachelor of Arts in English (AB English)",
    pqfLevel: 6,
    duration: "4 Years (8 Semesters, 126-144 units)",
    alignedTracks: ["HUMSS", "GAS"],
    relatedSubjects: ["English", "Filipino", "Specialized Subjects"],
    coeField: "English Language / Literature",
    professionalLicense: "Eligible for LET (teachers); TESOL/TEFL certifications",
    guidelines: [
      "Per CHED policies, AB English covers linguistics, literature, and language education.",
      "Graduates often take the Licensure Examination for Teachers (LET) for English specialization.",
      "Strong HUMSS performance in English aligns with CHED program outcomes.",
      "Complete a thesis or research project aligned with CHED research outcomes.",
      "CHED encourages TESOL/TEFL certification for global English teaching opportunities.",
    ],
  },
  "AB History": {
    cmo: "CMO No. 23, s. 2018",
    cmoTitle: "Policies, Standards and Guidelines for the Bachelor of Arts in History (AB History)",
    pqfLevel: 6,
    duration: "4 Years (8 Semesters, 126-144 units)",
    alignedTracks: ["HUMSS", "GAS"],
    relatedSubjects: ["English", "Filipino", "Specialized Subjects"],
    coeField: "History",
    professionalLicense: "No government licensure; eligible for teaching (LET) or archival certifications",
    guidelines: [
      "Per CHED policies, AB History covers Philippine, Asian, and world history, historiography, and research methods.",
      "Strong HUMSS performance in social studies aligns with CHED program outcomes.",
      "Complete a thesis or research project aligned with CHED research outcomes.",
      "Graduates often pursue teaching (with LET), law, or graduate studies.",
      "CHED encourages engagement with the National Historical Commission and archives.",
    ],
  },
  "Bachelor of Laws (pre-law)": {
    cmo: "CMO No. 09, s. 2021",
    cmoTitle: "Policies, Standards and Guidelines for the Juris Doctor (JD) Program",
    pqfLevel: 7,
    duration: "4 Years (8 Semesters, 120+ units) after any bachelor's degree",
    alignedTracks: ["HUMSS", "ABM"],
    relatedSubjects: ["English", "Filipino", "Specialized Subjects"],
    coeField: "Law / Jurisprudence",
    professionalLicense: "Lawyer (Philippine Bar Examination administered by SC)",
    guidelines: [
      "Per CMO No. 09, s. 2021, the Juris Doctor (JD) is a graduate program requiring any bachelor's degree first.",
      "AB Political Science, AB English, AB History, or ABM Accountancy are common CHED-aligned pre-law pathways.",
      "Graduates must pass the Philippine Bar Examination administered by the Supreme Court.",
      "Strong analytical, writing, and communication skills developed in HUMSS/ABM align with CHED outcomes.",
      "CHED-recognized law schools (with Centers of Excellence in Law) provide the strongest bar preparation.",
    ],
  },
  "Bachelor of Elementary Education": {
    cmo: "CMO No. 77, s. 2017",
    cmoTitle: "Policies, Standards and Guidelines for the Bachelor of Elementary Education (BEEd)",
    pqfLevel: 6,
    duration: "4 Years (8 Semesters, 144-150 units)",
    alignedTracks: ["HUMSS", "GAS"],
    relatedSubjects: ["English", "Filipino", "Mathematics", "Science"],
    coeField: "Teacher Education (Elementary)",
    professionalLicense: "Licensed Professional Teacher (PRC LET — Elementary level)",
    guidelines: [
      "Per CMO No. 77, s. 2017, BEEd prepares graduates to teach all elementary subjects.",
      "Graduates must pass the PRC Licensure Examination for Teachers (LET) — Elementary level.",
      "Complete a minimum of 12 weeks of practice teaching in a CHED-recognized elementary school.",
      "Strong HUMSS/GAS performance across all subjects aligns with CHED program outcomes.",
      "CHED Centers of Excellence in Teacher Education ensure LET readiness.",
    ],
  },
  "Bachelor of Secondary Education": {
    cmo: "CMO No. 75, s. 2017",
    cmoTitle: "Policies, Standards and Guidelines for the Bachelor of Secondary Education (BSEd)",
    pqfLevel: 6,
    duration: "4 Years (8 Semesters, 144-150 units)",
    alignedTracks: ["HUMSS", "GAS", "STEM"],
    relatedSubjects: ["English", "Filipino", "Mathematics", "Science", "Specialized Subjects"],
    coeField: "Teacher Education (Secondary)",
    professionalLicense: "Licensed Professional Teacher (PRC LET — Secondary level)",
    guidelines: [
      "Per CMO No. 75, s. 2017, BSEd offers specializations (English, Math, Science, Social Studies, Filipino, etc.).",
      "Graduates must pass the PRC Licensure Examination for Teachers (LET) — Secondary level.",
      "Complete a minimum of 12 weeks of practice teaching in a CHED-recognized secondary school.",
      "STEM track is recommended for BSEd Math/Science specializations per CHED guidelines.",
      "CHED Centers of Excellence in Teacher Education ensure LET readiness.",
    ],
  },
  "BS Social Work": {
    cmo: "CMO No. 13, s. 2018",
    cmoTitle: "Policies, Standards and Guidelines for the Bachelor of Science in Social Work (BSSW)",
    pqfLevel: 6,
    duration: "4 Years (8 Semesters, 144-150 units)",
    alignedTracks: ["HUMSS", "GAS"],
    relatedSubjects: ["English", "Filipino", "Specialized Subjects"],
    coeField: "Social Work",
    professionalLicense: "Registered Social Worker (PRC Board Examination per RA 4373)",
    guidelines: [
      "Per CMO No. 13, s. 2018, BSSW covers human behavior, social welfare, and community development.",
      "Graduates must pass the PRC Licensure Examination for Social Workers.",
      "Complete 1,000 hours of supervised field instruction in CHED-accredited agencies per the CMO.",
      "Strong HUMSS performance in social sciences aligns with CHED program outcomes.",
      "CHED ensures curriculum alignment with RA 4373 and international social work standards.",
    ],
  },
  "BS Entertainment and Multimedia Computing": {
    cmo: "CMO No. 50, s. 2017",
    cmoTitle: "Policies, Standards and Guidelines for the BS in Entertainment and Multimedia Computing (BSEMC)",
    pqfLevel: 6,
    duration: "4 Years (8 Semesters, 144-150 units)",
    alignedTracks: ["TVL-ICT", "STEM"],
    relatedSubjects: ["ICT", "Mathematics", "Arts", "English"],
    coeField: "IT Education / Digital Arts",
    professionalLicense: "No government licensure; eligible for game/digital media certifications",
    guidelines: [
      "Per CMO No. 50, s. 2017, BSEMC offers specializations in Digital Animation and Game Development.",
      "Complete a capstone project (game or animation) as required by the CMO.",
      "Strong ICT and arts performance from TVL-ICT or STEM aligns with CHED program outcomes.",
      "Industry certifications in Unity, Unreal, or Adobe complement the degree.",
      "CHED encourages building a portfolio for global game and animation industry opportunities.",
    ],
  },
  "BS Industrial Technology": {
    cmo: "CMO No. 50, s. 2017",
    cmoTitle: "Policies, Standards and Guidelines for the BS in Industrial Technology (BSIT-IndTech)",
    pqfLevel: 6,
    duration: "4 Years (8 Semesters, 144-150 units)",
    alignedTracks: ["TVL", "GAS"],
    relatedSubjects: ["ICT", "Mathematics", "Science", "Specialized Subjects"],
    coeField: "Industrial Technology",
    professionalLicense: "Eligible for TESDA/industry certifications; no government licensure",
    guidelines: [
      "Per CHED policies, BS Industrial Technology covers electronics, automotive, electrical, and civil technology.",
      "Complete OJT aligned with TESDA and CHED requirements (minimum 300 hours).",
      "Strong TVL performance in specialized technical subjects aligns with CHED program outcomes.",
      "Graduates often pursue TESDA NC certifications to complement the degree.",
      "CHED encourages ladderized education — TVL graduates may articulate into BSIT.",
    ],
  },
  "BS Electronics Technology": {
    cmo: "CMO No. 50, s. 2017",
    cmoTitle: "Policies, Standards and Guidelines for BS in Electronics Technology (BSEST)",
    pqfLevel: 6,
    duration: "4 Years (8 Semesters, 144-150 units)",
    alignedTracks: ["TVL-ICT", "STEM"],
    relatedSubjects: ["ICT", "Mathematics", "Science"],
    coeField: "Electronics / Industrial Technology",
    professionalLicense: "Eligible for TESDA NC certifications; may pursue ECT board exam",
    guidelines: [
      "Per CHED policies, BS Electronics Technology covers electronic circuits, microprocessors, and industrial electronics.",
      "Complete OJT aligned with TESDA and CHED requirements (minimum 300 hours).",
      "Strong TVL-ICT or STEM performance aligns with CHED program outcomes.",
      "Graduates may pursue TESDA NC II/III or the PRC Electronics Technician (ECT) board exam.",
      "CHED encourages ladderized articulation from TVL-ICT strand.",
    ],
  },
};

/** Get CHED info for a program, with a sensible default fallback */
export function getChedInfo(program: string): ChedProgramInfo {
  return (
    CHED_PROGRAM_INFO[program] || {
      cmo: "Refer to latest CHED CMO",
      cmoTitle:
        "Policies, Standards and Guidelines for this program — consult the CHED website for the specific CMO.",
      pqfLevel: 6,
      duration: "4 Years (8 Semesters)",
      alignedTracks: ["STEM", "ABM", "HUMSS", "TVL", "GAS"],
      relatedSubjects: ["English", "Mathematics", "Science", "Specialized Subjects"],
      guidelines: [
        "Consult the specific CHED Memorandum Order (CMO) governing this program for full policies and standards.",
        "Complete the CHED-mandated General Education Curriculum (GEC) per CMO No. 20, s. 2013.",
        "Fulfill the Outcomes-Based Education (OBE) requirements per CMO No. 46, s. 2012.",
        "Complete NSTP (6 units) per RA 9163 and the required OJT/practicum hours.",
        "Check the CHED list of Centers of Excellence for recommended HEIs offering this program.",
      ],
    }
  );
}

/**
 * Compute CHED alignment between a student's track and a program.
 * Returns a 0-100 score and the alignment status.
 */
export function computeChedTrackAlignment(
  studentTrack: string,
  program: string
): { score: number; aligned: boolean; status: "Aligned" | "Adjacent" | "Not Aligned" } {
  const info = getChedInfo(program);
  const normalizedStudent = normalizeTrack(studentTrack);

  // Direct match
  if (info.alignedTracks.some((t) => normalizeTrack(t) === normalizedStudent)) {
    return { score: 100, aligned: true, status: "Aligned" };
  }

  // Partial / strand-level match (e.g., student STEM vs program wanting TVL-ICT)
  const studentHasStrand = normalizedStudent.includes("-");
  const trackOnly = studentHasStrand ? normalizedStudent.split("-")[0] : normalizedStudent;
  if (info.alignedTracks.some((t) => normalizeTrack(t).split("-")[0] === trackOnly)) {
    return { score: 65, aligned: true, status: "Adjacent" };
  }

  // No alignment
  return { score: 30, aligned: false, status: "Not Aligned" };
}
