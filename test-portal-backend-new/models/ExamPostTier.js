const mongoose = require("mongoose");

const ExamPostTierSchema = new mongoose.Schema(
  {
    id: { type: Number },
    exam_id: { type: Number },
    exam_post_id: { type: Number },
    exam_post_tier_name: { type: String },
    ts: { type: String },
  },
  {
    collection: "exam_post_tier",
    timestamps: true,
  }
);

const ExamPostTier = mongoose.model("exam_post_tier", ExamPostTierSchema);

module.exports = { ExamPostTier };
