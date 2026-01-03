// models/Product.js
const mongoose = require('mongoose');
    
const papercodeSchemaNew = new mongoose.Schema({
  paperCode: String,
  paperTitle: String,
  totalQuestions: Number,
  totalMarks: Number,
  totalTime: String,
  language: String,
  paperType: String,
  englishquestions: [{question:String,image:[{reference:String, imageUrl:String}]}],
  englishoptionA: [{option:String,image:[{reference:String, imageUrl:String}]}],
  englishoptionB: [{option:String,image:[{reference:String, imageUrl:String}]}],
  englishoptionC: [{option:String,image:[{reference:String, imageUrl:String}]}],
  englishoptionD: [{option:String,image:[{reference:String, imageUrl:String}]}],
  hindiquestions: [{question:String,image:[{reference:String, imageUrl:String}]}],
  HindioptionA: [{option:String,image:[{reference:String, imageUrl:String}]}],
  HindioptionB: [{option:String,image:[{reference:String, imageUrl:String}]}],
  HindioptionC: [{option:String,image:[{reference:String, imageUrl:String}]}],
  HindioptionD: [{option:String,image:[{reference:String, imageUrl:String}]}],
  answers: [{option:String,image:[{reference:String, imageUrl:String}]}],
  sections: [{option:String,image:[{reference:String, imageUrl:String}]}],
  solutions: [{option:String,image:[{reference:String, imageUrl:String}]}],
  hindiSolutions: [{option:String,image:[{reference:String, imageUrl:String}]}],
});

const PaperCodeNew = mongoose.model('PaperCodeNew', papercodeSchemaNew);
   
module.exports = PaperCodeNew;
