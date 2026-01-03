const mongoose = require('mongoose');

const LikeDislikeTableSchema = new mongoose.Schema({
    id: {type: Number},
    exam_mode_id: {type: Number},
    test_series_id: {type: Number},
    paper_code: {type : String},
    email_id: {type: String},
    question_no: {type: Number},
    status: {type:String},
    ts: {type: String}
}, {collection: 'like_dislike_table', timestamps: true});
 
const LikeDislikeTable = mongoose.model('like_dislike_table', LikeDislikeTableSchema);

module.exports = {
    LikeDislikeTable
}