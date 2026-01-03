const mongoose = require("mongoose");

const PaperCodeMasterTableSchema = new mongoose.Schema(
  {
    id: { type: Number },
    exam_mode_id: { type: Number },
    subject_id: { type: Number },
    paper_code: { type: String },
    test_title: { type: String },
    questions: { type: Number },
    time: { type: Number },
    marks: { type: Number },
    langauge: { type: String },
    test_type: { type: String },
    status: { type: String },
    start_date: { type: String },
    start_time: { type: String },
    end_date: { type: String },
    end_time: { type: String },
    ts: { type: String },
  },
  { collection: "paper_code_master_table", timestamps: true }
);

const PaperCodeMasterTable = mongoose.model(
  "paper_code_master_table",
  PaperCodeMasterTableSchema
);

module.exports = {
  PaperCodeMasterTable,
};
