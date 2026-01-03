const mongoose = require('mongoose');

const AnswerListCgltier2Schema = new mongoose.Schema({
    id: {type: Number},
    section: {type: String},
    exam_mode_id: {type: Number},
    test_series_id: {type: Number},
    subject_id: {type: Number},
    email_id: {type: String},
    paper_code: {type: String},
    question_no: {type: Number},
    answer: {type: String},
    correct_answer: {type: String},
    answer_status: {type: Number},
    answer_time: {type: String},
    time: {type: String}
}, {collection: 'answer_list_cgltier2', timestamps: true});
 
const AnswerListCgltier2 = mongoose.model('answer_list_cgltier2', AnswerListCgltier2Schema);

module.exports = {
    AnswerListCgltier2
}