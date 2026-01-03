const mongoose = require("mongoose");

const ExamStandardSchema = new mongoose.Schema({
  exam_name: { type: String },
  standard_level: { type: Number },
  exam_id: { type: Number },
});

const ExamStandardTable = mongoose.model("exam_standard", ExamStandardSchema);

module.exports = ExamStandardTable;
