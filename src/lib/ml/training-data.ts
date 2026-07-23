/**
 * Training Dataset for PathOptima Decision Tree
 * Generates realistic synthetic student records mapping SHS tracks + grades → college programs.
 *
 * Feature order: [trackEncoded, gwa, english, math, science, filipino, ict, specializedSubjects]
 */

export const FEATURE_NAMES = [
  "track",
  "gwa",
  "english",
  "math",
  "science",
  "filipino",
  "ict",
  "specializedSubjects",
] as const;

export const TRACKS = ["STEM", "ABM", "HUMSS", "TVL", "GAS"] as const;
export type Track = (typeof TRACKS)[number];

// Encode track as numeric (ordinal-ish by academic orientation)
export const TRACK_ENCODING: Record<string, number> = {
  STEM: 0,
  ABM: 1,
  HUMSS: 2,
  TVL: 3,
  GAS: 4,
};

export const COLLEGE_PROGRAMS = [
  // STEM-oriented
  "BS Computer Science",
  "BS Information Systems",
  "BS Information Technology",
  "BS Civil Engineering",
  "BS Mechanical Engineering",
  "BS Electrical Engineering",
  "BS Electronics Engineering",
  "BS Architecture",
  "BS Nursing",
  "BS Medical Technology",
  "BS Pharmacy",
  "BS Biology",
  "BS Mathematics",
  "BS Physics",
  "BS Chemistry",
  // ABM-oriented
  "BS Accountancy",
  "BS Business Administration",
  "BS Marketing Management",
  "BS Finance",
  "BS Economics",
  "BS Hospitality Management",
  "BS Tourism Management",
  // HUMSS-oriented
  "AB Psychology",
  "AB Political Science",
  "AB Communication",
  "AB English",
  "AB History",
  "Bachelor of Laws (pre-law)",
  "Bachelor of Elementary Education",
  "Bachelor of Secondary Education",
  "BS Social Work",
  // TVL-oriented
  "BS Computer Engineering",
  "BS Entertainment and Multimedia Computing",
  "BS Industrial Technology",
  "BS Electronics Technology",
] as const;

/** Random float in [min, max] rounded to 2 decimals */
function rand(min: number, max: number): number {
  return Math.round((min + Math.random() * (max - min)) * 100) / 100;
}

/** Pick a random element */
function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

/** Generate one synthetic student record */
function generateStudent(track: Track): {
  features: number[];
  label: string;
} {
  const trackCode = TRACK_ENCODING[track];

  // Generate grades depending on track orientation
  let gwa: number, english: number, math: number, science: number, filipino: number, ict: number, specialized: number;

  switch (track) {
    case "STEM":
      math = rand(85, 99);
      science = rand(85, 99);
      english = rand(80, 95);
      filipino = rand(80, 93);
      ict = rand(82, 96);
      specialized = rand(84, 98);
      gwa = rand(85, 96);
      break;
    case "ABM":
      math = rand(80, 92);
      science = rand(78, 90);
      english = rand(82, 94);
      filipino = rand(82, 93);
      ict = rand(78, 90);
      specialized = rand(83, 95);
      gwa = rand(82, 93);
      break;
    case "HUMSS":
      math = rand(75, 88);
      science = rand(76, 88);
      english = rand(86, 98);
      filipino = rand(86, 97);
      ict = rand(76, 88);
      specialized = rand(85, 97);
      gwa = rand(82, 93);
      break;
    case "TVL":
      math = rand(76, 90);
      science = rand(76, 88);
      english = rand(78, 90);
      filipino = rand(78, 90);
      ict = rand(86, 99);
      specialized = rand(85, 98);
      gwa = rand(80, 92);
      break;
    case "GAS":
    default:
      math = rand(78, 90);
      science = rand(78, 90);
      english = rand(80, 92);
      filipino = rand(80, 92);
      ict = rand(78, 90);
      specialized = rand(80, 92);
      gwa = rand(80, 91);
      break;
  }

  // Determine program based on strongest signals
  let label: string;
  if (track === "STEM") {
    if (ict >= 90 && math >= 88) label = pick(["BS Computer Science", "BS Information Systems", "BS Information Technology", "BS Computer Engineering"]);
    else if (math >= 92 && science >= 92) label = pick(["BS Civil Engineering", "BS Mechanical Engineering", "BS Electrical Engineering", "BS Electronics Engineering", "BS Architecture"]);
    else if (science >= 88 && specialized >= 88) label = pick(["BS Nursing", "BS Medical Technology", "BS Pharmacy", "BS Biology"]);
    else if (math >= 86) label = pick(["BS Mathematics", "BS Physics", "BS Chemistry"]);
    else label = pick(["BS Information Technology", "BS Biology", "BS Computer Science"]);
  } else if (track === "ABM") {
    if (math >= 88 && specialized >= 90) label = pick(["BS Accountancy", "BS Finance", "BS Economics"]);
    else if (specialized >= 88) label = pick(["BS Business Administration", "BS Marketing Management"]);
    else label = pick(["BS Hospitality Management", "BS Tourism Management", "BS Business Administration"]);
  } else if (track === "HUMSS") {
    if (english >= 92 && specialized >= 90) label = pick(["AB Communication", "AB English", "Bachelor of Laws (pre-law)"]);
    else if (specialized >= 88) label = pick(["AB Psychology", "AB Political Science", "AB History"]);
    else label = pick(["Bachelor of Elementary Education", "Bachelor of Secondary Education", "BS Social Work", "AB Psychology"]);
  } else if (track === "TVL") {
    if (ict >= 92 && math >= 84) label = pick(["BS Computer Engineering", "BS Information Technology", "BS Information Systems", "BS Electronics Technology"]);
    else if (specialized >= 88) label = pick(["BS Industrial Technology", "BS Entertainment and Multimedia Computing"]);
    else label = pick(["BS Information Technology", "BS Industrial Technology", "BS Electronics Technology"]);
  } else {
    // GAS - general
    if (math >= 86 && english >= 86) label = pick(["BS Business Administration", "BS Information Systems", "AB Psychology"]);
    else if (english >= 88) label = pick(["AB Communication", "Bachelor of Secondary Education", "AB Psychology"]);
    else label = pick(["BS Hospitality Management", "BS Tourism Management", "BS Social Work"]);
  }

  const features = [trackCode, gwa, english, math, science, filipino, ict, specialized];
  return { features, label };
}

/** Generate a full dataset of N samples */
export function generateDataset(n = 600): {
  features: number[];
  label: string;
}[] {
  const data: { features: number[]; label: string }[] = [];
  // distribute roughly evenly across tracks
  const perTrack = Math.ceil(n / TRACKS.length);
  for (const track of TRACKS) {
    for (let i = 0; i < perTrack; i++) {
      data.push(generateStudent(track));
    }
  }
  return data;
}

/** Build feature vector from user input */
export function buildFeatures(input: {
  track: string;
  gwa: number;
  english: number;
  math: number;
  science: number;
  filipino: number;
  ict: number;
  specializedSubjects: number;
}): number[] {
  return [
    TRACK_ENCODING[input.track] ?? 4,
    input.gwa,
    input.english,
    input.math,
    input.science,
    input.filipino,
    input.ict,
    input.specializedSubjects,
  ];
}

/** Comprehensive program metadata for detailed recommendations */
export type ProgramInfo = {
  description: string;
  fullDescription: string;
  careers: string[];
  careerPath: { role: string; level: "Entry" | "Mid" | "Senior" | "Executive"; years: string; description: string }[];
  coreSkills: string[];
  skillsToDevelop: string[];
  duration: string;
  curriculum: string[];
  prerequisites: string[];
  industries: string[];
  salaryRange: { entry: string; mid: string; senior: string };
  outlook: string;
  demandLevel: "Very High" | "High" | "Moderate" | "Stable";
  furtherStudy: string[];
  certifications: string[];
  guidelines: string[];
  bestForTracks: string[];
};

