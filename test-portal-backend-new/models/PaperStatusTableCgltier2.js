const mongoose = require('mongoose');

const PaperStatusTableCgltier2Schema = new mongoose.Schema({
    id: {type: Number},
    section: {type: String},
    email_id: {type: String},
    exam_mode_id: {type: Number},
    test_series_id: {type: Number},
    paper_code: {type : String},
    status: {type : Number},
    remaining_time: {type : String},
    pause_question: {type : Number},
    ts: {type:String}
}, {collection: 'paper_status_table_cgltier2', timestamps: true});
 
const PaperStatusTableCgltier2 = mongoose.model('paper_status_table_cgltier2', PaperStatusTableCgltier2Schema);

module.exports = {
    PaperStatusTableCgltier2
}