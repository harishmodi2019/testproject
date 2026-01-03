// models/Product.js
const mongoose = require('mongoose');

const testseriesSchema = new mongoose.Schema({
  seriesTitle: String,
  totalPapers: String,
  totalMarks: String,
  totalDuration: String,
});

const TestSeries = mongoose.model('TestSeries', testseriesSchema);

module.exports = TestSeries;
