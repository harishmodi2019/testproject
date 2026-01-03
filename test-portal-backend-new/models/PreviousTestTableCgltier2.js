const mongoose = require("mongoose");

const PreviousTestTableCgltier2Schema = new mongoose.Schema(
  {
    id: { type: Number },
    exam_mode_id: { type: Number },
    section: { type: String },
    paper_id: { type: Number },
    question_id: { type: Number },
    exam_id: { type: Number },
    exam_post_id: { type: Number },
    exam_tier_id: { type: Number },
    subject_id: { type: Number },
    paper_code: { type: String },
    eng_question: { type: String },
    hindi_question: { type: String },
    option1: { type: String },
    option2: { type: String },
    option3: { type: String },
    option4: { type: String },
    option1_hindi: { type: String },
    option2_hindi: { type: String },
    option3_hindi: { type: String },
    option4_hindi: { type: String },
    correct_answer: { type: String },
    solution: { type: String },
    hindi_solution: { type: String },
    marks: { type: String },
    minus_marking: { type: Number },
    topic_id: { type: Number },
    level: { type: String },
    ts: { type: String },
  },
  { collection: "previous_test_table_cgltier2", timestamps: true }
);

const PreviousTestTableCgltier2 = mongoose.model(
  "previous_test_table_cgltier2",
  PreviousTestTableCgltier2Schema
);

module.exports = {
  PreviousTestTableCgltier2,
};
