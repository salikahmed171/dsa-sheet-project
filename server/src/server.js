try {
  require("dotenv").config();
} catch (_error) {
  console.warn("[ENV] dotenv not installed; using process environment only.");
}

const { createApp } = require("./app");
const { connectDatabase } = require("./config/db");
const { getEnvConfig } = require("./config/env");

async function startServer() {
  try {
    const env = getEnvConfig();
    await connectDatabase();

    const app = createApp(env.clientOrigin, env.jwtSecret);

    app.listen(env.port, () => {
      console.log(`[API] Server running on port ${env.port} (${env.nodeEnv})`);
    });
  } catch (error) {
    console.error("[API] Failed to start server:", error.message);
    process.exit(1);
  }
}

startServer();
