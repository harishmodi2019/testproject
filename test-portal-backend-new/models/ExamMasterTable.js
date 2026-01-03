const mongoose = require('mongoose');

const examMasterTableSchema = new mongoose.Schema({
    id: {type: Number},
    exam_name: {type : String},
    logo: {type : String},
    ts: {type:String}
}, {collection: 'exam_master_table', timestamps: true});
 
const ExamMasterTable = mongoose.model('exam_master_table', examMasterTableSchema);

module.exports = {
    ExamMasterTable
}