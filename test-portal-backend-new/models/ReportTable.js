const mongoose = require('mongoose');

const ReportTableSchema = new mongoose.Schema({
    id: {type: Number},
    exam_mode_id: {type: Number},
    test_series_id: {type: Number},
    email_id: {type: String},
    paper_code: {type: String},
    question_no: {type: Number},
    reports_type: {type: String},
    reports: {type: String},
    resolve:{type:Number},
    ts: {type: String}
    
}, {collection: 'report_table', timestamps: true});
 
const ReportTable = mongoose.model('report_table', ReportTableSchema);

module.exports = {
    ReportTable
}