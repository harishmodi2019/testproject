const mongoose = require('mongoose');

const testSeriesPackageTableSchema = new mongoose.Schema({
    id: {type: Number},
    test_order_list: {type: Number},
    test_series_id: {type: Number},
    exam_mode_id: {type: Number},
    paper_code: {type : String},
    paid_status: {type : String},
    add_test_type: {type : String},
    status: {type : Number},
    ts: {type:String}
}, {collection: 'test_series_package_table', timestamps: true});
 
const TestSeriesPackageTable = mongoose.model('test_series_package_table', testSeriesPackageTableSchema);

module.exports = {
    TestSeriesPackageTable
}