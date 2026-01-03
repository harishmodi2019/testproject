// models/Product.js
const mongoose = require('mongoose');
          
const papercodeSchema = new mongoose.Schema({
  examMode: String, 
  paperCode: String,
  paperTitle: String,
  totalQuestions: Number,
  totalMarks: Number,
  totalTime: Number,
  positiveMark: Number,
  negativeMark: Number,
  language: String,
  paperType: String,
  englishquestions: [{}],
  englishoptionA: [{}],
  englishoptionB: [{}],
  englishoptionC: [{}],
  englishoptionD: [{}],
  hindiquestions: [{}],
  HindioptionA: [{}],
  HindioptionB: [{}],
  HindioptionC: [{}],
  HindioptionD: [{}],
  answers: [{}],
  sections: [{}],
  solutions: [{}],
  hindiSolutions: [{}],
});

const PaperCode = mongoose.model('PaperCode', papercodeSchema);
   
module.exports = PaperCode;
