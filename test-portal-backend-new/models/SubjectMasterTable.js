const mongoose = require('mongoose');

const SubjectMasterTableSchema = new mongoose.Schema({
    id: {type: Number},
    subject_name: {type: String},
    ts: {type: String}
}, {collection: 'subject_master_table', timestamps: true});
 
const SubjectMasterTable = mongoose.model('subject_master_table', SubjectMasterTableSchema);

module.exports = {
    SubjectMasterTable
}