export const PROGRAM_INFO: Record<string, ProgramInfo> = {
  "BS Computer Science": {
    description: "Study of computation, algorithms, software engineering and computer systems.",
    fullDescription: "BS Computer Science is a 4-year program that covers the theoretical foundations of computing, algorithms, data structures, programming languages, artificial intelligence, database systems, and software engineering. Students learn to design, develop, and analyze computational systems and build robust software solutions for complex problems across industries.",
    careers: ["Software Engineer", "Data Scientist", "Systems Analyst", "AI Engineer", "Game Developer"],
    careerPath: [
      { role: "Junior Software Developer", level: "Entry", years: "0-2 years", description: "Write code, fix bugs, participate in code reviews, and learn production systems under senior guidance." },
      { role: "Software Engineer", level: "Mid", years: "2-5 years", description: "Design features, own modules, mentor juniors, and make architectural decisions for components." },
      { role: "Senior Software Engineer", level: "Senior", years: "5-8 years", description: "Lead technical projects, define architecture, conduct system design, and drive engineering best practices." },
      { role: "Staff Engineer / Tech Lead", level: "Executive", years: "8+ years", description: "Set technical direction across teams, influence product strategy, and mentor engineering organizations." },
    ],
    coreSkills: ["Programming (Python, Java, C++)", "Data Structures & Algorithms", "Database Management", "Problem Solving", "Version Control (Git)", "Object-Oriented Design"],
    skillsToDevelop: ["Cloud Computing (AWS/Azure)", "Machine Learning", "DevOps & CI/CD", "System Design", "Technical Communication", "Agile Methodologies"],
    duration: "4 Years (8 Semesters)",
    curriculum: ["Data Structures & Algorithms", "Operating Systems", "Database Management Systems", "Software Engineering", "Computer Networks", "Artificial Intelligence", "Web & Mobile Development", "Discrete Mathematics", "Theory of Computation", "Capstone Project"],
    prerequisites: ["Strong background in Mathematics", "Logical and analytical thinking", "Basic computer literacy", "Interest in problem-solving"],
    industries: ["Technology & Software", "Finance & Banking", "Healthcare IT", "E-Commerce", "Gaming", "Government", "Education", "Telecommunications"],
    salaryRange: { entry: "₱25,000 - ₱40,000/month", mid: "₱50,000 - ₱90,000/month", senior: "₱120,000 - ₱250,000+/month" },
    outlook: "Excellent. The Philippines is a top outsourcing destination and local tech startups are booming. AI, cloud, and cybersecurity are driving unprecedented demand.",
    demandLevel: "Very High",
    furtherStudy: ["MS Computer Science", "MS Data Science", "MS Artificial Intelligence", "MBA (for tech leadership)", "PhD in Computer Science"],
    certifications: ["AWS Certified Solutions Architect", "Google Cloud Professional", "Microsoft Azure Developer", "Oracle Java Certification", "Certified Ethical Hacker (CEH)"],
    guidelines: [
      "Build a strong portfolio on GitHub with personal projects, contributions to open source, and a capstone project.",
      "Master at least 2-3 programming languages (Python, JavaScript, and Java or C++ are highly recommended).",
      "Practice data structures and algorithms regularly on platforms like LeetCode, HackerRank, or Codeforces.",
      "Complete internships during your 3rd or 4th year at tech companies for real-world experience.",
      "Join hackathons, coding bootcamps, and developer communities to network and sharpen skills.",
      "Stay updated with emerging technologies like AI/ML, blockchain, and cloud-native development.",
    ],
    bestForTracks: ["STEM"],
  },
  "BS Information Systems": {
    description: "Bridges business and technology, focusing on IT solutions for organizations.",
    fullDescription: "BS Information Systems is a 4-year program that combines business management with information technology. Students learn to analyze business processes, design IT solutions, manage databases, and implement enterprise systems. The program prepares graduates to act as the vital bridge between technical teams and business stakeholders.",
    careers: ["Business Analyst", "IT Consultant", "Systems Analyst", "Project Manager", "Database Administrator"],
    careerPath: [
      { role: "Junior Business/Systems Analyst", level: "Entry", years: "0-2 years", description: "Gather requirements, document processes, assist in system testing, and support project coordination." },
      { role: "Systems Analyst / Business Analyst", level: "Mid", years: "2-5 years", description: "Lead requirements analysis, design IT solutions, manage stakeholder expectations, and oversee system implementations." },
      { role: "Senior Business Analyst / IT Project Manager", level: "Senior", years: "5-8 years", description: "Manage enterprise projects, mentor junior analysts, and align IT strategy with business objectives." },
      { role: "IT Director / Enterprise Architect", level: "Executive", years: "8+ years", description: "Define enterprise IT architecture, oversee digital transformation, and drive technology strategy at the organizational level." },
    ],
    coreSkills: ["Business Process Analysis", "Database Design (SQL)", "Project Management", "Enterprise Systems (ERP, CRM)", "Requirements Gathering", "Data Visualization"],
    skillsToDevelop: ["Agile/Scrum Methodologies", "Cloud Platforms (AWS/Azure)", "Business Intelligence Tools", "Process Automation", "Stakeholder Management", "IT Governance"],
    duration: "4 Years (8 Semesters)",
    curriculum: ["Management Information Systems", "Systems Analysis & Design", "Database Management", "Enterprise Architecture", "Project Management", "Business Intelligence", "IT Governance & Security", "Programming Fundamentals", "Operations Management", "Capstone Project"],
    prerequisites: ["Interest in both business and technology", "Analytical thinking", "Good communication skills", "Basic mathematics"],
    industries: ["Consulting Firms", "Banking & Finance", "Government", "Manufacturing", "Retail", "Healthcare", "Telecommunications"],
    salaryRange: { entry: "₱22,000 - ₱35,000/month", mid: "₱45,000 - ₱80,000/month", senior: "₱100,000 - ₱200,000+/month" },
    outlook: "Strong. Digital transformation across all industries is driving demand for professionals who can bridge business and IT.",
    demandLevel: "High",
    furtherStudy: ["MBA", "MS Information Systems", "MS Data Analytics", "Master in IT Management", "PMP Certification path"],
    certifications: ["PMP (Project Management Professional)", "CBAP (Certified Business Analysis Professional)", "ITIL Foundation", "Salesforce Administrator", "SAP Certified Associate"],
    guidelines: [
      "Develop strong communication skills to effectively bridge technical and business teams.",
      "Learn at least one BI tool (Power BI, Tableau) and SQL for data analysis.",
      "Pursue internships in consulting firms or IT departments of large corporations.",
      "Get familiar with enterprise systems like SAP, Oracle, or Salesforce through online courses.",
      "Join professional organizations like PMI Philippines to build your network.",
      "Consider pursuing PMP or CBAP certification after graduation to boost career prospects.",
    ],
    bestForTracks: ["STEM", "ABM", "GAS"],
  },
  "BS Information Technology": {
    description: "Practical application of computing technology in business and industry.",
    fullDescription: "BS Information Technology is a 4-year program focused on the practical application of computing technology to solve real-world business problems. Students learn networking, web development, system administration, cybersecurity, cloud computing, and IT support—preparing them for hands-on technology roles that keep organizations running.",
    careers: ["Network Administrator", "Web Developer", "IT Support Specialist", "Cloud Engineer", "DevOps Engineer"],
    careerPath: [
      { role: "IT Support / Junior Web Developer", level: "Entry", years: "0-2 years", description: "Provide technical support, maintain websites, configure systems, and assist with network administration." },
      { role: "Network Administrator / Full-Stack Developer", level: "Mid", years: "2-5 years", description: "Manage network infrastructure, develop web applications, automate processes, and handle system deployments." },
      { role: "Cloud Engineer / DevOps Engineer", level: "Senior", years: "5-8 years", description: "Architect cloud solutions, implement CI/CD pipelines, ensure system reliability, and lead infrastructure decisions." },
      { role: "Cloud Architect / IT Manager", level: "Executive", years: "8+ years", description: "Design enterprise cloud strategy, manage IT teams, and oversee all technology infrastructure." },
    ],
    coreSkills: ["Networking Fundamentals", "Web Development (HTML, CSS, JS)", "System Administration (Linux/Windows)", "Database Management", "Cybersecurity Basics", "Cloud Platforms"],
    skillsToDevelop: ["Containerization (Docker, Kubernetes)", "CI/CD Pipelines", "Infrastructure as Code", "Scripting (Python, Bash)", "Monitoring & Logging", "Security Best Practices"],
    duration: "4 Years (8 Semesters)",
    curriculum: ["Computer Networks", "Web Development", "System Administration", "Database Systems", "Cybersecurity", "Cloud Computing", "IT Project Management", "Network Security", "Operating Systems", "Capstone Project"],
    prerequisites: ["Interest in hands-on technology", "Problem-solving ability", "Basic computer literacy", "Patience for troubleshooting"],
    industries: ["IT Services & BPO", "Telecommunications", "Banking & Finance", "E-Commerce", "Healthcare", "Government", "Education"],
    salaryRange: { entry: "₱20,000 - ₱35,000/month", mid: "₱40,000 - ₱75,000/month", senior: "₱90,000 - ₱180,000+/month" },
    outlook: "Very strong. Cloud adoption, cybersecurity concerns, and digital transformation continue to drive demand for IT professionals.",
    demandLevel: "Very High",
    furtherStudy: ["MS Information Technology", "MS Cybersecurity", "MS Cloud Computing", "MBA (for IT management)"],
    certifications: ["AWS Certified Solutions Architect", "Cisco CCNA/CCNP", "Microsoft Certified: Azure Administrator", "CompTIA Security+", "Certified Information Systems Security Professional (CISSP)"],
    guidelines: [
      "Set up a home lab to practice networking, Linux administration, and cloud deployments.",
      "Build and deploy web projects to cloud platforms (AWS, GCP, Azure free tiers).",
      "Earn at least one industry certification (AWS, Cisco, or Microsoft) before graduating.",
      "Join IT communities and attend local tech meetups to stay current with industry trends.",
      "Seek internships at IT service providers or enterprise IT departments.",
      "Learn scripting (Python/Bash) early—automation skills are highly valued in modern IT roles.",
    ],
    bestForTracks: ["STEM", "TVL", "GAS"],
  },
  "BS Civil Engineering": {
    description: "Design, construction and maintenance of infrastructure and buildings.",
    fullDescription: "BS Civil Engineering is a 5-year program that prepares students to design, construct, supervise, and maintain infrastructure projects including roads, bridges, buildings, dams, and water systems. It is one of the oldest and broadest engineering disciplines, combining physics, mathematics, and materials science to build the physical world around us.",
    careers: ["Civil Engineer", "Structural Engineer", "Construction Manager", "Urban Planner", "Site Engineer"],
    careerPath: [
      { role: "Junior Engineer / Site Engineer", level: "Entry", years: "0-3 years", description: "Assist in project planning, conduct site inspections, prepare estimates, and work under licensed engineers." },
      { role: "Project Engineer / Structural Engineer", level: "Mid", years: "3-7 years", description: "Manage construction projects, design structural elements, coordinate contractors, and ensure compliance with codes." },
      { role: "Senior Project Manager / Lead Engineer", level: "Senior", years: "7-12 years", description: "Oversee large-scale projects, lead engineering teams, manage budgets, and liaise with government agencies." },
      { role: "Engineering Director / Construction Firm Owner", level: "Executive", years: "12+ years", description: "Run engineering firms, lead mega-projects, or hold executive positions in construction conglomerates." },
    ],
    coreSkills: ["Structural Analysis & Design", "Construction Management", "Surveying & Geomatics", "Hydraulics & Hydrology", "AutoCAD & Civil 3D", "Project Estimation"],
    skillsToDevelop: ["BIM (Building Information Modeling)", "Sustainable Design", "Risk Management", "Construction Law", "LEED Certification", "Advanced Project Management"],
    duration: "5 Years (10 Semesters)",
    curriculum: ["Engineering Mechanics", "Strength of Materials", "Structural Analysis", "Reinforced Concrete Design", "Steel Design", "Geotechnical Engineering", "Transportation Engineering", "Hydraulics", "Construction Methods", "Engineering Economics"],
    prerequisites: ["Excellent Mathematics and Physics", "Spatial reasoning", "Attention to detail", "Physical stamina for site work"],
    industries: ["Construction", "Government (DPWH, MMDA)", "Real Estate Development", "Infrastructure", "Mining", "Consulting Engineering", "Transportation"],
    salaryRange: { entry: "₱25,000 - ₱40,000/month", mid: "₱50,000 - ₱90,000/month", senior: "₱100,000 - ₱200,000+/month" },
    outlook: "Strong. Philippines' 'Build Better More' infrastructure program and private construction boom ensure sustained demand.",
    demandLevel: "High",
    furtherStudy: ["MS Civil Engineering", "MS Structural Engineering", "MS Construction Management", "MS Urban Planning", "PhD in Civil Engineering"],
    certifications: ["PRC Licensed Civil Engineer", "ASEAN Engineer", "Project Management Professional (PMP)", "LEED Accredited Professional", "OSHPD/ICC Special Inspector"],
    guidelines: [
      "Pass the PRC Civil Engineer Licensure Examination—this is mandatory to practice professionally.",
      "Master AutoCAD, Civil 3D, and at least one structural analysis software (ETABS, SAP2000).",
      "Seek OJT at reputable construction firms or government infrastructure agencies.",
      "Join the Philippine Institute of Civil Engineers (PICE) for networking and continuing education.",
      "Gain field experience early—site work is essential to understanding construction realities.",
      "Consider specializing (structural, geotechnical, transportation) through master's degree for higher positions.",
    ],
    bestForTracks: ["STEM"],
  },
  "BS Mechanical Engineering": {
    description: "Design and manufacturing of mechanical systems and machines.",
    fullDescription: "BS Mechanical Engineering is a 5-year program covering the design, analysis, manufacturing, and maintenance of mechanical systems. Students study thermodynamics, fluid mechanics, materials science, machine design, and robotics—preparing for diverse roles from automotive to energy to manufacturing.",
    careers: ["Mechanical Engineer", "Design Engineer", "Manufacturing Engineer", "Automotive Engineer", "HVAC Engineer"],
    careerPath: [
      { role: "Junior Mechanical Engineer", level: "Entry", years: "0-3 years", description: "Assist in product design, conduct testing, prepare technical drawings, and support manufacturing operations." },
      { role: "Design/Manufacturing Engineer", level: "Mid", years: "3-7 years", description: "Design mechanical components, optimize manufacturing processes, lead product development, and manage quality." },
      { role: "Senior Mechanical Engineer / Engineering Manager", level: "Senior", years: "7-12 years", description: "Lead engineering teams, oversee complex projects, drive innovation, and manage cross-functional initiatives." },
      { role: "Engineering Director / Chief Engineer", level: "Executive", years: "12+ years", description: "Set engineering strategy, manage large organizations, and drive technological innovation at the enterprise level." },
    ],
    coreSkills: ["Machine Design", "Thermodynamics", "Fluid Mechanics", "Materials Science", "CAD (SolidWorks, AutoCAD)", "Manufacturing Processes"],
    skillsToDevelop: ["Finite Element Analysis (FEA)", "Robotics & Automation", "3D Printing/Additive Manufacturing", "Lean Manufacturing", "Computational Fluid Dynamics (CFD)", "Project Management"],
    duration: "5 Years (10 Semesters)",
    curriculum: ["Engineering Mechanics", "Thermodynamics", "Fluid Mechanics", "Machine Design", "Materials Science & Engineering", "Heat Transfer", "Manufacturing Processes", "Refrigeration & Air Conditioning", "Instrumentation & Control", "Mechanical Engineering Design Project"],
    prerequisites: ["Excellent Mathematics and Physics", "Spatial reasoning", "Hands-on mechanical aptitude", "Problem-solving mindset"],
    industries: ["Manufacturing", "Automotive", "Energy & Power", "Aerospace", "HVAC", "Oil & Gas", "Robotics", "Consumer Products"],
    salaryRange: { entry: "₱25,000 - ₱40,000/month", mid: "₱50,000 - ₱90,000/month", senior: "₱100,000 - ₱200,000+/month" },
    outlook: "Steady. Manufacturing resurgence and growth in automotive, energy, and automation sectors sustain demand.",
    demandLevel: "High",
    furtherStudy: ["MS Mechanical Engineering", "MS Manufacturing Engineering", "MS Robotics", "MS Energy Engineering", "MBA"],
    certifications: ["PRC Licensed Mechanical Engineer", "Six Sigma Green/Black Belt", "SolidWorks Certification", "Certified Energy Manager (CEM)", "ASME Certifications"],
    guidelines: [
      "Pass the PRC Mechanical Engineer Licensure Examination to practice professionally.",
      "Master at least one 3D CAD software (SolidWorks, CATIA, or Autodesk Inventor).",
      "Join the Philippine Society of Mechanical Engineers (PSME) for professional development.",
      "Seek OJT at manufacturing plants, automotive companies, or HVAC firms.",
      "Learn Lean Manufacturing and Six Sigma methodologies—highly valued in industry.",
      "Consider specializing in emerging areas like robotics, renewable energy, or additive manufacturing.",
    ],
    bestForTracks: ["STEM"],
  },
  "BS Electrical Engineering": {
    description: "Study of electrical systems, power generation and electronics.",
    fullDescription: "BS Electrical Engineering is a 5-year program focused on the study and application of electricity, electronics, and electromagnetism. Students learn power generation and distribution, circuit design, control systems, and renewable energy—preparing for critical roles in powering modern society.",
    careers: ["Electrical Engineer", "Power Engineer", "Control Systems Engineer", "Renewable Energy Engineer"],
    careerPath: [
      { role: "Junior Electrical Engineer", level: "Entry", years: "0-3 years", description: "Assist in electrical system design, conduct testing, prepare specifications, and support installation projects." },
      { role: "Electrical Design/Power Engineer", level: "Mid", years: "3-7 years", description: "Design electrical systems, manage power distribution projects, ensure compliance, and supervise installations." },
      { role: "Senior Electrical Engineer / Project Manager", level: "Senior", years: "7-12 years", description: "Lead major electrical projects, manage engineering teams, and oversee complex power systems." },
      { role: "Engineering Director / Power Systems Consultant", level: "Executive", years: "12+ years", description: "Lead engineering organizations, consult on mega-projects, and shape energy infrastructure strategy." },
    ],
    coreSkills: ["Circuit Analysis & Design", "Power Systems", "Control Systems", "Electrical Machines", "Power Electronics", "Electrical Safety Codes"],
    skillsToDevelop: ["Renewable Energy Systems", "Smart Grid Technology", "PLC Programming", "Power System Simulation (ETAP)", "Energy Storage Systems", "Electric Vehicle Technology"],
    duration: "5 Years (10 Semesters)",
    curriculum: ["Electric Circuits", "Electromagnetics", "Electrical Machines", "Power Systems", "Control Systems", "Power Electronics", "Electrical Installation Design", "Renewable Energy", "Instrumentation", "Electrical Engineering Design Project"],
    prerequisites: ["Excellent Mathematics and Physics", "Strong analytical skills", "Safety consciousness", "Attention to detail"],
    industries: ["Power & Energy", "Utilities (MERALCO, NGCP)", "Construction", "Manufacturing", "Telecommunications", "Renewable Energy", "Oil & Gas"],
    salaryRange: { entry: "₱25,000 - ₱42,000/month", mid: "₱50,000 - ₱95,000/month", senior: "₱100,000 - ₱220,000+/month" },
    outlook: "Strong. Renewable energy transition, smart grids, and electric vehicle infrastructure are driving demand.",
    demandLevel: "High",
    furtherStudy: ["MS Electrical Engineering", "MS Power Systems", "MS Renewable Energy", "MS Control Systems", "PhD in Electrical Engineering"],
    certifications: ["PRC Licensed Electrical Engineer", "Registered Master Electrician", "PEEC Certification", "NEC Code Certification", "Renewable Energy Professional Certification"],
    guidelines: [
      "Pass the PRC Electrical Engineer Licensure Examination—mandatory for professional practice.",
      "Learn power system simulation software like ETAP or PSS/E.",
      "Join the Institute of Integrated Electrical Engineers (IIEE) of the Philippines.",
      "Seek OJT at power utilities (MERALCO, NGCP) or electrical contracting firms.",
      "Stay current with renewable energy trends—solar and wind are growth areas.",
      "Understand the Philippine Electrical Code (PEC) thoroughly for design and safety compliance.",
    ],
    bestForTracks: ["STEM"],
  },
  "BS Electronics Engineering": {
    description: "Design of electronic circuits, devices and communication systems.",
    fullDescription: "BS Electronics Engineering is a 5-year program covering electronic circuits, communications systems, digital signal processing, microcontrollers, and embedded systems. Graduates design the electronic devices and communication networks that power modern technology.",
    careers: ["Electronics Engineer", "Embedded Systems Engineer", "Telecommunications Engineer", "RF Engineer"],
    careerPath: [
      { role: "Junior Electronics Engineer", level: "Entry", years: "0-3 years", description: "Assist in circuit design, test prototypes, troubleshoot electronics, and support product development." },
      { role: "Embedded/Telecom Engineer", level: "Mid", years: "3-7 years", description: "Design embedded systems, develop telecom solutions, optimize RF systems, and lead hardware projects." },
      { role: "Senior Electronics Engineer / Tech Lead", level: "Senior", years: "7-12 years", description: "Lead complex hardware projects, architect embedded solutions, and manage engineering teams." },
      { role: "Engineering Director / Hardware Architect", level: "Executive", years: "12+ years", description: "Define hardware strategy, lead R&D organizations, and drive technological innovation." },
    ],
    coreSkills: ["Electronic Circuit Design", "Digital Signal Processing", "Microcontrollers & Embedded Systems", "Telecommunications", "PCB Design", "RF Engineering"],
    skillsToDevelop: ["IoT Development", "VLSI Design", "FPGA Programming", "5G & Beyond Technologies", "Embedded Linux", "Wireless Protocols"],
    duration: "5 Years (10 Semesters)",
    curriculum: ["Electronic Devices & Circuits", "Digital Electronics", "Signals & Systems", "Communications Theory", "Microcontrollers", "Digital Signal Processing", "Antennas & Wave Propagation", "Control Systems", "Integrated Circuits Design", "Electronics Engineering Design Project"],
    prerequisites: ["Excellent Mathematics and Physics", "Interest in electronics", "Attention to detail", "Logical thinking"],
    industries: ["Semiconductor & Electronics Manufacturing", "Telecommunications (Globe, Smart)", "Consumer Electronics", "Aerospace & Defense", "IoT", "Automotive"],
    salaryRange: { entry: "₱25,000 - ₱42,000/month", mid: "₱50,000 - ₱95,000/month", senior: "₱100,000 - ₱220,000+/month" },
    outlook: "Very strong. Philippines is a major semiconductor manufacturing hub; IoT and 5G are driving new demand.",
    demandLevel: "Very High",
    furtherStudy: ["MS Electronics Engineering", "MS Embedded Systems", "MS Telecommunications", "MS VLSI Design", "PhD in Electronics Engineering"],
    certifications: ["PRC Licensed Electronics Engineer", "Cisco CCNA/CCNP", "Embedded Systems Certification", "ARM Accredited Engineer", "Certified Wireless Network Expert"],
    guidelines: [
      "Pass the PRC Electronics Engineer Licensure Examination.",
      "Master PCB design software (Altium, KiCad) and embedded programming (C, Arduino, STM32).",
      "Join the Institute of Electronics Engineers of the Philippines (IECEP).",
      "Seek OJT at semiconductor firms (Texas Instruments, Intel Philippines) or telecom companies.",
      "Build personal electronics projects (IoT devices, robots) to showcase practical skills.",
      "Learn about IoT, 5G, and embedded AI—these are high-growth specialization areas.",
    ],
    bestForTracks: ["STEM"],
  },
  "BS Architecture": {
    description: "Art and science of designing buildings and spaces.",
    fullDescription: "BS Architecture is a 5-year program that combines art, science, and technology to design buildings and physical spaces. Students learn architectural design, building construction, urban planning, and sustainable design—preparing to shape the built environment.",
    careers: ["Architect", "Urban Designer", "Interior Designer", "Project Architect", "Landscape Architect"],
    careerPath: [
      { role: "Junior Architect / Draftsman", level: "Entry", years: "0-3 years", description: "Create drawings, build 3D models, assist in design development, and support project documentation." },
      { role: "Design Architect / Project Architect", level: "Mid", years: "3-7 years", description: "Lead design concepts, manage projects, coordinate with engineers, and oversee construction documents." },
      { role: "Senior Architect / Design Principal", level: "Senior", years: "7-15 years", description: "Lead major projects, manage design teams, and establish design reputation in the industry." },
      { role: "Firm Principal / Owner", level: "Executive", years: "15+ years", description: "Own and operate architecture firms, shape city skylines, and influence urban development policy." },
    ],
    coreSkills: ["Architectural Design", "Building Construction", "3D Modeling (SketchUp, Revit)", "Architectural Drawing (AutoCAD)", "Building Codes & Regulations", "Sustainable Design"],
    skillsToDevelop: ["BIM (Revit, ArchiCAD)", "Parametric Design (Grasshopper)", "Urban Planning", "Interior Design", "Construction Project Management", "Green Building (LEED)"],
    duration: "5 Years (10 Semesters)",
    curriculum: ["Architectural Design", "Building Construction", "Architectural Drawing", "History of Architecture", "Structural Design for Architects", "Building Materials", "Urban Planning", "Interior Design", "Site Planning", "Architectural Thesis"],
    prerequisites: ["Drawing/sketching ability", "Spatial and visual intelligence", "Creativity", "Mathematics and basic physics", "Attention to detail"],
    industries: ["Architecture Firms", "Construction & Real Estate", "Government (LGUs, planning offices)", "Interior Design", "Urban Development", "Heritage Conservation"],
    salaryRange: { entry: "₱20,000 - ₱35,000/month", mid: "₱45,000 - ₱85,000/month", senior: "₱100,000 - ₱250,000+/month" },
    outlook: "Steady. Construction boom and urban development projects sustain demand for licensed architects.",
    demandLevel: "High",
    furtherStudy: ["Master of Architecture", "MS Urban Planning", "MS Interior Design", "Master in Tropical Architecture", "MS Sustainable Design"],
    certifications: ["PRC Licensed Architect", "LEED Accredited Professional", "BERDE Professional", "ASEAN Architect", "NCARB Certification (for international practice)"],
    guidelines: [
      "Pass the PRC Architect Licensure Examination—required to practice and sign documents.",
      "Build a strong design portfolio showcasing your best studio projects and personal work.",
      "Master Revit, AutoCAD, and SketchUp—these are industry-standard tools.",
      "Join the United Architects of the Philippines (UAP) for professional networking.",
      "Seek apprenticeship at established architecture firms for diverse project exposure.",
      "Understand the National Building Code and local zoning regulations thoroughly.",
    ],
    bestForTracks: ["STEM"],
  },
  "BS Nursing": {
    description: "Healthcare profession focused on patient care and wellness.",
    fullDescription: "BS Nursing is a 4-year program that prepares students to become professional registered nurses. Students learn anatomy, physiology, pharmacology, patient care, community health, and clinical practice—preparing for vital roles in hospitals, clinics, and community healthcare settings.",
    careers: ["Registered Nurse", "Clinical Nurse", "Nurse Educator", "Public Health Nurse", "Nurse Administrator"],
    careerPath: [
      { role: "Staff Nurse", level: "Entry", years: "0-3 years", description: "Provide direct patient care, administer medications, monitor vitals, and assist physicians in hospital units." },
      { role: "Charge Nurse / Specialized Nurse", level: "Mid", years: "3-7 years", description: "Manage nursing units, specialize (ICU, OR, ER), mentor new nurses, and coordinate patient care." },
      { role: "Nurse Supervisor / Nurse Educator", level: "Senior", years: "7-15 years", description: "Manage nursing departments, develop training programs, and ensure quality of care standards." },
      { role: "Director of Nursing / Chief Nursing Officer", level: "Executive", years: "15+ years", description: "Lead nursing organizations, shape healthcare policy, and oversee multi-facility nursing operations." },
    ],
    coreSkills: ["Patient Care & Assessment", "Clinical Procedures", "Pharmacology", "Communication & Empathy", "Infection Control", "Electronic Health Records"],
    skillsToDevelop: ["Specialized Care (ICU, ER, OR)", "Critical Care Nursing", "Health Informatics", "Nursing Leadership", "Evidence-Based Practice", "Cultural Competence"],
    duration: "4 Years (8 Semesters) + Clinical Rotations",
    curriculum: ["Anatomy & Physiology", "Microbiology", "Pharmacology", "Fundamentals of Nursing", "Medical-Surgical Nursing", "Maternal & Child Nursing", "Community Health Nursing", "Mental Health Nursing", "Nursing Leadership & Management", "Nursing Research"],
    prerequisites: ["Strong science background (Biology, Chemistry)", "Compassion and empathy", "Physical and emotional stamina", "Good communication skills"],
    industries: ["Hospitals & Medical Centers", "Clinics", "Community Health", "Schools & Universities", "Home Healthcare", "Military", "International Healthcare"],
    salaryRange: { entry: "₱18,000 - ₱30,000/month", mid: "₱35,000 - ₱60,000/month", senior: "₱70,000 - ₱150,000+/month" },
    outlook: "Very strong. Global nursing shortage and Philippines' position as top exporter of nurses ensure excellent opportunities locally and abroad.",
    demandLevel: "Very High",
    furtherStudy: ["Master of Science in Nursing (MSN)", "Doctor of Nursing Practice (DNP)", "MS in Public Health", "Specialization in Nurse Anesthesia", "PhD in Nursing"],
    certifications: ["PRC Registered Nurse (NCLEX for US)", "BLS & ACLS Certification", "Critical Care Registered Nurse (CCRN)", "NCLEX-RN (for US practice)", "IELTS/TOEFL (for abroad)"],
    guidelines: [
      "Pass the PRC Nurse Licensure Examination (Board Exam for Nurses).",
      "Prepare for NCLEX-RN early if you plan to work abroad (especially USA).",
      "Complete all clinical rotations seriously—they're your bridge to professional practice.",
      "Get BLS, ACLS, and other clinical certifications to boost employability.",
      "Consider specializing (ICU, ER, OR, NICU) for better career growth and salary.",
      "Maintain physical and mental health—nursing is demanding and requires self-care.",
    ],
    bestForTracks: ["STEM"],
  },
  "BS Medical Technology": {
    description: "Clinical laboratory science for disease diagnosis and research.",
    fullDescription: "BS Medical Technology (MedTech) is a 4-year program that trains students in clinical laboratory science. Students learn to perform diagnostic tests, analyze body fluids, manage laboratory equipment, and support disease diagnosis—playing a critical behind-the-scenes role in healthcare.",
    careers: ["Medical Technologist", "Laboratory Manager", "Research Scientist", "Pathology Technician"],
    careerPath: [
      { role: "Medical Technologist I", level: "Entry", years: "0-3 years", description: "Perform routine laboratory tests, operate analyzers, ensure quality control, and assist pathologists." },
      { role: "Senior Medical Technologist", level: "Mid", years: "3-7 years", description: "Perform complex tests, train junior staff, manage specialized sections (chemistry, microbiology), and ensure compliance." },
      { role: "Laboratory Supervisor / Section Head", level: "Senior", years: "7-12 years", description: "Manage laboratory operations, oversee quality systems, and implement new testing methodologies." },
      { role: "Laboratory Director / Pathologist", level: "Executive", years: "12+ years", description: "Direct clinical laboratories, set policies, and pursue advanced pathology practice (with further study)." },
    ],
    coreSkills: ["Clinical Chemistry", "Hematology", "Microbiology", "Clinical Microscopy", "Immunology", "Laboratory Management"],
    skillsToDevelop: ["Molecular Diagnostics (PCR)", "Laboratory Information Systems", "Quality Management (ISO 15189)", "Research Methods", "Bioinformatics", "Advanced Instrumentation"],
    duration: "4 Years (8 Semesters) + Internship",
    curriculum: ["Clinical Chemistry", "Hematology", "Microbiology & Parasitology", "Clinical Microscopy", "Immunohematology (Blood Banking)", "Immunology & Serology", "Histopathology", "Laboratory Management", "MedTech Research", "Clinical Internship"],
    prerequisites: ["Strong Biology and Chemistry", "Attention to detail", "Laboratory aptitude", "Patience for repetitive precise work"],
    industries: ["Hospitals & Diagnostic Centers", "Research Laboratories", "Public Health", "Pharmaceutical Companies", "Blood Banks", "Forensic Laboratories"],
    salaryRange: { entry: "₱18,000 - ₱28,000/month", mid: "₱30,000 - ₱50,000/month", senior: "₱60,000 - ₱120,000+/month" },
    outlook: "Stable. Healthcare expansion and diagnostic technology advancement sustain steady demand.",
    demandLevel: "High",
    furtherStudy: ["MS Medical Technology", "Doctor of Medicine (MD)", "MS Clinical Laboratory Science", "MS Public Health", "PhD in Biomedical Sciences"],
    certifications: ["PRC Registered Medical Technologist", "ASCP Certification (international)", "ISO 15189 Internal Auditor", "BLS Certification", "Specialty Certifications (Microbiology, Chemistry)"],
    guidelines: [
      "Pass the PRC Medical Technologist Licensure Examination.",
      "Take your internship seriously—it's where you gain critical hands-on experience.",
      "Master automated analyzers and laboratory information systems.",
      "Join the Philippine Association of Medical Technologists (PAMET).",
      "Stay updated with molecular diagnostics (PCR, next-gen sequencing)—this is the future of the field.",
      "Consider MedTech as a pre-med path if you aspire to become a doctor.",
    ],
    bestForTracks: ["STEM"],
  },
  "BS Pharmacy": {
    description: "Science of preparing and dispensing medicinal drugs.",
    fullDescription: "BS Pharmacy is a 4-year program that prepares students to become licensed pharmacists. Students learn pharmacology, pharmaceutical chemistry, drug formulation, and patient counseling—ensuring safe and effective medication use in community and clinical settings.",
    careers: ["Pharmacist", "Clinical Pharmacist", "Pharmaceutical Researcher", "Drug Safety Officer"],
    careerPath: [
      { role: "Pharmacist (Community/Hospital)", level: "Entry", years: "0-3 years", description: "Dispense medications, counsel patients, manage inventory, and ensure safe drug use." },
      { role: "Clinical Pharmacist / Industry Pharmacist", level: "Mid", years: "3-7 years", description: "Provide clinical drug therapy management, work in pharmaceutical companies, or manage pharmacy operations." },
      { role: "Senior Pharmacist / Pharmacy Manager", level: "Senior", years: "7-12 years", description: "Manage pharmacy departments, oversee drug safety programs, or lead pharmaceutical industry teams." },
      { role: "Pharmacy Director / Pharmaceutical Executive", level: "Executive", years: "12+ years", description: "Direct pharmacy operations in hospitals, lead pharmaceutical companies, or shape drug policy." },
    ],
    coreSkills: ["Pharmacology", "Pharmaceutical Chemistry", "Pharmacokinetics", "Drug Interactions", "Patient Counseling", "Pharmacy Law & Ethics"],
    skillsToDevelop: ["Clinical Pharmacy Practice", "Pharmacovigilance", "Pharmaceutical Manufacturing", "Regulatory Affairs", "Compounding", "Pharmacy Informatics"],
    duration: "4 Years (8 Semesters) + Internship",
    curriculum: ["Pharmaceutical Chemistry", "Pharmacology", "Pharmaceutics", "Pharmacognosy", "Clinical Pharmacy", "Pharmacy Law & Ethics", "Pharmaceutical Calculations", "Biopharmaceutics", "Hospital Pharmacy", "Community Pharmacy"],
    prerequisites: ["Strong Chemistry and Biology", "Attention to detail", "Good communication skills", "Ethical mindset"],
    industries: ["Community Pharmacies (Mercury Drug, Watsons)", "Hospitals", "Pharmaceutical Manufacturing", "Regulatory Agencies (FDA)", "Research", "Academia"],
    salaryRange: { entry: "₱18,000 - ₱28,000/month", mid: "₱30,000 - ₱50,000/month", senior: "₱60,000 - ₱130,000+/month" },
    outlook: "Stable. Growing healthcare needs and pharmaceutical industry expansion maintain steady demand.",
    demandLevel: "High",
    furtherStudy: ["Doctor of Pharmacy (PharmD)", "MS Clinical Pharmacy", "MS Pharmaceutical Sciences", "MS Pharmacology", "PhD in Pharmaceutical Sciences"],
    certifications: ["PRC Registered Pharmacist", "Board Certified Pharmacotherapy Specialist (BCPS)", "Certified Geriatric Pharmacist (CGP)", "FDA Regulatory Affairs Certification"],
    guidelines: [
      "Pass the PRC Pharmacist Licensure Examination.",
      "Complete your internship in both community and hospital settings for diverse experience.",
      "Join the Philippine Pharmacists Association (PPhA).",
      "Develop strong patient counseling skills—pharmacists are key healthcare educators.",
      "Stay current with new drugs, drug interactions, and evidence-based guidelines.",
      "Consider the Doctor of Pharmacy (PharmD) program for advanced clinical roles.",
    ],
    bestForTracks: ["STEM"],
  },
  "BS Biology": {
    description: "Study of living organisms and their interactions.",
    fullDescription: "BS Biology is a 4-year program that explores living organisms from molecular to ecosystem levels. Students study genetics, microbiology, ecology, and cell biology—preparing for diverse careers in research, healthcare, environmental science, and biotechnology.",
    careers: ["Biologist", "Researcher", "Microbiologist", "Marine Biologist", "Medical Student"],
    careerPath: [
      { role: "Research Assistant / Laboratory Technician", level: "Entry", years: "0-3 years", description: "Conduct experiments, collect data, maintain laboratory equipment, and support senior researchers." },
      { role: "Research Associate / Field Biologist", level: "Mid", years: "3-7 years", description: "Design experiments, lead field studies, publish findings, and manage research projects." },
      { role: "Senior Researcher / Principal Investigator", level: "Senior", years: "7-15 years", description: "Lead research programs, secure grants, mentor teams, and establish scientific reputation." },
      { role: "Research Director / Professor", level: "Executive", years: "15+ years", description: "Direct research institutions, lead academic departments, and shape scientific policy." },
    ],
    coreSkills: ["Laboratory Techniques", "Microscopy", "Genetics & Molecular Biology", "Scientific Writing", "Statistical Analysis", "Field Research Methods"],
    skillsToDevelop: ["Bioinformatics", "Biotechnology", "CRISPR & Gene Editing", "Environmental Monitoring", "GIS for Ecology", "Scientific Communication"],
    duration: "4 Years (8 Semesters)",
    curriculum: ["General Biology", "Cell Biology", "Genetics", "Microbiology", "Ecology", "Evolutionary Biology", "Plant Biology", "Animal Biology", "Biostatistics", "Research Methods & Thesis"],
    prerequisites: ["Strong Biology and Chemistry", "Curiosity about living systems", "Laboratory aptitude", "Patience for research"],
    industries: ["Research Institutions", "Healthcare & Medicine", "Biotechnology", "Environmental Conservation", "Agriculture", "Pharmaceuticals", "Education"],
    salaryRange: { entry: "₱18,000 - ₱28,000/month", mid: "₱30,000 - ₱55,000/month", senior: "₱60,000 - ₱130,000+/month" },
    outlook: "Growing. Biotechnology, environmental science, and pandemic preparedness are expanding opportunities.",
    demandLevel: "Moderate",
    furtherStudy: ["Doctor of Medicine (MD)", "MS Biology", "MS Biotechnology", "MS Microbiology", "MS Marine Biology", "PhD in Biology"],
    certifications: ["Medical Technologist (if pre-med path)", "Biotechnology Certifications", "Wildlife Biology Certification", "Laboratory Safety Certification"],
    guidelines: [
      "Biology is an excellent pre-med program—maintain high grades if you plan to pursue medicine.",
      "Get involved in research projects and publish in journals as early as possible.",
      "Master laboratory techniques: PCR, gel electrophoresis, microscopy, cell culture.",
      "Join the Biology Teachers Association or Philippine Society for Microbiology.",
      "Complete internships at research institutions (UP, UST) or biotech companies.",
      "Consider specializing (marine biology, genetics, microbiology) through master's for better opportunities.",
    ],
    bestForTracks: ["STEM"],
  },
  "BS Mathematics": {
    description: "Advanced study of mathematical theories and applications.",
    fullDescription: "BS Mathematics is a 4-year program covering pure and applied mathematics, including calculus, linear algebra, abstract algebra, real analysis, and statistics. Graduates pursue careers in data science, finance, research, and education where analytical thinking is prized.",
    careers: ["Mathematician", "Statistician", "Actuary", "Data Analyst", "Cryptographer"],
    careerPath: [
      { role: "Data Analyst / Junior Statistician", level: "Entry", years: "0-3 years", description: "Analyze data, build models, create reports, and support decision-making with statistical insights." },
      { role: "Data Scientist / Actuarial Analyst", level: "Mid", years: "3-7 years", description: "Develop predictive models, conduct actuarial valuations, and lead analytical projects." },
      { role: "Senior Data Scientist / Actuary", level: "Senior", years: "7-12 years", description: "Lead data science teams, achieve actuarial fellowship, and drive data strategy." },
      { role: "Chief Data Officer / Chief Actuary", level: "Executive", years: "12+ years", description: "Lead enterprise analytics, shape data-driven culture, or head actuarial departments." },
    ],
    coreSkills: ["Advanced Calculus", "Linear Algebra", "Probability & Statistics", "Mathematical Modeling", "Programming (Python, R)", "Data Analysis"],
    skillsToDevelop: ["Machine Learning", "Actuarial Science", "Operations Research", "Cryptocurrency & Blockchain", "Quantitative Finance", "Data Visualization"],
    duration: "4 Years (8 Semesters)",
    curriculum: ["Calculus", "Linear Algebra", "Abstract Algebra", "Real Analysis", "Probability & Statistics", "Differential Equations", "Discrete Mathematics", "Number Theory", "Mathematical Modeling", "Operations Research"],
    prerequisites: ["Excellent Mathematics", "Logical and abstract thinking", "Problem-solving ability", "Persistence with complex problems"],
    industries: ["Finance & Banking", "Insurance", "Technology", "Research & Academia", "Government Statistics", "Data Science", "Education"],
    salaryRange: { entry: "₱22,000 - ₱35,000/month", mid: "₱45,000 - ₱85,000/month", senior: "₱100,000 - ₱200,000+/month" },
    outlook: "Strong. Data science, AI, and fintech growth are driving demand for mathematical talent.",
    demandLevel: "High",
    furtherStudy: ["MS Mathematics", "MS Data Science", "MS Statistics", "MS Actuarial Science", "PhD in Mathematics"],
    certifications: ["Associate of the Society of Actuaries (ASA)", "SAS Certified Data Scientist", "Google Data Analytics Certificate", "CFA (for finance path)"],
    guidelines: [
      "Master programming languages Python and R—essential for applied math careers.",
      "If interested in actuarial science, start taking SOA/CAS exams early.",
      "Participate in mathematics competitions (Putnam, IMO qualifiers) to sharpen skills.",
      "Seek internships at banks, insurance companies, or tech firms.",
      "Build a data science portfolio with real-world projects on Kaggle.",
      "Consider teaching or tutoring—math educators are always in demand.",
    ],
    bestForTracks: ["STEM"],
  },
  "BS Physics": {
    description: "Study of matter, energy and the fundamental forces of nature.",
    fullDescription: "BS Physics is a 4-year program that explores the fundamental laws governing matter, energy, space, and time. Students study classical mechanics, electromagnetism, quantum mechanics, and thermodynamics—developing powerful analytical and problem-solving abilities valued across industries.",
    careers: ["Physicist", "Research Scientist", "Astronomer", "Acoustic Engineer", "Data Scientist"],
    careerPath: [
      { role: "Research Assistant / Data Analyst", level: "Entry", years: "0-3 years", description: "Support research experiments, analyze data, develop computational models, and assist with publications." },
      { role: "Researcher / Data Scientist / Engineer", level: "Mid", years: "3-7 years", description: "Lead research projects, develop physics-based applications, or pivot to data science and engineering roles." },
      { role: "Senior Researcher / Principal Scientist", level: "Senior", years: "7-12 years", description: "Lead research programs, develop innovative technologies, and mentor junior scientists." },
      { role: "Research Director / Professor", level: "Executive", years: "12+ years", description: "Direct research institutions, lead academic departments, or hold chief scientist roles in industry." },
    ],
    coreSkills: ["Classical Mechanics", "Electromagnetism", "Quantum Mechanics", "Mathematical Physics", "Computational Physics", "Experimental Design"],
    skillsToDevelop: ["Programming (Python, MATLAB, C++)", "Machine Learning", "Data Science", "Materials Science", "Optics & Photonics", "Scientific Computing"],
    duration: "4 Years (8 Semesters)",
    curriculum: ["Classical Mechanics", "Electromagnetism", "Thermodynamics", "Quantum Mechanics", "Statistical Physics", "Mathematical Physics", "Optics", "Solid State Physics", "Computational Physics", "Research Methods & Thesis"],
    prerequisites: ["Excellent Mathematics and Physics", "Abstract and analytical thinking", "Computational aptitude", "Curiosity about natural laws"],
    industries: ["Research & Academia", "Technology & Semiconductor", "Aerospace & Defense", "Energy", "Data Science", "Medical Physics", "Finance (Quant)"],
    salaryRange: { entry: "₱22,000 - ₱35,000/month", mid: "₱45,000 - ₱85,000/month", senior: "₱100,000 - ₱200,000+/month" },
    outlook: "Moderate. Specialized fields like semiconductor, medical physics, and data science offer strong opportunities.",
    demandLevel: "Moderate",
    furtherStudy: ["MS Physics", "MS Astrophysics", "MS Medical Physics", "MS Data Science", "PhD in Physics"],
    certifications: ["Medical Physics Certification", "Data Science Certifications", "SAS/Python Analytics Certifications", "Radiation Safety Officer Certification"],
    guidelines: [
      "Physics graduates excel in data science—complement your degree with Python and ML skills.",
      "Join the Samahang Pisika ng Pilipinas (SPP) for research networking.",
      "Participate in research projects at the Philippine Nuclear Research Institute or PAGASA.",
      "Consider medical physics specialization—growing demand in cancer treatment centers.",
      "Pursue master's or PhD for research and academic career paths.",
      "Develop computational skills—modern physics is heavily computational.",
    ],
    bestForTracks: ["STEM"],
  },
  "BS Chemistry": {
    description: "Study of matter, its properties and transformations.",
    fullDescription: "BS Chemistry is a 4-year program that explores the composition, structure, properties, and reactions of matter. Students learn analytical, organic, inorganic, and physical chemistry—preparing for diverse careers in research, industry, forensics, and quality control.",
    careers: ["Chemist", "Analytical Chemist", "Quality Control Analyst", "Forensic Scientist", "Materials Scientist"],
    careerPath: [
      { role: "Laboratory Analyst / QC Chemist", level: "Entry", years: "0-3 years", description: "Conduct chemical analyses, operate instruments, ensure product quality, and maintain lab records." },
      { role: "Research Chemist / Senior Analyst", level: "Mid", years: "3-7 years", description: "Develop analytical methods, lead research projects, and mentor junior chemists." },
      { role: "Senior Chemist / Lab Manager", level: "Senior", years: "7-12 years", description: "Manage laboratories, oversee R&D programs, and ensure regulatory compliance." },
      { role: "R&D Director / Chemistry Professor", level: "Executive", years: "12+ years", description: "Lead research organizations, direct industrial R&D, or hold academic leadership positions." },
    ],
    coreSkills: ["Analytical Chemistry", "Organic Chemistry", "Instrumental Analysis", "Laboratory Techniques", "Quality Assurance", "Chemical Safety"],
    skillsToDevelop: ["Chromatography (HPLC, GC)", "Spectroscopy (NMR, MS)", "Method Development & Validation", "GMP/GLP Compliance", "Green Chemistry", "Computational Chemistry"],
    duration: "4 Years (8 Semesters)",
    curriculum: ["General Chemistry", "Organic Chemistry", "Analytical Chemistry", "Physical Chemistry", "Inorganic Chemistry", "Biochemistry", "Instrumental Analysis", "Environmental Chemistry", "Industrial Chemistry", "Research Methods & Thesis"],
    prerequisites: ["Strong Chemistry and Mathematics", "Laboratory aptitude", "Attention to detail", "Safety consciousness"],
    industries: ["Pharmaceuticals", "Food & Beverage", "Cosmetics", "Environmental Testing", "Forensics", "Petrochemicals", "Academia"],
    salaryRange: { entry: "₱18,000 - ₱28,000/month", mid: "₱30,000 - ₱55,000/month", senior: "₱60,000 - ₱130,000+/month" },
    outlook: "Stable. Manufacturing, pharmaceuticals, and environmental testing sustain consistent demand.",
    demandLevel: "Moderate",
    furtherStudy: ["MS Chemistry", "MS Analytical Chemistry", "MS Environmental Science", "Doctor of Medicine (pre-med)", "PhD in Chemistry"],
    certifications: ["PRC Registered Chemist", "PRC Registered Chemical Technician", "ISO 17025 Internal Auditor", "GMP/GLP Certification", "HACCP Certification"],
    guidelines: [
      "Pass the PRC Chemist Licensure Examination to practice professionally.",
      "Master instrumental techniques: HPLC, GC-MS, NMR, AAS—essential for industry.",
      "Join the Philippine Federation of Chemistry Societies (PFCS).",
      "Seek OJT at pharmaceutical companies, food manufacturers, or testing laboratories.",
      "Understand GMP and GLP—critical for pharmaceutical and food industries.",
      "Chemistry is an excellent pre-med program if you plan to become a doctor.",
    ],
    bestForTracks: ["STEM"],
  },
  "BS Accountancy": {
    description: "Preparation for the CPA exam and professional accounting.",
    fullDescription: "BS Accountancy is a 5-year program that prepares students for the CPA Licensure Examination and professional accounting careers. Students master financial accounting, auditing, taxation, and management advisory services—building the foundation for leadership roles in finance and business.",
    careers: ["CPA", "Auditor", "Tax Consultant", "Financial Controller", "Chief Financial Officer"],
    careerPath: [
      { role: "Junior Accountant / Audit Associate", level: "Entry", years: "0-3 years", description: "Prepare financial statements, conduct audit procedures, reconcile accounts, and support senior accountants." },
      { role: "Senior Accountant / Audit Senior", level: "Mid", years: "3-7 years", description: "Manage audit engagements, oversee accounting operations, and handle complex tax matters." },
      { role: "Accounting Manager / Audit Manager", level: "Senior", years: "7-12 years", description: "Lead accounting departments, manage audit teams, and advise clients on financial strategy." },
      { role: "CFO / Partner / Comptroller", level: "Executive", years: "12+ years", description: "Lead corporate finance, become audit firm partner, or hold top government finance positions." },
    ],
    coreSkills: ["Financial Accounting", "Auditing & Assurance", "Taxation", "Management Accounting", "Financial Reporting", "Accounting Software (SAP, QuickBooks)"],
    skillsToDevelop: ["Data Analytics for Accounting", "International Financial Reporting Standards (IFRS)", "ERP Systems", "Forensic Accounting", "Sustainability Reporting", "Financial Modeling"],
    duration: "5 Years (10 Semesters)",
    curriculum: ["Financial Accounting & Reporting", "Advanced Financial Accounting", "Management Advisory Services", "Auditing Theory & Practice", "Taxation", "Cost Accounting", "Accounting Information Systems", "Business Law", "Corporate Finance", "Accountancy Integrated Review"],
    prerequisites: ["Strong Mathematics", "Attention to detail", "Analytical thinking", "Integrity and ethics"],
    industries: ["Public Accounting (Big 4: SGV, KPMG, PwC, Deloitte)", "Corporate Finance", "Banking", "Government (COA, BIR)", "Consulting", "Academia"],
    salaryRange: { entry: "₱22,000 - ₱38,000/month", mid: "₱45,000 - ₱90,000/month", senior: "₱120,000 - ₱300,000+/month" },
    outlook: "Very strong. Every business needs accountants; CPA designation opens doors globally.",
    demandLevel: "Very High",
    furtherStudy: ["MBA", "MS Accountancy", "MS Taxation", "MS Finance", "Juris Doctor (for tax law)"],
    certifications: ["PRC Certified Public Accountant (CPA)", "Certified Internal Auditor (CIA)", "Certified Management Accountant (CMA)", "Certified Fraud Examiner (CFE)", "CIA/CISA"],
    guidelines: [
      "Passing the CPA Licensure Examination is the most important milestone—prepare from year 1.",
      "Maintain high grades—top accounting firms have strict GPA cutoffs.",
      "Secure internships at Big 4 firms (SGV, KPMG, PwC, Deloitte) or major corporations.",
      "Join the Philippine Institute of Certified Public Accountants (PICPA).",
      "Master accounting software: SAP, QuickBooks, and Xero are industry standards.",
      "Develop data analytics skills—modern accounting increasingly uses data tools.",
    ],
    bestForTracks: ["ABM", "STEM"],
  },
  "BS Business Administration": {
    description: "Management of business operations and decision-making.",
    fullDescription: "BS Business Administration is a 4-year program that develops versatile business leaders. Students learn management, marketing, finance, operations, and entrepreneurship—preparing for leadership roles across industries or to start their own ventures.",
    careers: ["Business Manager", "Operations Manager", "Entrepreneur", "HR Manager", "Management Consultant"],
    careerPath: [
      { role: "Management Trainee / Business Analyst", level: "Entry", years: "0-2 years", description: "Rotate through departments, learn operations, support projects, and develop business fundamentals." },
      { role: "Operations Manager / Project Manager", level: "Mid", years: "2-7 years", description: "Manage teams, oversee operations, lead projects, and drive process improvements." },
      { role: "Department Head / Senior Manager", level: "Senior", years: "7-12 years", description: "Lead business units, develop strategy, manage P&L, and mentor management teams." },
      { role: "CEO / COO / VP", level: "Executive", years: "12+ years", description: "Lead organizations, set corporate strategy, and drive business growth at the executive level." },
    ],
    coreSkills: ["Strategic Management", "Operations Management", "Financial Analysis", "Leadership & Team Management", "Marketing Fundamentals", "Business Communication"],
    skillsToDevelop: ["Data-Driven Decision Making", "Digital Transformation", "Project Management", "Negotiation", "Change Management", "Business Analytics"],
    duration: "4 Years (8 Semesters)",
    curriculum: ["Principles of Management", "Marketing Management", "Financial Management", "Human Resource Management", "Operations Management", "Business Strategy", "Entrepreneurship", "Business Law", "Managerial Economics", "Strategic Management"],
    prerequisites: ["Interest in business", "Good communication skills", "Leadership potential", "Basic mathematics"],
    industries: ["All Industries", "Banking & Finance", "Retail & FMCG", "Manufacturing", "Consulting", "Startups", "Government"],
    salaryRange: { entry: "₱18,000 - ₱30,000/month", mid: "₱40,000 - ₱80,000/month", senior: "₱100,000 - ₱250,000+/month" },
    outlook: "Stable. Business administration graduates are needed across all sectors of the economy.",
    demandLevel: "High",
    furtherStudy: ["MBA", "MS Management", "MS Finance", "Master in Entrepreneurship", "DBA (Doctor of Business Administration)"],
    certifications: ["Project Management Professional (PMP)", "Six Sigma Certification", "Certified Management Accountant (CMA)", "SHRM-CP (HR path)", "Certified Associate in Project Management (CAPM)"],
    guidelines: [
      "Join business case competitions to develop strategic thinking and presentation skills.",
      "Secure management trainee program positions at major corporations—excellent career launchpads.",
      "Develop strong networking skills—business is about relationships.",
      "Consider specializing (finance, marketing, HR, operations) for clearer career paths.",
      "Entrepreneurship is a viable path—start small ventures during college.",
      "An MBA after 3-5 years of work experience accelerates career advancement significantly.",
    ],
    bestForTracks: ["ABM", "GAS"],
  },
  "BS Marketing Management": {
    description: "Strategy and execution of marketing products and services.",
    fullDescription: "BS Marketing Management is a 4-year program focused on understanding consumer behavior, developing marketing strategies, and executing campaigns across traditional and digital channels. Students learn brand management, market research, digital marketing, and sales management.",
    careers: ["Marketing Manager", "Brand Manager", "Digital Marketing Specialist", "Sales Manager", "Market Researcher"],
    careerPath: [
      { role: "Marketing Assistant / Digital Marketing Associate", level: "Entry", years: "0-2 years", description: "Execute campaigns, manage social media, support market research, and assist brand managers." },
      { role: "Marketing Specialist / Brand Associate", level: "Mid", years: "2-6 years", description: "Develop campaigns, manage brands, conduct market research, and lead digital initiatives." },
      { role: "Marketing Manager / Brand Manager", level: "Senior", years: "6-10 years", description: "Lead marketing strategies, manage teams, oversee budgets, and drive brand growth." },
      { role: "Marketing Director / CMO", level: "Executive", years: "10+ years", description: "Set marketing strategy at organizational level, lead marketing departments, and drive business growth." },
    ],
    coreSkills: ["Consumer Behavior Analysis", "Digital Marketing", "Market Research", "Brand Management", "Content Creation", "Data Analytics"],
    skillsToDevelop: ["SEO/SEM", "Social Media Marketing", "Marketing Automation (HubSpot, Marketo)", "A/B Testing", "Marketing Analytics", "Influencer Marketing"],
    duration: "4 Years (8 Semesters)",
    curriculum: ["Principles of Marketing", "Consumer Behavior", "Market Research", "Digital Marketing", "Brand Management", "Marketing Strategy", "Sales Management", "Advertising & Promotion", "Marketing Analytics", "Marketing Plan Development"],
    prerequisites: ["Creativity", "Communication skills", "Interest in consumer psychology", "Basic data analysis"],
    industries: ["FMCG (Unilever, P&G, Nestlé)", "Digital Agencies", "E-Commerce", "Retail", "Media & Entertainment", "Technology", "Banking"],
    salaryRange: { entry: "₱18,000 - ₱30,000/month", mid: "₱40,000 - ₱75,000/month", senior: "₱90,000 - ₱200,000+/month" },
    outlook: "Very strong. Digital transformation has made marketing skills more essential and measurable than ever.",
    demandLevel: "Very High",
    furtherStudy: ["MBA with Marketing concentration", "MS Marketing", "MS Digital Marketing", "Master in Brand Management"],
    certifications: ["Google Ads Certification", "Google Analytics Certification", "HubSpot Inbound Marketing", "Facebook Blueprint Certification", " Certified Digital Marketer (CDM)"],
    guidelines: [
      "Build a personal brand on social media—showcase your marketing skills.",
      "Get certified in Google Ads, Google Analytics, and Facebook Blueprint (free or low-cost).",
      "Create and manage social media accounts for student orgs or local businesses.",
      "Stay current with digital marketing trends: TikTok, AI marketing, influencer strategies.",
      "Join the Philippine Marketing Association (PMA) for networking.",
      "Develop a portfolio of campaigns, content, and analytics reports.",
    ],
    bestForTracks: ["ABM", "HUMSS", "GAS"],
  },
  "BS Finance": {
    description: "Management of money, investments and financial systems.",
    fullDescription: "BS Finance is a 4-year program focused on financial management, investments, corporate finance, and financial markets. Students learn to analyze financial data, manage investment portfolios, and make strategic financial decisions for organizations.",
    careers: ["Financial Analyst", "Investment Banker", "Portfolio Manager", "Risk Analyst", "Treasury Specialist"],
    careerPath: [
      { role: "Financial Analyst / Credit Analyst", level: "Entry", years: "0-3 years", description: "Analyze financial statements, build models, assess credit risk, and support investment decisions." },
      { role: "Senior Financial Analyst / Associate", level: "Mid", years: "3-7 years", description: "Lead financial analysis, manage portfolios, advise clients, and conduct due diligence." },
      { role: "Finance Manager / Portfolio Manager", level: "Senior", years: "7-12 years", description: "Manage investment portfolios, lead finance teams, and make strategic financial decisions." },
      { role: "CFO / Managing Director / Partner", level: "Executive", years: "12+ years", description: "Lead corporate finance, manage investment firms, or hold top banking positions." },
    ],
    coreSkills: ["Financial Modeling", "Financial Statement Analysis", "Investment Analysis", "Risk Management", "Excel & Financial Software", "Corporate Finance"],
    skillsToDevelop: ["Python/R for Finance", "Bloomberg Terminal", "Financial Data Visualization", "Blockchain & Crypto Finance", "ESG Investing", "Quantitative Methods"],
    duration: "4 Years (8 Semesters)",
    curriculum: ["Financial Management", "Investment & Portfolio Management", "Corporate Finance", "Financial Markets & Institutions", "International Finance", "Financial Risk Management", "Derivatives", "Financial Modeling", "Banking & Treasury Management", "Financial Research"],
    prerequisites: ["Strong Mathematics", "Analytical thinking", "Attention to detail", "Interest in markets and economics"],
    industries: ["Banking (BDO, BPI, Metrobank)", "Investment Banking", "Insurance", "Corporate Finance", "Asset Management", "Fintech", "Consulting"],
    salaryRange: { entry: "₱22,000 - ₱38,000/month", mid: "₱45,000 - ₱90,000/month", senior: "₱120,000 - ₱300,000+/month" },
    outlook: "Strong. Fintech growth and financial sector expansion drive demand for finance professionals.",
    demandLevel: "High",
    furtherStudy: ["MBA", "MS Finance", "MS Financial Engineering", "Chartered Financial Analyst (CFA) program", "MS Quantitative Finance"],
    certifications: ["CFA (Chartered Financial Analyst)", "FRM (Financial Risk Manager)", "Certified Financial Planner (CFP)", "Certified Treasury Professional (CTP)", "Series 7 (for US markets)"],
    guidelines: [
      "Pursue the CFA designation—it's the gold standard for finance professionals globally.",
      "Master Excel financial modeling and learn Bloomberg Terminal if possible.",
      "Secure internships at major banks (BDO, BPI, Metrobank) or investment firms.",
      "Join the CFA Society Philippines for networking and professional development.",
      "Stay current with fintech, blockchain, and ESG investing trends.",
      "Develop strong quantitative skills—finance is increasingly data-driven.",
    ],
    bestForTracks: ["ABM", "STEM"],
  },
  "BS Economics": {
    description: "Study of production, distribution and consumption of goods.",
    fullDescription: "BS Economics is a 4-year program that examines how societies allocate resources, make decisions, and respond to incentives. Students learn microeconomics, macroeconomics, econometrics, and economic policy—preparing for roles in government, banking, research, and consulting.",
    careers: ["Economist", "Policy Analyst", "Market Analyst", "Economic Researcher", "Data Analyst"],
    careerPath: [
      { role: "Research Analyst / Economic Analyst", level: "Entry", years: "0-3 years", description: "Conduct research, analyze economic data, prepare reports, and support policy or market analysis." },
      { role: "Economist / Senior Analyst", level: "Mid", years: "3-7 years", description: "Develop economic forecasts, lead research projects, advise on policy, and publish analysis." },
      { role: "Senior Economist / Research Manager", level: "Senior", years: "7-12 years", description: "Lead economic research teams, advise executives and government, and shape policy." },
      { role: "Chief Economist / Economic Minister", level: "Executive", years: "12+ years", description: "Lead economic strategy at banks, government agencies, or international organizations." },
    ],
    coreSkills: ["Microeconomics & Macroeconomics", "Econometrics", "Statistical Analysis", "Economic Modeling", "Data Analysis (Stata, R)", "Policy Analysis"],
    skillsToDevelop: ["Programming (Python, R)", "Machine Learning for Economics", "Data Visualization", "International Trade", "Behavioral Economics", "Development Economics"],
    duration: "4 Years (8 Semesters)",
    curriculum: ["Microeconomics", "Macroeconomics", "Econometrics", "International Economics", "Development Economics", "Monetary & Fiscal Economics", "Labor Economics", "Environmental Economics", "Mathematical Economics", "Economic Research & Thesis"],
    prerequisites: ["Strong Mathematics", "Analytical and critical thinking", "Interest in public policy", "Reading and writing ability"],
    industries: ["Government (NEDA, DOF, BSP)", "Banking & Finance", "Research Institutions", "International Organizations (World Bank, ADB)", "Consulting", "Academia"],
    salaryRange: { entry: "₱20,000 - ₱35,000/month", mid: "₱40,000 - ₱80,000/month", senior: "₱100,000 - ₱220,000+/month" },
    outlook: "Stable. Government, banking, and international organizations consistently need economic analysts.",
    demandLevel: "Moderate",
    furtherStudy: ["MA/MS Economics", "PhD Economics", "MBA", "MS Public Policy", "MS Development Economics"],
    certifications: ["Economic Analyst Certification", "Data Analytics Certifications", "Project Management Certification", "SAS/Python Data Certifications"],
    guidelines: [
      "Master econometric software: Stata, R, and EViews are industry standards.",
      "Seek internships at NEDA, BSP, DOF, or major banks' research departments.",
      "Join the Philippine Economic Society (PES) for professional networking.",
      "Develop strong writing skills—economic analysis must be communicated clearly.",
      "Stay updated on Philippine and global economic news and policy developments.",
      "Consider graduate studies (MA/PhD Economics) for research and academic careers.",
    ],
    bestForTracks: ["ABM", "STEM", "HUMSS"],
  },
  "BS Hospitality Management": {
    description: "Management of hotels, restaurants and tourism services.",
    fullDescription: "BS Hospitality Management is a 4-year program that prepares students for leadership roles in the hospitality industry. Students learn hotel and restaurant operations, food and beverage management, event planning, and customer service excellence.",
    careers: ["Hotel Manager", "Restaurant Manager", "Event Planner", "Cruise Director", "Resort Manager"],
    careerPath: [
      { role: "Front Desk / F&B Trainee / Supervisor", level: "Entry", years: "0-2 years", description: "Learn operations across hotel departments, provide guest service, and support daily management." },
      { role: "Department Manager / Restaurant Manager", level: "Mid", years: "2-6 years", description: "Manage hotel departments or restaurants, lead teams, ensure service quality, and handle operations." },
      { role: "Hotel Manager / Operations Manager", level: "Senior", years: "6-10 years", description: "Oversee entire hotels or hospitality operations, manage budgets, and drive guest satisfaction." },
      { role: "General Manager / Regional Director", level: "Executive", years: "10+ years", description: "Lead hospitality groups, manage multiple properties, or hold regional executive positions." },
    ],
    coreSkills: ["Hotel & Restaurant Operations", "Food & Beverage Management", "Customer Service Excellence", "Event Management", "Hospitality Technology (PMS)", "Staff Management"],
    skillsToDevelop: ["Revenue Management", "Digital Marketing for Hospitality", "Sustainability Practices", "Cross-cultural Communication", "Crisis Management", "Wine & Beverage Expertise"],
    duration: "4 Years (8 Semesters) + OJT",
    curriculum: ["Introduction to Hospitality Industry", "Front Office Management", "Housekeeping Management", "Food & Beverage Management", "Culinary Arts", "Event Management", "Hospitality Marketing", "Hospitality Law", "Revenue Management", "Hospitality Internship"],
    prerequisites: ["Customer service orientation", "Good communication skills", "Physical stamina", "Patience and composure"],
    industries: ["Hotels & Resorts", "Restaurants & Food Service", "Cruise Lines", "Event Management", "Airlines", "Tourism Boards", "Casino & Gaming"],
    salaryRange: { entry: "₱15,000 - ₱25,000/month", mid: "₱30,000 - ₱55,000/month", senior: "₱70,000 - ₱150,000+/month" },
    outlook: "Growing. Philippine tourism recovery and international cruise industry create strong opportunities.",
    demandLevel: "High",
    furtherStudy: ["MBA (Hospitality concentration)", "MS Hospitality Management", "Master in Tourism", "MS Event Management"],
    certifications: ["Certified Hospitality Administrator (CHA)", "WSET Wine Certification", "ServSafe Food Safety", "Hospitality Revenue Management Certification", "Event Management Certification (CMP)"],
    guidelines: [
      "Develop excellent customer service skills—this is the heart of hospitality.",
      "Learn multiple languages—English, plus Mandarin, Japanese, or Korean boosts employability.",
      "Seek OJT at 5-star hotels (Shangri-La, Marriott, Ayala Land Hotels).",
      "Get ServSafe food safety certification—valued by restaurants.",
      "Join the Hotel and Restaurant Association of the Philippines (HRAP).",
      "Consider cruise ship careers—excellent pay and international experience.",
    ],
    bestForTracks: ["ABM", "TVL", "GAS"],
  },
  "BS Tourism Management": {
    description: "Management of travel, tourism and hospitality industries.",
    fullDescription: "BS Tourism Management is a 4-year program focused on the travel and tourism industry. Students learn tour operations, travel agency management, destination marketing, and tourism planning—preparing for roles in one of the Philippines' key economic sectors.",
    careers: ["Tourism Officer", "Travel Agent", "Tour Operator", "Airline Manager", "Event Coordinator"],
    careerPath: [
      { role: "Travel Consultant / Tour Coordinator", level: "Entry", years: "0-2 years", description: "Plan itineraries, book travel, coordinate tours, and provide customer service to travelers." },
      { role: "Tour Operator / Tourism Officer", level: "Mid", years: "2-6 years", description: "Design and manage tour packages, promote destinations, and oversee tourism operations." },
      { role: "Tourism Manager / Destination Manager", level: "Senior", years: "6-10 years", description: "Lead tourism organizations, manage destinations, and develop tourism strategies." },
      { role: "Tourism Director / Travel Company Owner", level: "Executive", years: "10+ years", description: "Lead tourism boards, own travel companies, or hold executive roles in hospitality groups." },
    ],
    coreSkills: ["Tour Operations", "Destination Management", "Travel Technology (GDS)", "Customer Service", "Cultural Knowledge", "Tourism Marketing"],
    skillsToDevelop: ["Digital Travel Platforms", "Sustainable Tourism", "Event Management", "Foreign Languages", "Crisis Management", "Tourism Data Analytics"],
    duration: "4 Years (8 Semesters) + OJT",
    curriculum: ["Introduction to Tourism", "Tour Operations & Management", "Travel Agency Management", "Destination Marketing", "Tourism Planning & Development", "Airline Operations", "Cultural Tourism", "Sustainable Tourism", "Tourism Economics", "Tourism Internship"],
    prerequisites: ["Interest in travel and culture", "Communication skills", "Customer service orientation", "Foreign language aptitude"],
    industries: ["Travel Agencies", "Airlines (PAL, Cebu Pacific)", "Tour Operators", "Government Tourism (DOT)", "Hotels & Resorts", "Event Management", "Cruise Lines"],
    salaryRange: { entry: "₱15,000 - ₱25,000/month", mid: "₱28,000 - ₱50,000/month", senior: "₱60,000 - ₱130,000+/month" },
    outlook: "Growing. Philippine tourism is recovering strongly; international travel demand is rising.",
    demandLevel: "High",
    furtherStudy: ["MBA (Tourism)", "MS Tourism Management", "Master in Sustainable Tourism", "MS Hospitality Management"],
    certifications: ["IATA Travel and Tourism Consultant", "Amadeus/Galileo GDS Certification", "Certified Tour Director (CTD)", "DOT Accreditation", "Tour Guiding Certification"],
    guidelines: [
      "Learn at least one foreign language (Mandarin, Japanese, Korean, or Spanish).",
      "Get GDS certification (Amadeus, Galileo, or Sabre)—essential for travel agencies.",
      "Seek OJT at airlines (PAL, Cebu Pacific), DOT, or major travel agencies.",
      "Join the Tourism Educators and Movers Philippines (TEAM Philippines).",
      "Develop deep knowledge of Philippine destinations—their culture, cuisine, and attractions.",
      "Consider tour guiding certification—great for entrepreneurship and freelance work.",
    ],
    bestForTracks: ["ABM", "HUMSS", "GAS"],
  },
  "AB Psychology": {
    description: "Study of human behavior and mental processes.",
    fullDescription: "AB Psychology is a 4-year program that explores human behavior, mental processes, and emotional well-being. Students learn psychological theories, research methods, counseling techniques, and psychological testing—preparing for diverse careers in HR, counseling, research, and mental health.",
    careers: ["Psychometrician", "HR Specialist", "Counselor", "Behavioral Therapist", "Research Assistant"],
    careerPath: [
      { role: "HR Assistant / Psychometrician", level: "Entry", years: "0-3 years", description: "Administer psychological tests, support recruitment, assist in counseling, and conduct research." },
      { role: "HR Specialist / Guidance Counselor / Researcher", level: "Mid", years: "3-7 years", description: "Manage HR functions, provide counseling, lead research projects, or deliver therapy services." },
      { role: "HR Manager / Senior Counselor / Clinical Psychologist", level: "Senior", years: "7-12 years", description: "Lead HR departments, run counseling practices, or achieve clinical psychologist licensure (with MA)." },
      { role: "HR Director / Clinical Psychologist / Professor", level: "Executive", years: "12+ years", description: "Lead organizations, run private practice, or hold academic leadership positions." },
    ],
    coreSkills: ["Psychological Assessment", "Counseling Techniques", "Research Methods", "Human Behavior Analysis", "Statistical Analysis (SPSS)", "Communication & Empathy"],
    skillsToDevelop: ["Cognitive Behavioral Therapy (CBT)", "Industrial Psychology", "Organizational Development", "Mental Health First Aid", "Data Analysis", "Cross-cultural Psychology"],
    duration: "4 Years (8 Semesters)",
    curriculum: ["General Psychology", "Developmental Psychology", "Abnormal Psychology", "Social Psychology", "Cognitive Psychology", "Psychological Testing", "Counseling Psychology", "Industrial Psychology", "Research Methods", "Psychology Thesis"],
    prerequisites: ["Interest in human behavior", "Empathy and emotional intelligence", "Research aptitude", "Good communication skills"],
    industries: ["Human Resources", "Education (Guidance Counseling)", "Mental Health Services", "Research", "Market Research", "Social Services", "Corporate Training"],
    salaryRange: { entry: "₱16,000 - ₱26,000/month", mid: "₱30,000 - ₱55,000/month", senior: "₱60,000 - ₱140,000+/month" },
    outlook: "Growing. Mental health awareness and corporate HR needs are expanding opportunities.",
    demandLevel: "High",
    furtherStudy: ["MA/MS Psychology", "MA Counseling Psychology", "MA Industrial/Organizational Psychology", "Doctor of Clinical Psychology", "PhD in Psychology"],
    certifications: ["PRC Registered Psychometrician", "PRC Registered Psychologist (with MA)", "Certified Human Resource Professional (CHRP)", "Board Certified Behavior Analyst (BCBA)"],
    guidelines: [
      "Pass the PRC Psychometrician Board Exam—available right after graduation.",
      "Pursue MA in Psychology to become a licensed Psychologist for clinical practice.",
      "Join the Psychological Association of the Philippines (PAP).",
      "Develop counseling and assessment skills through supervised practicum.",
      "Consider I/O Psychology specialization for lucrative corporate HR careers.",
      "Build research skills—publishing strengthens grad school and clinical applications.",
    ],
    bestForTracks: ["HUMSS", "GAS", "ABM"],
  },
  "AB Political Science": {
    description: "Study of political systems, government and public policy.",
    fullDescription: "AB Political Science is a 4-year program that examines government, political systems, and public policy. Students learn political theory, comparative politics, international relations, and Philippine governance—preparing for law school, government service, or political analysis careers.",
    careers: ["Lawyer", "Policy Analyst", "Government Official", "Diplomat", "Political Researcher"],
    careerPath: [
      { role: "Legislative Staff / Research Assistant / Paralegal", level: "Entry", years: "0-3 years", description: "Support legislators, conduct policy research, draft documents, and assist in legal work." },
      { role: "Policy Analyst / Law Student / Government Officer", level: "Mid", years: "3-7 years", description: "Analyze policy, pursue law degree, or work in government agencies developing and implementing programs." },
      { role: "Lawyer / Senior Policy Advisor / Government Executive", level: "Senior", years: "7-15 years", description: "Practice law, advise on policy, or lead government departments and agencies." },
      { role: "Judge / Ambassador / Cabinet Secretary", level: "Executive", years: "15+ years", description: "Hold judicial positions, diplomatic posts, or top government leadership roles." },
    ],
    coreSkills: ["Political Analysis", "Research & Writing", "Critical Thinking", "Public Policy Analysis", "Debate & Argumentation", "Understanding of Governance"],
    skillsToDevelop: ["Legal Research", "Legislative Drafting", "International Relations", "Public Administration", "Data Analysis for Policy", "Diplomatic Communication"],
    duration: "4 Years (8 Semesters)",
    curriculum: ["Introduction to Political Science", "Political Theory", "Comparative Politics", "International Relations", "Philippine Government & Politics", "Public Administration", "Political Thought", "Research Methods", "Public Policy", "Political Science Thesis"],
    prerequisites: ["Strong reading and writing skills", "Interest in governance and current events", "Critical thinking", "Argumentation ability"],
    industries: ["Government (Legislative, Executive, Judicial)", "Law Firms", "Diplomacy (DFA)", "NGOs & Advocacy", "Academia", "Political Consulting", "Media"],
    salaryRange: { entry: "₱18,000 - ₱28,000/month", mid: "₱35,000 - ₱70,000/month", senior: "₱80,000 - ₱200,000+/month" },
    outlook: "Stable. Government, legal, and advocacy sectors consistently need political science graduates.",
    demandLevel: "Moderate",
    furtherStudy: ["Juris Doctor (Law)", "MA Political Science", "MA Public Administration", "MA International Relations", "PhD in Political Science"],
    certifications: ["Law Degree (Juris Doctor) and Bar Exam", "Career Service Professional Eligibility", "Foreign Service Officer Examination (FSOE)", "Paralegal Certification"],
    guidelines: [
      "Political Science is the top pre-law program—maintain high grades for law school admission.",
      "Pass the Civil Service Examination (Professional level) for government employment.",
      "Seek internships at Congress, Senate, or government agencies.",
      "Join the Philippine Political Science Association (PPSA).",
      "Develop strong writing and research skills—essential for law and policy careers.",
      "Stay deeply informed about Philippine and international current events.",
    ],
    bestForTracks: ["HUMSS", "GAS"],
  },
  "AB Communication": {
    description: "Study of media, journalism and corporate communication.",
    fullDescription: "AB Communication is a 4-year program that explores media, journalism, corporate communication, and digital content creation. Students learn writing, media production, public relations, and strategic communication—preparing for dynamic careers in media and corporate sectors.",
    careers: ["Journalist", "Public Relations Officer", "Media Producer", "Content Creator", "Corporate Communicator"],
    careerPath: [
      { role: "Junior Writer / PR Assistant / Content Producer", level: "Entry", years: "0-2 years", description: "Write articles, create content, support PR campaigns, and produce media materials." },
      { role: "Reporter / PR Specialist / Content Strategist", level: "Mid", years: "2-6 years", description: "Report news, manage PR accounts, develop content strategies, and produce multimedia content." },
      { role: "Senior Correspondent / PR Manager / Media Producer", level: "Senior", years: "6-10 years", description: "Lead news desks, manage PR teams, produce major media content, and advise executives." },
      { role: "Editor-in-Chief / PR Director / Media Executive", level: "Executive", years: "10+ years", description: "Lead news organizations, PR firms, or hold executive media positions." },
    ],
    coreSkills: ["News & Feature Writing", "Media Production", "Public Relations", "Strategic Communication", "Digital Content Creation", "Media Ethics"],
    skillsToDevelop: ["Video Production & Editing", "Social Media Management", "SEO & Content Marketing", "Data Journalism", "Crisis Communication", "Multimedia Storytelling"],
    duration: "4 Years (8 Semesters)",
    curriculum: ["Introduction to Communication", "Journalism", "Media Law & Ethics", "Public Relations", "Broadcast Communication", "Development Communication", "Communication Research", "Digital Media Production", "Corporate Communication", "Communication Thesis"],
    prerequisites: ["Strong writing skills", "Creativity", "Curiosity", "Communication ability", "Media awareness"],
    industries: ["Media & Broadcasting (ABS-CBN, GMA, TV5)", "Public Relations Agencies", "Corporate Communications", "Digital Media", "Advertising", "Government Information", "NGOs"],
    salaryRange: { entry: "₱16,000 - ₱26,000/month", mid: "₱30,000 - ₱60,000/month", senior: "₱70,000 - ₱160,000+/month" },
    outlook: "Growing. Digital media, content creation, and corporate communications are expanding rapidly.",
    demandLevel: "High",
    furtherStudy: ["MA Communication", "MA Journalism", "MA Media Studies", "MBA (for media management)", "MFA in Film/Production"],
    certifications: ["Google Digital Marketing Certification", "HubSpot Content Marketing", "Adobe Creative Suite Certification", "Social Media Marketing Certification"],
    guidelines: [
      "Build a strong writing portfolio—blog, contribute to school publications, write online.",
      "Master digital content creation: video editing (Premiere, DaVinci), graphic design (Canva, Photoshop).",
      "Develop social media expertise—platforms evolve rapidly, stay current.",
      "Seek internships at TV networks, PR agencies, or corporate communications departments.",
      "Join the Philippine Communication Society (PCS) and Asian Congress for Media & Communication.",
      "Create a professional online presence—your personal brand IS your resume in media.",
    ],
    bestForTracks: ["HUMSS", "GAS", "ABM"],
  },
  "AB English": {
    description: "Advanced study of English language and literature.",
    fullDescription: "AB English is a 4-year program that deepens understanding of the English language, literature, and linguistics. Students develop advanced communication, critical thinking, and analytical skills—preparing for careers in education, publishing, writing, and international communication.",
    careers: ["Teacher", "Writer", "Editor", "Translator", "ESL Instructor"],
    careerPath: [
      { role: "ESL Teacher / Content Writer / Editorial Assistant", level: "Entry", years: "0-3 years", description: "Teach English (including ESL), write content, assist in editing, and develop communication materials." },
      { role: "English Teacher / Senior Writer / Copy Editor", level: "Mid", years: "3-7 years", description: "Teach at schools or colleges, lead writing projects, manage editorial content, or provide language services." },
      { role: "Department Head / Senior Editor / Communications Manager", level: "Senior", years: "7-12 years", description: "Lead English departments, manage editorial teams, or direct corporate communications." },
      { role: "Professor / Editor-in-Chief / Publishing Director", level: "Executive", years: "12+ years", description: "Hold academic chairs, lead publishing houses, or direct language institutions." },
    ],
    coreSkills: ["Advanced English Proficiency", "Literary Analysis", "Academic Writing", "Grammar & Composition", "Public Speaking", "Critical Reading"],
    skillsToDevelop: ["Creative Writing", "Technical Writing", "Curriculum Development", "Translation Studies", "Computational Linguistics", "Publishing Technology"],
    duration: "4 Years (8 Semesters)",
    curriculum: ["English Literature", "American Literature", "Philippine Literature in English", "Linguistics", "Advanced Grammar & Composition", "Literary Criticism", "Technical Writing", "Creative Writing", "Speech & Oral Communication", "English Research"],
    prerequisites: ["Excellent English skills", "Love for reading and writing", "Analytical thinking", "Communication ability"],
    industries: ["Education", "Publishing", "BPO/Call Centers (ESL)", "Media", "Corporate Communications", "Translation Services", "Tourism"],
    salaryRange: { entry: "₱16,000 - ₱25,000/month", mid: "₱28,000 - ₱50,000/month", senior: "₱55,000 - ₱120,000+/month" },
    outlook: "Stable. ESL teaching, content writing, and BPO industries sustain demand for English graduates.",
    demandLevel: "Moderate",
    furtherStudy: ["MA English", "MA Linguistics", "MA Literature", "Master in Teaching English", "PhD in English/Linguistics"],
    certifications: ["LET (Licensure Examination for Teachers)", "TESOL/TEFL Certification", "CELTA (for international ESL)", "Editing Certification", "Translation Certification"],
    guidelines: [
      "Pass the LET (Licensure Examination for Teachers) if you want to teach in schools.",
      "Get TESOL/TEFL certification to teach ESL—high demand locally and abroad.",
      "Build a writing portfolio: blogs, articles, creative works, published pieces.",
      "Join the Philippine Association for Language Teaching (PALT).",
      "Develop specialized skills: technical writing, copywriting, or translation.",
      "Consider the BPO industry—excellent English skills are highly valued and well-paid.",
    ],
    bestForTracks: ["HUMSS", "GAS"],
  },
  "AB History": {
    description: "Study of past events and their impact on society.",
    fullDescription: "AB History is a 4-year program that examines historical events, periods, and processes that shaped human societies. Students develop research, analytical, and critical thinking skills—preparing for careers in education, research, archives, and cultural institutions.",
    careers: ["Historian", "Museum Curator", "Archivist", "Teacher", "Researcher"],
    careerPath: [
      { role: "Research Assistant / Museum Assistant / Teacher", level: "Entry", years: "0-3 years", description: "Conduct historical research, assist in museum operations, teach social studies, or work in archives." },
      { role: "Researcher / Curator / Senior Teacher", level: "Mid", years: "3-7 years", description: "Lead research projects, curate exhibits, teach history, or manage archival collections." },
      { role: "Senior Historian / Museum Director / Professor", level: "Senior", years: "7-12 years", description: "Lead historical research, direct museums, or teach at the college level (with MA)." },
      { role: "National Historian / Cultural Director / Department Chair", level: "Executive", years: "12+ years", description: "Lead national historical institutions, shape cultural policy, or hold academic leadership." },
    ],
    coreSkills: ["Historical Research", "Critical Analysis", "Academic Writing", "Primary Source Analysis", "Historiography", "Archival Methods"],
    skillsToDevelop: ["Digital Humanities", "Museum Studies", "Cultural Heritage Management", "Genealogy Research", "Public History", "Historical GIS"],
    duration: "4 Years (8 Semesters)",
    curriculum: ["Philippine History", "Asian History", "Western History", "Historiography", "History of Southeast Asia", "Economic History", "Cultural History", "Research Methods in History", "Historical Writing", "History Thesis"],
    prerequisites: ["Love for reading", "Analytical and critical thinking", "Writing ability", "Interest in the past"],
    industries: ["Education", "Government (NHCP, NHC)", "Museums & Cultural Institutions", "Research", "Media (Historical Content)", "Tourism (Heritage)"],
    salaryRange: { entry: "₱16,000 - ₱25,000/month", mid: "₱28,000 - ₱48,000/month", senior: "₱55,000 - ₱110,000+/month" },
    outlook: "Stable but niche. Education, government, and cultural heritage sectors offer opportunities.",
    demandLevel: "Moderate",
    furtherStudy: ["MA History", "MA Museology", "MA Cultural Heritage Studies", "PhD in History", "Master in Public History"],
    certifications: ["LET (for teaching)", "Archival Management Certification", "Museum Studies Certificate", "Cultural Heritage Management Certification"],
    guidelines: [
      "Pass the LET to teach History/Social Studies in schools.",
      "Seek internships at the National Historical Commission of the Philippines (NHCP), National Museum, or archives.",
      "Join the Philippine Historical Association (PHA).",
      "Develop strong research and writing skills—publish in historical journals.",
      "Consider digital humanities—combining history with technology is a growing field.",
      "Cultural heritage tourism is a growing niche—consider heritage management.",
    ],
    bestForTracks: ["HUMSS", "GAS"],
  },
  "Bachelor of Laws (pre-law)": {
    description: "Preparation for law school and legal profession.",
    fullDescription: "A pre-law track (often AB Political Science, AB English, or AB Philosophy) prepares students for law school. After completing a 4-year bachelor's degree, students enter law school for 4 years of Juris Doctor studies, then take the Bar Examination to become lawyers.",
    careers: ["Lawyer", "Judge", "Legal Counsel", "Prosecutor", "Corporate Attorney"],
    careerPath: [
      { role: "Law Student / Legal Researcher", level: "Entry", years: "0-4 years (law school)", description: "Complete Juris Doctor degree, intern at law firms, and prepare for the Bar Examination." },
      { role: "Junior Associate / Public Attorney", level: "Mid", years: "1-5 years post-Bar", description: "Practice law at firms or government (PAO), handle cases, draft pleadings, and build expertise." },
      { role: "Senior Associate / Prosecutor / Legal Counsel", level: "Senior", years: "5-15 years", description: "Lead complex cases, become in-house counsel, or serve as prosecutor or judge." },
      { role: "Partner / Judge / Justice / Legal Director", level: "Executive", years: "15+ years", description: "Become law firm partner, sit as judge or justice, or hold top legal positions in corporations." },
    ],
    coreSkills: ["Legal Research & Writing", "Critical Analysis", "Argumentation & Debate", "Case Analysis", "Legal Reasoning", "Public Speaking"],
    skillsToDevelop: ["Constitutional Law", "Civil & Criminal Law", "Corporate Law", "Legal Technology", "Negotiation", "Legal Ethics"],
    duration: "4 Years (Bachelor) + 4 Years (Law School)",
    curriculum: ["Pre-law curriculum varies by degree (typically Political Science, English, or Philosophy)", "Law School: Constitutional Law", "Civil Law", "Criminal Law", "Commercial Law", "Remedial Law", "Legal Ethics", "Legal Research & Writing", "Moot Court"],
    prerequisites: ["Excellent reading and writing", "Logical reasoning", "Public speaking ability", "Perseverance", "High grades in undergraduate"],
    industries: ["Law Firms", "Corporate Legal Departments", "Government (Judiciary, PAO, DOJ)", "Banking & Finance", "NGOs & Advocacy", "Academia"],
    salaryRange: { entry: "₱30,000 - ₱50,000/month (new lawyers)", mid: "₱60,000 - ₱150,000/month", senior: "₱150,000 - ₱500,000+/month" },
    outlook: "Strong. Lawyers are always in demand across all sectors; specialization increases earning potential.",
    demandLevel: "High",
    furtherStudy: ["Juris Doctor (Law School)", "Master of Laws (LLM)", "Doctor of Civil Law (DCL)", "MBA-JD dual programs"],
    certifications: ["Philippine Bar Examination (required to practice law)", "Career Service Eligibility", "Notarial Commission", "MCLE (Mandatory Continuing Legal Education)"],
    guidelines: [
      "Pre-law is not a specific degree—choose Political Science, English, or Philosophy for best preparation.",
      "Maintain excellent undergraduate grades—law school admission is competitive.",
      "Take the Philippine Law School Admission Test (PhiLSAT) for law school entry.",
      "Develop exceptional reading speed and comprehension—law school requires massive reading.",
      "Join debate societies and mock trial teams during undergraduate studies.",
      "Prepare for 4 grueling years of law school, then the Bar Exam (6 months of review).",
    ],
    bestForTracks: ["HUMSS", "GAS"],
  },
  "Bachelor of Elementary Education": {
    description: "Preparation for teaching in elementary schools.",
    fullDescription: "Bachelor of Elementary Education (BEEd) is a 4-year program that prepares students to become licensed elementary school teachers. Students learn child development, pedagogy, curriculum design, and subject content—preparing to shape young minds in their formative years.",
    careers: ["Elementary Teacher", "Education Coordinator", "Curriculum Developer", "Tutor"],
    careerPath: [
      { role: "Elementary Teacher (Teacher I)", level: "Entry", years: "0-3 years", description: "Teach multiple subjects to elementary students, manage classrooms, and support child development." },
      { role: "Teacher II / III / Master Teacher", level: "Mid", years: "3-10 years", description: "Teach with increasing responsibility, mentor new teachers, and take on leadership roles." },
      { role: "Head Teacher / Department Coordinator", level: "Senior", years: "10-15 years", description: "Lead grade levels, develop curriculum, supervise teachers, and manage school programs." },
      { role: "School Principal / Education Supervisor", level: "Executive", years: "15+ years", description: "Lead elementary schools, manage faculty, or hold positions in DepEd regional/national offices." },
    ],
    coreSkills: ["Child Development Knowledge", "Pedagogy & Teaching Methods", "Curriculum Design", "Classroom Management", "Educational Assessment", "Communication with Children"],
    skillsToDevelop: ["Educational Technology", "Special Education (Inclusive Teaching)", "Multi-grade Teaching", "Educational Research", "Montessori Methods", "Digital Learning Tools"],
    duration: "4 Years (8 Semesters) + Practice Teaching",
    curriculum: ["Foundations of Education", "Child & Adolescent Development", "Educational Psychology", "Principles of Teaching", "Curriculum Development", "Educational Technology", "Measurement & Evaluation", "Practice Teaching", "Special Education", "Educational Research"],
    prerequisites: ["Love for children", "Patience and creativity", "Communication skills", "Dedication to education"],
    industries: ["Public Schools (DepEd)", "Private Elementary Schools", "International Schools", "Tutoring Centers", "Educational Publishing", "NGOs (Education)"],
    salaryRange: { entry: "₱20,000 - ₱27,000/month (Teacher I, public)", mid: "₱30,000 - ₱45,000/month", senior: "₱50,000 - ₱80,000+/month" },
    outlook: "Stable. DepEd consistently hires teachers; international schools offer higher pay.",
    demandLevel: "High",
    furtherStudy: ["MA in Education", "MA in Early Childhood Education", "MA in Special Education", "Doctor of Education (EdD)", "PhD in Education"],
    certifications: ["LET (Licensure Examination for Teachers) - Elementary Level", "Montessori Teaching Certification", "TESOL Certification", "Special Education Certification"],
    guidelines: [
      "Pass the LET (Licensure Examination for Teachers) - Elementary level to teach in schools.",
      "Develop classroom management skills—critical for elementary teaching.",
      "Take practice teaching seriously—it's your bridge to professional teaching.",
      "Join the Philippine Association for Teacher Education (PAFTE).",
      "Consider Special Education units—inclusive teaching skills are increasingly valued.",
      "Learn educational technology—digital tools are transforming elementary classrooms.",
    ],
    bestForTracks: ["HUMSS", "GAS"],
  },
  "Bachelor of Secondary Education": {
    description: "Preparation for teaching in secondary schools.",
    fullDescription: "Bachelor of Secondary Education (BSEd) is a 4-year program that prepares students to become licensed high school teachers in specialized subjects (English, Math, Science, Social Studies, Filipino, etc.). Students learn adolescent psychology, pedagogy, and subject content.",
    careers: ["High School Teacher", "Subject Coordinator", "Education Consultant", "Guidance Counselor"],
    careerPath: [
      { role: "Secondary Teacher (Teacher I)", level: "Entry", years: "0-3 years", description: "Teach specialized subjects to high school students, manage classrooms, and support adolescent development." },
      { role: "Teacher II / III / Subject Coordinator", level: "Mid", years: "3-10 years", description: "Teach advanced subjects, lead subject departments, mentor new teachers, develop curriculum." },
      { role: "Head Teacher / Master Teacher", level: "Senior", years: "10-15 years", description: "Lead subject areas across grade levels, mentor faculty, and manage academic programs." },
      { role: "Principal / Academic Coordinator / Supervisor", level: "Executive", years: "15+ years", description: "Lead secondary schools, manage academics, or hold DepEd supervisory positions." },
    ],
    coreSkills: ["Subject Specialization", "Adolescent Psychology", "Pedagogy & Teaching Methods", "Curriculum Development", "Educational Assessment", "Classroom Management"],
    skillsToDevelop: ["Educational Technology", "Differentiated Instruction", "Research-Based Teaching", "Special Education", "Assessment Design", "Mentoring & Coaching"],
    duration: "4 Years (8 Semesters) + Practice Teaching",
    curriculum: ["Foundations of Education", "Adolescent Development", "Educational Psychology", "Principles of Teaching", "Curriculum Development", "Subject Specialization Courses", "Educational Technology", "Measurement & Evaluation", "Practice Teaching", "Educational Research"],
    prerequisites: ["Subject interest (Math, Science, English, etc.)", "Communication skills", "Patience with adolescents", "Dedication to education"],
    industries: ["Public High Schools (DepEd)", "Private High Schools", "International Schools", "Science High Schools", "Review Centers", "Educational Publishing"],
    salaryRange: { entry: "₱20,000 - ₱27,000/month (Teacher I, public)", mid: "₱30,000 - ₱50,000/month", senior: "₱55,000 - ₱90,000+/month" },
    outlook: "Stable. DepEd hiring continues; STEM and English teachers are in highest demand.",
    demandLevel: "High",
    furtherStudy: ["MA in Education (subject specialization)", "MA in Educational Leadership", "MA in Guidance & Counseling", "Doctor of Education (EdD)"],
    certifications: ["LET (Licensure Examination for Teachers) - Secondary Level", "Subject-Specific Certifications", "Guidance Counselor Certification (with MA)"],
    guidelines: [
      "Pass the LET (Licensure Examination for Teachers) - Secondary level.",
      "Choose your subject specialization wisely—STEM subjects have higher demand.",
      "Master your subject content—depth of knowledge is essential for secondary teaching.",
      "Join subject-specific organizations (e.g., MTAP for Math, BTP for Biology).",
      "Develop educational technology skills for modern, blended learning environments.",
      "Consider international school teaching—significantly higher salary packages.",
    ],
    bestForTracks: ["HUMSS", "STEM", "GAS"],
  },
  "BS Social Work": {
    description: "Profession focused on helping individuals and communities.",
    fullDescription: "BS Social Work is a 4-year program that prepares students to empower individuals, families, and communities facing challenges. Students learn human behavior, social welfare policy, counseling, community organizing, and case management—preparing for meaningful careers in social services.",
    careers: ["Social Worker", "Community Organizer", "Case Manager", "Child Welfare Specialist"],
    careerPath: [
      { role: "Social Worker I / Community Organizer", level: "Entry", years: "0-3 years", description: "Conduct assessments, provide counseling, organize communities, and manage cases for vulnerable populations." },
      { role: "Social Worker II / III / Program Coordinator", level: "Mid", years: "3-7 years", description: "Manage complex cases, coordinate social programs, supervise junior staff, and develop community initiatives." },
      { role: "Senior Social Worker / Program Manager", level: "Senior", years: "7-12 years", description: "Lead social service programs, manage teams, and shape organizational strategy." },
      { role: "Social Welfare Director / NGO Executive", level: "Executive", years: "12+ years", description: "Lead DSWD offices, run NGOs, or hold executive roles in social welfare organizations." },
    ],
    coreSkills: ["Case Management", "Counseling Skills", "Community Organizing", "Social Welfare Policy", "Human Behavior Analysis", "Crisis Intervention"],
    skillsToDevelop: ["Trauma-Informed Care", "Program Evaluation", "Grant Writing", "Advocacy & Policy", "Cross-cultural Competence", "Social Entrepreneurship"],
    duration: "4 Years (8 Semesters) + Field Practice",
    curriculum: ["Introduction to Social Work", "Human Behavior & Social Environment", "Social Welfare Policies & Programs", "Social Work Practice", "Community Organizing", "Social Work Research", "Field Practice I & II", "Social Legislation", "Group Work", "Social Work Thesis"],
    prerequisites: ["Empathy and compassion", "Strong communication skills", "Emotional resilience", "Commitment to social justice"],
    industries: ["Government (DSWD, LGUs)", "NGOs & Foundations", "Hospitals & Healthcare", "Schools", "Corporate CSR", "International Aid Organizations", "Correctional Facilities"],
    salaryRange: { entry: "₱16,000 - ₱25,000/month", mid: "₱28,000 - ₱45,000/month", senior: "₱50,000 - ₱100,000+/month" },
    outlook: "Growing. Government social programs and NGO expansion increase demand for social workers.",
    demandLevel: "Moderate",
    furtherStudy: ["MS Social Work", "MA in Social Development", "MA in Public Administration", "PhD in Social Work"],
    certifications: ["PRC Registered Social Worker", "Licensed Clinical Social Worker (with advanced study)", "Trauma Counseling Certification", "Case Management Certification"],
    guidelines: [
      "Pass the PRC Social Worker Licensure Examination.",
      "Take field practice seriously—hands-on experience is crucial in social work.",
      "Join the Philippine Association of Social Workers (PASWI).",
      "Develop cultural competence—you'll work with diverse, vulnerable communities.",
      "Build emotional resilience—social work is emotionally demanding; practice self-care.",
      "Consider specializing (child welfare, medical social work, community development).",
    ],
    bestForTracks: ["HUMSS", "GAS"],
  },
  "BS Computer Engineering": {
    description: "Integration of electrical engineering and computer science.",
    fullDescription: "BS Computer Engineering is a 5-year program that bridges electrical engineering and computer science. Students learn hardware design, embedded systems, computer architecture, and software development—preparing to design the computing devices that power modern technology.",
    careers: ["Computer Engineer", "Hardware Engineer", "Embedded Systems Developer", "Robotics Engineer"],
    careerPath: [
      { role: "Junior Hardware/Embedded Engineer", level: "Entry", years: "0-3 years", description: "Design circuit boards, develop firmware, test hardware, and support product development." },
      { role: "Computer Engineer / Embedded Systems Engineer", level: "Mid", years: "3-7 years", description: "Design complex hardware systems, develop embedded solutions, and lead hardware projects." },
      { role: "Senior Hardware Engineer / Systems Architect", level: "Senior", years: "7-12 years", description: "Architect computing systems, lead engineering teams, and drive hardware innovation." },
      { role: "Hardware Director / CTO", level: "Executive", years: "12+ years", description: "Lead engineering organizations, set technology strategy, or found hardware companies." },
    ],
    coreSkills: ["Digital Logic Design", "Computer Architecture", "Embedded Systems", "C/C++ Programming", "PCB Design", "Microprocessor Systems"],
    skillsToDevelop: ["FPGA/Verilog Development", "RTOS (Real-Time Operating Systems)", "IoT Systems", "Robotics & Automation", "Hardware Security", "Edge AI"],
    duration: "5 Years (10 Semesters)",
    curriculum: ["Digital Logic Design", "Computer Architecture & Organization", "Microprocessor Systems", "Embedded Systems", "Data Structures & Algorithms", "Operating Systems", "Computer Networks", "VLSI Design", "Hardware Description Languages", "Computer Engineering Design Project"],
    prerequisites: ["Excellent Mathematics and Physics", "Programming aptitude", "Hardware interest", "Problem-solving skills"],
    industries: ["Semiconductor Manufacturing", "Embedded Systems", "IoT", "Robotics", "Automotive", "Aerospace", "Consumer Electronics"],
    salaryRange: { entry: "₱25,000 - ₱42,000/month", mid: "₱50,000 - ₱95,000/month", senior: "₱100,000 - ₱220,000+/month" },
    outlook: "Very strong. IoT, robotics, and semiconductor industries are booming in the Philippines.",
    demandLevel: "Very High",
    furtherStudy: ["MS Computer Engineering", "MS Embedded Systems", "MS VLSI Design", "MS Robotics", "PhD in Computer Engineering"],
    certifications: ["PRC Licensed Electronics Engineer (related)", "FPGA Certification", "Embedded Systems Certification", "ARM Accredited Engineer", "CompTIA certifications"],
    guidelines: [
      "Build hardware projects (Arduino, Raspberry Pi, custom PCBs) to showcase skills.",
      "Learn HDL (Verilog/VHDL) and FPGA development—high-demand specialization.",
      "Master C/C++ for embedded programming—these are the languages of hardware.",
      "Seek OJT at semiconductor firms or robotics companies.",
      "Join IEEE Philippines for professional networking.",
      "IoT and edge AI are hot growth areas—develop skills in these domains.",
    ],
    bestForTracks: ["STEM"],
  },
  "BS Entertainment and Multimedia Computing": {
    description: "Design and development of games and multimedia content.",
    fullDescription: "BS Entertainment and Multimedia Computing (BS EMC) is a 4-year program focused on game development, animation, and multimedia computing. Students learn game programming, 3D modeling, digital arts, and interactive media—preparing for the growing gaming and entertainment technology industry.",
    careers: ["Game Developer", "Multimedia Artist", "UX Designer", "Digital Content Producer"],
    careerPath: [
      { role: "Junior Game Developer / Multimedia Artist", level: "Entry", years: "0-2 years", description: "Develop game features, create 3D assets, support multimedia production, and learn the pipeline." },
      { role: "Game Developer / Multimedia Specialist", level: "Mid", years: "2-6 years", description: "Lead game features, design interactive experiences, manage multimedia projects." },
      { role: "Senior Game Developer / Art Director / UX Lead", level: "Senior", years: "6-10 years", description: "Lead development teams, define art direction, or manage UX across products." },
      { role: "Studio Director / Creative Director", level: "Executive", years: "10+ years", description: "Found game studios, lead creative organizations, or hold executive creative roles." },
    ],
    coreSkills: ["Game Programming (Unity, Unreal)", "3D Modeling (Blender, Maya)", "Digital Art & Animation", "Interactive Design", "C# / C++ Programming", "Game Design Principles"],
    skillsToDevelop: ["AR/VR Development", "Procedural Generation", "Game AI", "Motion Capture", "UX/UI Design", "Digital Storytelling"],
    duration: "4 Years (8 Semesters)",
    curriculum: ["Game Development", "3D Modeling & Animation", "Interactive Media Design", "Game Programming", "Digital Arts", "Game Engine Architecture", "Multimedia Systems", "Game Production", "Artificial Intelligence for Games", "Capstone Game Project"],
    prerequisites: ["Creativity", "Programming interest", "Artistic aptitude", "Passion for games/media"],
    industries: ["Game Development Studios", "Animation Studios", "Digital Agencies", "Film & VFX", "Mobile App Development", "EdTech", "Advertising"],
    salaryRange: { entry: "₱20,000 - ₱35,000/month", mid: "₱40,000 - ₱75,000/month", senior: "₱90,000 - ₱180,000+/month" },
    outlook: "Growing. Philippine game dev industry is expanding; animation outsourcing is strong.",
    demandLevel: "High",
    furtherStudy: ["MS Computer Science (Game focus)", "MS Digital Media", "MFA in Interactive Arts", "MBA (for studio management)"],
    certifications: ["Unity Certified Developer", "Unreal Engine Certification", "Adobe Creative Suite Certification", "Autodesk Maya Certification"],
    guidelines: [
      "Build a game portfolio—create and publish small games on itch.io or mobile stores.",
      "Master at least one game engine (Unity is most accessible; Unreal for AAA).",
      "Develop both technical (programming) and artistic (3D, animation) skills.",
      "Participate in game jams (Ludum Dare, Global Game Jam) for experience and networking.",
      "Join the Philippine Game Development Festival (PGDF) community.",
      "Consider both game dev and animation outsourcing—Philippines is strong in both.",
    ],
    bestForTracks: ["STEM", "TVL", "GAS"],
  },
  "BS Industrial Technology": {
    description: "Applied technology for industrial processes and operations.",
    fullDescription: "BS Industrial Technology is a 4-year program focused on applied technology for manufacturing and industrial operations. Students learn industrial processes, quality control, production management, and technology systems—preparing for hands-on technical leadership roles in industry.",
    careers: ["Industrial Technologist", "Production Manager", "Quality Assurance Specialist", "Technical Supervisor"],
    careerPath: [
      { role: "Production Operator / QA Technician", level: "Entry", years: "0-3 years", description: "Operate industrial equipment, conduct quality checks, support production processes." },
      { role: "Production Supervisor / QA Specialist", level: "Mid", years: "3-7 years", description: "Supervise production teams, manage quality systems, optimize processes." },
      { role: "Production Manager / QA Manager", level: "Senior", years: "7-12 years", description: "Manage production operations, lead quality departments, implement improvement programs." },
      { role: "Plant Manager / Operations Director", level: "Executive", years: "12+ years", description: "Lead manufacturing plants, direct operations, or hold executive manufacturing roles." },
    ],
    coreSkills: ["Industrial Processes", "Quality Control", "Production Management", "Industrial Safety", "Technical Drawing", "Equipment Operation"],
    skillsToDevelop: ["Lean Manufacturing", "Six Sigma", "Automation & PLC", "Industrial IoT (Industry 4.0)", "Statistical Process Control", "Supply Chain Basics"],
    duration: "4 Years (8 Semesters) + OJT",
    curriculum: ["Industrial Materials & Processes", "Quality Control & Assurance", "Production Planning & Control", "Industrial Safety", "Machine Tools & Operations", "Industrial Automation", "Plant Maintenance", "Operations Management", "Industrial Ergonomics", "OJT"],
    prerequisites: ["Technical aptitude", "Hands-on interest", "Problem-solving ability", "Physical capability"],
    industries: ["Manufacturing", "Automotive", "Electronics", "Food & Beverage", "Pharmaceuticals", "Construction", "Energy"],
    salaryRange: { entry: "₱16,000 - ₱25,000/month", mid: "₱30,000 - ₱55,000/month", senior: "₱60,000 - ₱130,000+/month" },
    outlook: "Stable. Manufacturing resurgence and Industry 4.0 adoption sustain demand.",
    demandLevel: "Moderate",
    furtherStudy: ["MS Industrial Technology", "MS Manufacturing Engineering", "MBA (Operations)", "MS Quality Management"],
    certifications: ["Six Sigma Green/Black Belt", "Lean Manufacturing Certification", "OSHA Safety Certification", "ISO 9001 Lead Auditor", "Certified Production Technician (CPT)"],
    guidelines: [
      "Get Six Sigma and Lean Manufacturing certifications—highly valued in manufacturing.",
      "Seek OJT at manufacturing firms (San Miguel, Nestlé, automotive companies).",
      "Learn PLC programming and industrial automation—Industry 4.0 skills are in demand.",
      "Join the Philippine Association of Industrial Technology Educators.",
      "Develop safety management skills—industrial safety is a critical responsibility.",
      "Consider supervising roles early—leadership is the path to management.",
    ],
    bestForTracks: ["TVL", "STEM", "GAS"],
  },
  "BS Electronics Technology": {
    description: "Practical electronics for manufacturing and servicing.",
    fullDescription: "BS Electronics Technology is a 4-year program focused on practical electronics for manufacturing, servicing, and maintenance. Students learn electronic circuits, troubleshooting, equipment repair, and industrial electronics—preparing for hands-on technical roles in the electronics industry.",
    careers: ["Electronics Technician", "Service Engineer", "Maintenance Supervisor", "Field Technician"],
    careerPath: [
      { role: "Electronics Technician / Service Technician", level: "Entry", years: "0-3 years", description: "Repair electronics, troubleshoot equipment, support manufacturing, and perform maintenance." },
      { role: "Senior Technician / Field Service Engineer", level: "Mid", years: "3-7 years", description: "Handle complex repairs, service client equipment, train junior technicians, and lead maintenance." },
      { role: "Maintenance Supervisor / Service Manager", level: "Senior", years: "7-12 years", description: "Manage maintenance teams, oversee service operations, and implement preventive programs." },
      { role: "Maintenance Director / Technical Operations Manager", level: "Executive", years: "12+ years", description: "Lead maintenance organizations or technical operations across facilities." },
    ],
    coreSkills: ["Electronics Troubleshooting", "Circuit Repair", "Equipment Maintenance", "Soldering & PCB Work", "Test Equipment Operation", "Technical Documentation"],
    skillsToDevelop: ["Surface Mount Technology (SMT)", "Industrial Automation", "IoT Device Repair", "Robotics Maintenance", "Solar/Electronic Vehicle Systems", "Technical Training Skills"],
    duration: "4 Years (8 Semesters) + OJT",
    curriculum: ["Basic Electronics", "Digital Electronics", "Industrial Electronics", "Electronic Troubleshooting", "Microprocessor Applications", "Electronic Communications", "PCB Design & Fabrication", "Equipment Maintenance", "Industrial Safety", "OJT"],
    prerequisites: ["Hands-on technical interest", "Problem-solving ability", "Patience for detailed work", "Physical dexterity"],
    industries: ["Electronics Manufacturing", "Semiconductor", "Telecommunications", "Consumer Electronics Service", "Industrial Equipment", "Renewable Energy"],
    salaryRange: { entry: "₱15,000 - ₱24,000/month", mid: "₱28,000 - ₱50,000/month", senior: "₱55,000 - ₱120,000+/month" },
    outlook: "Stable. Philippines' electronics manufacturing industry sustains steady demand.",
    demandLevel: "Moderate",
    furtherStudy: ["BS Electronics Engineering (ECT to EE path)", "MS Electronics Technology", "MS Industrial Technology", "Technical Vocational Education"],
    certifications: ["PRC Registered Electronics Technician (ECT)", "IPC Certification (soldering/PCB)", "CompTIA A+ (for IT equipment)", "Manufacturer-Specific Certifications"],
    guidelines: [
      "Pass the PRC Electronics Technician (ECT) examination.",
      "Develop excellent soldering and PCB repair skills—fundamentals of the trade.",
      "Seek OJT at semiconductor firms or electronics service centers.",
      "Learn surface mount technology (SMT)—critical for modern electronics manufacturing.",
      "Consider bridging to BS Electronics Engineering for higher-level opportunities.",
      "Specialize in emerging areas: IoT devices, renewable energy systems, electric vehicles.",
    ],
    bestForTracks: ["TVL", "STEM", "GAS"],
  },
};

