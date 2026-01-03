const mongoose = require('mongoose');

const ExamModeTableSchema = new mongoose.Schema({
    id: {type: Number},
    exam_mode_name: {type : String},
    logo: {type : String},
    ts: {type:String}
}, {collection: 'exam_mode_table', timestamps: true});
 
const ExamModeTable = mongoose.model('exam_mode_table', ExamModeTableSchema);

module.exports = {
    ExamModeTable
}