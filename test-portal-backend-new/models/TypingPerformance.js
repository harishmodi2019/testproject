const mongoose = require('mongoose');

const TypingPerformanceSchema = new mongoose.Schema({
    id: {type: Number},
    email_id: {type: String},
    paper_code: {type: String},
    student_paragraph: {type: String},
    paragraph: {type : String},
    accuracy: {type : Number},
    wrong: {type : Number},
    gross_speed: {type : Number},
    total_depression: {type : Number},
    accurate_depression: {type : Number},
    speed: {type : Number},
    time: {type : String},
    status: {type: Number},
    ts: {type:String}
}, {collection: 'typing_performance', timestamps: true});
 
const TypingPerformance = mongoose.model('typing_performance', TypingPerformanceSchema);

module.exports = {
  TypingPerformance
}