const mongoose = require('mongoose');

const SolutionSaveDataSchema = new mongoose.Schema({
    id: {type: Number},
    exam_mode_id: {type: Number},
    test_series_id: {type: Number},
    subject_id: {type: Number},
    email_id: {type: String},
    paper_code: {type: String},
    ques_no: {type: Number},
    time: {type: String}
}, {collection: 'solution_save_data', timestamps: true});
 
const SolutionSaveData = mongoose.model('solution_save_data', SolutionSaveDataSchema);

module.exports = {
    SolutionSaveData
}