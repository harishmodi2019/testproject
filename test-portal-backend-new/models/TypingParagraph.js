const mongoose = require('mongoose');

const TypingParagraphSchema = new mongoose.Schema({
    id: {type: Number},
    exam: {type: String},
    type: {type: String},
    date: {type: String},
    paper_code: {type : String},
    title: {type : String},
    paragraph: {type : String},
    time: {type : Number},
    status: {type : Number},
    ts: {type:String}
}, {collection: 'typing_paragraph', timestamps: true});
 
const TypingParagraph = mongoose.model('typing_paragraph', TypingParagraphSchema);

module.exports = {
    TypingParagraph
}