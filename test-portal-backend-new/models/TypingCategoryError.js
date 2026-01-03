const mongoose = require('mongoose');

const TypingCategoryErrorSchema = new mongoose.Schema({
    id: {type: Number},
    exam: {type: String},
    category: {type: String},
    error: {type: Number},
    wpm: {type : Number},
    status: {type : Number},
    ts: {type:String}
}, {collection: 'typing_category_error', timestamps: true});
 
const TypingCategoryError = mongoose.model('typing_category_error', TypingCategoryErrorSchema);

module.exports = {
    TypingCategoryError
}