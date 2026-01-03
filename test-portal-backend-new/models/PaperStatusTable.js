const mongoose = require('mongoose');

const PaperStatusTableSchema = new mongoose.Schema({
    id: {type: Number},
    email_id: {type: String},
    exam_mode_id: {type: Number},
    test_series_id: {type: Number},
    paper_code: {type : String},
    status: {type : Number},
    remaining_time: {type : String},
    pause_question: {type : Number},
    ts: {type:String}
}, {collection: 'paper_status_table', timestamps: false});
 
const PaperStatusTable = mongoose.model('paper_status_table', PaperStatusTableSchema);

module.exports = {
    PaperStatusTable
}