/** Get program info with fallback */
export function getProgramInfo(program: string): ProgramInfo {
  return (
    PROGRAM_INFO[program] || {
      description: "A college degree program aligned with your academic profile.",
      fullDescription: "This college degree program aligns with your academic strengths and SHS track. It offers rewarding career opportunities in growing industries. Consult with your guidance counselor for more specific information about this program.",
      careers: ["Professional in related field", "Researcher", "Specialist", "Industry Practitioner", "Entrepreneur"],
      careerPath: [
        { role: "Entry-Level Professional", level: "Entry", years: "0-3 years", description: "Start your career in an entry-level position to build foundational skills and experience." },
        { role: "Mid-Level Professional", level: "Mid", years: "3-7 years", description: "Take on increasing responsibilities and specialize in your area of interest." },
        { role: "Senior Professional", level: "Senior", years: "7-12 years", description: "Lead teams and projects, mentor juniors, and develop deep expertise." },
        { role: "Executive / Director", level: "Executive", years: "12+ years", description: "Lead organizations and shape strategy at the executive level." },
      ],
      coreSkills: ["Critical Thinking", "Communication", "Problem Solving", "Technical Knowledge", "Teamwork", "Adaptability"],
      skillsToDevelop: ["Leadership", "Digital Literacy", "Project Management", "Data Analysis", "Industry-Specific Tools", "Professional Networking"],
      duration: "4 Years (8 Semesters)",
      curriculum: ["Foundation Courses", "Major Subjects", "Electives", "Practicum/OJT", "Research/Thesis", "Capstone Project"],
      prerequisites: ["High school diploma", "Interest in the field", "Willingness to learn", "Basic academic skills"],
      industries: ["Various Industries", "Government", "Private Sector", "Non-Profit", "Education", "Entrepreneurship"],
      salaryRange: { entry: "₱18,000 - ₱28,000/month", mid: "₱35,000 - ₱60,000/month", senior: "₱70,000 - ₱150,000+/month" },
      outlook: "Positive career outlook with opportunities for growth and advancement.",
      demandLevel: "Moderate",
      furtherStudy: ["Master's Degree", "Professional Certifications", "Specialized Training", "Doctoral Studies"],
      certifications: ["Industry-Professional Certifications", "Technical Certifications", "Leadership Certifications"],
      guidelines: [
        "Maintain good academic standing throughout your studies.",
        "Seek internships and practical experience relevant to your field.",
        "Build a professional network through organizations and events.",
        "Develop both technical and soft skills for career success.",
        "Stay updated with industry trends and emerging technologies.",
        "Consider further studies to advance your career prospects.",
      ],
      bestForTracks: ["STEM", "ABM", "HUMSS", "TVL", "GAS"],
    }
  );
}
