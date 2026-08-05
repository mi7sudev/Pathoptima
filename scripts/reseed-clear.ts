import { db } from "../src/lib/db";

async function main() {
  console.log("Deleting existing CollegeProgram rows...");
  const delProg = await db.collegeProgram.deleteMany({});
  console.log(`  Deleted ${delProg.count} programs`);

  console.log("Deleting existing Dataset rows...");
  const delData = await db.dataset.deleteMany({});
  console.log(`  Deleted ${delData.count} dataset rows`);

  console.log("Deleting existing RecommendationResult rows...");
  const delRec = await db.recommendationResult.deleteMany({});
  console.log(`  Deleted ${delRec.count} recommendation rows`);

  console.log("Done clearing tables. Now run: bun run db:seed");
  await db.$disconnect();
}
main().catch((e) => {
  console.error(e);
  process.exit(1);
});
