// `npm run setup` : resets and recreates the demo customer with the configured sample balances.
async function main() {
  process.env.SEED_DEMO = "false"; // we seed explicitly below
  const { client, init } = await import("../src/lib/db");
  const { seedDemo } = await import("../src/lib/seed");
  await init();
  await seedDemo(client, { reset: true });
  console.log("Seeded EICI demo users: marcusdnt@example.com and thomaskorenek@example.com (passwords are set in src/lib/seed.ts).");
}
main().catch((e) => { console.error(e); process.exit(1); });
