import { getDb } from "./index";

async function main() {
  console.log("Initializing and seeding Sales and Communication database...");
  await getDb();
  console.log("Database ready.");
  process.exit(0);
}

main().catch((err) => {
  console.error("Failed to seed database:", err);
  process.exit(1);
});
