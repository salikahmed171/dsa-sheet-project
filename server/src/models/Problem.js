const mongoose = require("mongoose");

const problemSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    topicId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Topic",
      required: true,
    },
    difficulty: {
      type: String,
      enum: ["Easy", "Medium", "Tough"],
      required: true,
    },
    youtubeLink: {
      type: String,
      default: "",
      trim: true,
    },
    practiceLink: {
      type: String,
      required: true,
      trim: true,
    },
    articleLink: {
      type: String,
      default: "",
      trim: true,
    },
  },
  { timestamps: true }
);

problemSchema.index({ topicId: 1, title: 1 }, { unique: true });

const Problem = mongoose.models.Problem || mongoose.model("Problem", problemSchema);

module.exports = Problem;
