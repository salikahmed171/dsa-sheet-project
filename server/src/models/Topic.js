const mongoose = require("mongoose");

const topicSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    order: {
      type: Number,
      required: true,
      default: 0,
    },
  },
  { timestamps: true }
);

topicSchema.index({ order: 1 });
topicSchema.index({ title: 1 }, { unique: true });

const Topic = mongoose.models.Topic || mongoose.model("Topic", topicSchema);

module.exports = Topic;
