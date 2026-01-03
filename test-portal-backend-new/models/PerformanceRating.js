const mongoose = require('mongoose');

const PerformanceRatingSchema = new mongoose.Schema({
    id: {type: Number},
    section: {type: String},
    email_id: {type: String},
    exam_mode_id: {type: Number},
    test_series_id: {type: Number},
    paper_code: {type : String},
    rating: {type : Number},
    ts: {type:String}
}, {collection: 'performance_rating', timestamps: true});
 
const PerformanceRating = mongoose.model('performance_rating', PerformanceRatingSchema);

module.exports = {
    PerformanceRating
}