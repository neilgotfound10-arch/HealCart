import app from "./app.js";
import { connectDB, startDbReconnectLoop } from "./db.js";
import { seedAll } from "./seed/seed.js";

const PORT = process.env.PORT || 4000;

async function main() {
  try {
    await connectDB();
    await seedAll();
  } catch (err) {
    // Don't crash the server. This helps frontend show errors instead of 502.
    // eslint-disable-next-line no-console
    console.error("MongoDB unavailable, backend will start without DB:", err?.message || err);
  }

  startDbReconnectLoop(15000);

  app.listen(PORT, () => {
    // eslint-disable-next-line no-console
    console.log(`HealCart backend listening on port ${PORT}`);
  });
}

main().catch((err) => {
  // eslint-disable-next-line no-console
  console.error("Failed to start backend:", err);
  process.exit(1);
});

