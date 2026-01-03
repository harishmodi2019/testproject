const mongoose = require('mongoose');

const PaperCodeMasterTableCgltier2Schema = new mongoose.Schema({
    id: {type: Number},
    exam_mode_id: {type: Number},
    section: {type: String},
    paper_code: {type : String},
    test_title: {type : String},
    questions: {type : Number},
    time: {type : Number},
    marks: {type : Number},
    total_questions: {type: String},
    total_time: {type: String},
    total_marks: {type: String},
    langauge: {type: String},
    test_type: {type: String},
    status: {type: String},
    start_date: {type: String},
    start_time: {type: String},
    end_date: {type: String},
    end_time: {type: String},
    ts: {type: String}
}, {collection: 'paper_code_master_table_cgltier2', timestamps: true});
 
const PaperCodeMasterTableCgltier2 = mongoose.model('paper_code_master_table_cgltier2', PaperCodeMasterTableCgltier2Schema);

module.exports = {
    PaperCodeMasterTableCgltier2
}