/**
 * Seed script - populates:
 *  - Dataset table with 600 synthetic student records
 *  - CollegeProgram table with metadata
 *  - Default admin account (admin@pathoptima.edu / admin123)
 *  - A demo student account (student@pathoptima.edu / student123)
 *  - Demo recommendations, surveys, notifications for the student
 *
 * Run with: bun run db:seed
 */

import { db } from "../src/lib/db";
import { hashPassword } from "../src/lib/auth/auth";
import {
  generateDataset,
  COLLEGE_PROGRAMS,
  PROGRAM_INFO,
  TRACKS,
} from "../src/lib/ml/training-data";

async function main() {
  console.log("🌱 Seeding PathOptima database...");

  // 1. Dataset
  const existingDataset = await db.dataset.count();
  if (existingDataset === 0) {
    console.log("  → Generating 600 dataset records...");
    const samples = generateDataset(600);
    const trackNames = ["STEM", "ABM", "HUMSS", "TVL", "GAS"];
    await db.dataset.createMany({
      data: samples.map((s) => ({
        track: trackNames[s.features[0]] || "GAS",
        gwa: s.features[1],
        english: s.features[2],
        math: s.features[3],
        science: s.features[4],
        filipino: s.features[5],
        ict: s.features[6],
        specializedSubjects: s.features[7],
        collegeProgram: s.label,
      })),
    });
    console.log(`  ✓ Inserted ${samples.length} dataset records`);
  } else {
    console.log(`  → Dataset already has ${existingDataset} records, skipping`);
  }

  // 2. College Programs
  const existingPrograms = await db.collegeProgram.count();
  if (existingPrograms === 0) {
    console.log("  → Inserting college programs...");
    for (const program of COLLEGE_PROGRAMS) {
      const info = PROGRAM_INFO[program] || {
        description: "A college degree program.",
        careers: ["Professional"],
      };
      await db.collegeProgram.create({
        data: {
          name: program,
          description: info.description,
          trackMatch: JSON.stringify(matchTracksForProgram(program)),
          careers: JSON.stringify(info.careers),
        },
      });
    }
    console.log(`  ✓ Inserted ${COLLEGE_PROGRAMS.length} college programs`);
  } else {
    console.log(`  → Programs already has ${existingPrograms} records, skipping`);
  }

  // 3. Admin account
  const adminEmail = "admin@pathoptima.edu";
  const existingAdmin = await db.user.findUnique({ where: { email: adminEmail } });
  if (!existingAdmin) {
    console.log("  → Creating admin account...");
    await db.user.create({
      data: {
        fullname: "System Administrator",
        email: adminEmail,
        password: hashPassword("admin123"),
        role: "ADMIN",
      },
    });
    console.log(`  ✓ Admin created: ${adminEmail} / admin123`);
  } else {
    console.log("  → Admin already exists, skipping");
  }

  // 4. Demo student account
  const studentEmail = "student@pathoptima.edu";
  const existingStudent = await db.user.findUnique({
    where: { email: studentEmail },
    include: { profile: true, academic: true },
  });
  if (!existingStudent) {
    console.log("  → Creating demo student account...");
    const student = await db.user.create({
      data: {
        fullname: "Maria Santos",
        email: studentEmail,
        password: hashPassword("student123"),
        role: "STUDENT",
        profile: {
          create: {
            school: "Manila Science High School",
            track: "STEM",
            gwa: 91.5,
            gender: "Female",
            age: 17,
            graduationYear: 2024,
          },
        },
        academic: {
          create: {
            english: 90,
            math: 93,
            science: 92,
            filipino: 88,
            ict: 95,
            specializedSubjects: 91,
          },
        },
      },
      include: { profile: true, academic: true },
    });

    // Create a demo recommendation
    await db.recommendationResult.create({
      data: {
        userId: student.id,
        recommendedProgram: "BS Computer Science",
        confidence: 88.5,
        decisionPath: JSON.stringify([
          "Node 0: ict = 95.00 > 89.50 → go RIGHT",
          "Node 1: math = 93.00 > 88.50 → go RIGHT",
          "Node 2: track = 0.00 ≤ 0.50 → go LEFT",
          "Leaf: Predicted \"BS Computer Science\" (88.5% confidence, 42 training samples)",
        ]),
        explanation:
          "Based on your STEM track specialization with a GWA of 91.5, the Decision Tree model identified this program as your strongest match. Your strongest subjects are ICT (95), Mathematics (93), Science (92). Your excellent overall academic performance strongly supports this recommendation.",
        strengths: JSON.stringify(["ICT (95)", "Mathematics (93)", "Science (92)"]),
        weaknesses: JSON.stringify([]),
        matchingTrack: "STEM",
        careers: JSON.stringify([
          "Software Engineer",
          "Data Scientist",
          "Systems Analyst",
          "AI Engineer",
          "Game Developer",
        ]),
        topPrograms: JSON.stringify([
          { program: "BS Computer Science", confidence: 88.5 },
          { program: "BS Information Systems", confidence: 72.3 },
          { program: "BS Computer Engineering", confidence: 65.1 },
          { program: "BS Information Technology", confidence: 58.9 },
          { program: "BS Electronics Engineering", confidence: 41.2 },
        ]),
      },
    });

    // Demo survey responses
    const surveyQs = [
      { q: "The recommended program aligns with my interests.", c: "Perceived Alignment", a: "Strongly Agree" },
      { q: "I feel confident about my academic abilities for this program.", c: "Academic Confidence", a: "Agree" },
      { q: "I am satisfied with the recommendation I received.", c: "Decision Satisfaction", a: "Strongly Agree" },
      { q: "I was aware of the career options before using PathOptima.", c: "Awareness", a: "Disagree" },
    ];
    for (const sq of surveyQs) {
      await db.surveyResponse.create({
        data: {
          userId: student.id,
          question: sq.q,
          answer: sq.a,
          category: sq.c,
        },
      });
    }

    // Demo notifications
    await db.notification.createMany({
      data: [
        {
          userId: student.id,
          title: "Welcome to PathOptima!",
          message: "Complete your academic profile to receive personalized college program recommendations.",
          read: false,
        },
        {
          userId: student.id,
          title: "Recommendation Ready",
          message: "Your latest recommendation (BS Computer Science, 88.5% confidence) is ready to view.",
          read: false,
        },
        {
          userId: student.id,
          title: "Survey Available",
          message: "Please complete the feedback survey to help us improve our recommendations.",
          read: true,
        },
      ],
    });

    console.log(`  ✓ Demo student created: ${studentEmail} / student123`);
  } else {
    console.log("  → Demo student already exists, skipping");
  }

  console.log("\n✅ Seed complete!");
  console.log("\nLogin credentials:");
  console.log("  Admin:    admin@pathoptima.edu / admin123");
  console.log("  Student:  student@pathoptima.edu / student123");
}

function matchTracksForProgram(program: string): string[] {
  if (program.startsWith("BS Computer") || program.startsWith("BS Information") || program.includes("Engineering") || program.includes("Architecture") || program.includes("Mathematics") || program.includes("Physics") || program.includes("Chemistry") || program.includes("Biology") || program.includes("Nursing") || program.includes("Medical") || program.includes("Pharmacy")) {
    return ["STEM"];
  }
  if (program.includes("Accountancy") || program.includes("Business") || program.includes("Marketing") || program.includes("Finance") || program.includes("Economics") || program.includes("Hospitality") || program.includes("Tourism")) {
    return ["ABM"];
  }
  if (program.startsWith("AB ") || program.includes("Education") || program.includes("Laws") || program.includes("Social Work")) {
    return ["HUMSS"];
  }
  if (program.includes("Industrial Technology") || program.includes("Electronics Technology") || program.includes("Entertainment") || program.includes("Computer Engineering")) {
    return ["TVL", "STEM"];
  }
  return ["GAS"];
}

main()
  .catch((e) => {
    console.error("Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
