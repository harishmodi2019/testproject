// models/Product.js
const mongoose = require('mongoose');

const LiveTestCountMasterTableSchema = new mongoose.Schema({
  id: Number,
  paper_code: String,
  attempt: Number
}, {collection: 'live_test_count_master_table', timestamps: true});

const LiveTestCountMasterTable = mongoose.model('live_test_count_master_table', LiveTestCountMasterTableSchema);

module.exports = {
    LiveTestCountMasterTable
};
