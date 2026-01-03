const mongoose = require('mongoose');

const RankingTableSchema = new mongoose.Schema({
    id: {type: Number},
    exam_mode_id: {type: Number},
    test_series_id: {type: Number},
    email_id: {type: String},
    paper_code: {type: String},
    total_marks: {type: Number},
    total_time_taken: {type: String},
    ts: {type: String}
}, {collection: 'ranking_table', timestamps: true});
 
const RankingTable = mongoose.model('ranking_table', RankingTableSchema);

module.exports = {
    RankingTable
}