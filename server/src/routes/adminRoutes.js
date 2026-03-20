const express = require("express");
const mongoose = require("mongoose");

const Topic = require("../models/Topic");
const Problem = require("../models/Problem");
const Progress = require("../models/Progress");

const ALLOWED_DIFFICULTIES = ["Easy", "Medium", "Tough"];

function normalizeText(value) {
    return String(value || "").trim();
}

function isValidObjectId(value) {
    return mongoose.Types.ObjectId.isValid(value);
}

function validateTopicInput(body) {
    const title = normalizeText(body.title);
    const orderValue = Number(body.order);
    const hasOrder = Number.isFinite(orderValue);

    if (!title) {
        return { ok: false, message: "Topic title is required." };
    }

    return {
        ok: true,
        value: {
            title,
            order: hasOrder ? orderValue : 0,
        },
    };
}

function validateProblemInput(body) {
    const title = normalizeText(body.title);
    const difficulty = normalizeText(body.difficulty);
    const youtubeLink = normalizeText(body.youtubeLink);
    const practiceLink = normalizeText(body.practiceLink || body.leetcodeLink);
    const articleLink = normalizeText(body.articleLink);

    if (!title) {
        return { ok: false, message: "Problem title is required." };
    }

    if (!ALLOWED_DIFFICULTIES.includes(difficulty)) {
        return { ok: false, message: "Difficulty must be Easy, Medium, or Tough." };
    }

    if (!practiceLink) {
        return { ok: false, message: "Practice link is required." };
    }

    return {
        ok: true,
        value: {
            title,
            difficulty,
            youtubeLink,
            practiceLink,
            articleLink,
        },
    };
}

function createAdminRouter() {
    const router = express.Router();

    router.post("/topics", async (req, res) => {
        try {
            const validation = validateTopicInput(req.body);
            if (!validation.ok) {
                return res.status(400).json({ ok: false, message: validation.message });
            }

            const topic = await Topic.create(validation.value);

            return res.status(201).json({
                ok: true,
                message: "Topic created successfully.",
                topic,
            });
        } catch (error) {
            return res.status(500).json({
                ok: false,
                message: "Failed to create topic.",
                error: error.message,
            });
        }
    });

    router.delete("/topics/:topicId", async (req, res) => {
        try {
            const { topicId } = req.params;

            if (!isValidObjectId(topicId)) {
                return res.status(400).json({ ok: false, message: "Invalid topic id." });
            }

            const topic = await Topic.findById(topicId);
            if (!topic) {
                return res.status(404).json({ ok: false, message: "Topic not found." });
            }

            const problems = await Problem.find({ topicId }, { _id: 1 });
            const problemIds = problems.map((problem) => problem._id);

            await Progress.deleteMany({ problemId: { $in: problemIds } });
            await Problem.deleteMany({ topicId });
            await Topic.findByIdAndDelete(topicId);

            return res.status(200).json({
                ok: true,
                message: "Topic deleted successfully.",
            });
        } catch (error) {
            return res.status(500).json({
                ok: false,
                message: "Failed to delete topic.",
                error: error.message,
            });
        }
    });

    router.post("/topics/:topicId/problems", async (req, res) => {
        try {
            const { topicId } = req.params;

            if (!isValidObjectId(topicId)) {
                return res.status(400).json({ ok: false, message: "Invalid topic id." });
            }

            const topic = await Topic.findById(topicId);
            if (!topic) {
                return res.status(404).json({ ok: false, message: "Topic not found." });
            }

            const validation = validateProblemInput(req.body);
            if (!validation.ok) {
                return res.status(400).json({ ok: false, message: validation.message });
            }

            const problem = await Problem.create({
                ...validation.value,
                topicId,
            });

            return res.status(201).json({
                ok: true,
                message: "Problem created successfully.",
                problem,
            });
        } catch (error) {
            return res.status(500).json({
                ok: false,
                message: "Failed to create problem.",
                error: error.message,
            });
        }
    });

    router.delete("/problems/:problemId", async (req, res) => {
        try {
            const { problemId } = req.params;

            if (!isValidObjectId(problemId)) {
                return res.status(400).json({ ok: false, message: "Invalid problem id." });
            }

            const problem = await Problem.findById(problemId);
            if (!problem) {
                return res.status(404).json({ ok: false, message: "Problem not found." });
            }

            await Progress.deleteMany({ problemId });
            await Problem.findByIdAndDelete(problemId);

            return res.status(200).json({
                ok: true,
                message: "Problem deleted successfully.",
            });
        } catch (error) {
            return res.status(500).json({
                ok: false,
                message: "Failed to delete problem.",
                error: error.message,
            });
        }
    });

    return router;
}

module.exports = { createAdminRouter };
