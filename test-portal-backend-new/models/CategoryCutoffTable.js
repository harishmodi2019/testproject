const mongoose = require('mongoose');

const CategoryCutoffTableSchema = new mongoose.Schema({
    id: {type: Number},
    exam_mode_id: {type: Number},
    paper_code: {type: String},
    ur: {type: Number},
    ews: {type: Number},
    obc: {type: Number},
    sc: {type: Number},
    st: {type: Number},
    oh: {type: Number},
    hh: {type: Number},
    Others_PWD: {type: Number},
    esm: {type: Number},
    ts: {type: String}
}, {collection: 'category_cutoff_table', timestamps: true});
 
const CategoryCutoffTable = mongoose.model('category_cutoff_table', CategoryCutoffTableSchema);

module.exports = {
    CategoryCutoffTable
}