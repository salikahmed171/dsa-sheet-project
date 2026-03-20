const express = require("express");
const Topic = require("../models/Topic");
const Problem = require("../models/Problem");

function createTopicsRouter() {
    const router = express.Router();

    router.get("/", async (req, res) => {
        try {
            const topics = await Topic.find().sort({ order: 1 });

            const topicsWithProblems = await Promise.all(
                topics.map(async (topic) => {
                    const problems = await Problem.find({ topicId: topic._id }).sort({
                        createdAt: 1,
                    });

                    return {
                        id: topic._id.toString(),
                        title: topic.title,
                        order: topic.order,
                        problems: problems.map((p) => ({
                            id: p._id.toString(),
                            title: p.title,
                            difficulty: p.difficulty,
                            youtubeLink: p.youtubeLink || "",
                            practiceLink: p.practiceLink || "",
                            articleLink: p.articleLink || "",
                        })),
                    };
                })
            );

            return res.status(200).json({
                ok: true,
                data: topicsWithProblems,
            });
        } catch (error) {
            return res.status(500).json({
                ok: false,
                message: "Failed to fetch topics.",
                error: error.message,
            });
        }
    });

    return router;
}

module.exports = { createTopicsRouter };
