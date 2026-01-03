const mongoose = require("mongoose");

const examPostTableSchema = new mongoose.Schema(
  {
    id: { type: Number },
    exam_id: { type: Number },
    exam_post_name: { type: String },
    ts: { type: String },
  },
  { collection: "exam_post_table", timestamps: true }
);

const ExamPostTable = mongoose.model("exam_post_table", examPostTableSchema);

module.exports = {
  ExamPostTable,
};
