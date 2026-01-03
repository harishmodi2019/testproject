const mongoose = require("mongoose");

const examPostTierTableSchema = new mongoose.Schema(
  {
    id: { type: Number },
    order_list: { type: Number },
    exam_id: { type: Number },
    post_tier_name: { type: String },
    status: { type: Number },
    ts: { type: String },
    exam_post_id: { type: Number },
  },
  { collection: "exam_post_tier_table", timestamps: true }
);

const ExamPostTierTable = mongoose.model(
  "exam_post_tier_table",
  examPostTierTableSchema
);

module.exports = {
  ExamPostTierTable,
};

