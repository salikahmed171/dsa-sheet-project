const express = require("express");
const cors = require("cors");

const healthRoutes = require("./routes/healthRoutes");
const { createAuthRouter, createRequireAuth, createRequireAdmin } = require("./auth");
const { createTopicsRouter } = require("./routes/topicsRoutes");
const { createProgressRouter } = require("./routes/progressRoutes");
const { createAdminRouter } = require("./routes/adminRoutes");

function createApp(clientOrigin, jwtSecret) {
  const app = express();
  const requireAuth = createRequireAuth(jwtSecret);
  const requireAdmin = createRequireAdmin(jwtSecret);

  app.use(
    cors({
      origin: clientOrigin,
      credentials: true,
    })
  );

  app.use(express.json());

  app.use("/api", healthRoutes);
  app.use("/api/auth", createAuthRouter(jwtSecret));
  app.use("/api/topics", createTopicsRouter());
  app.use("/api/progress", requireAuth, createProgressRouter());
  app.use("/api/admin", requireAdmin, createAdminRouter());

  app.use((req, res) => {
    res.status(404).json({
      ok: false,
      message: `Route not found: ${req.method} ${req.originalUrl}`,
    });
  });

  return app;
}

module.exports = { createApp };
