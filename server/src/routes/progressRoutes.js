const express = require("express");
const Progress = require("../models/Progress");

function createProgressRouter() {
  const router = express.Router();

  // GET /api/progress
  // Returns all completed problemIds for the logged-in user
  router.get("/", async (req, res) => {
    try {
      const userId = req.authUser._id;

      const records = await Progress.find({ userId, completed: true });
      const completedIds = records.map((r) => r.problemId.toString());

      return res.status(200).json({
        ok: true,
        completedIds,
      });
    } catch (error) {
      return res.status(500).json({
        ok: false,
        message: "Failed to fetch progress.",
        error: error.message,
      });
    }
  });

  // POST /api/progress/:problemId
  // Toggles completed true/false for a problem
  router.post("/:problemId", async (req, res) => {
    try {
      const userId = req.authUser._id;
      const { problemId } = req.params;

      const existing = await Progress.findOne({ userId, problemId });

      if (existing) {
        existing.completed = !existing.completed;
        await existing.save();

        return res.status(200).json({
          ok: true,
          problemId,
          completed: existing.completed,
        });
      }

      const record = await Progress.create({ userId, problemId, completed: true });

      return res.status(201).json({
        ok: true,
        problemId,
        completed: record.completed,
      });
    } catch (error) {
      return res.status(500).json({
        ok: false,
        message: "Failed to update progress.",
        error: error.message,
      });
    }
  });

  return router;
}

module.exports = { createProgressRouter };
