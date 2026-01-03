const mongoose = require('mongoose');

const testSeriesNameSchema = new mongoose.Schema({   
    id: {type: Number},
    category_id: {type: Number},
    post_tier_id: {type: Number},
    test_type_id: {type: Number},
    test_series_name: {type : String},
    price: {type : String},
    max_price: {type : String},
    test_series_start_date: {type : String},
    test_series_start_time: {type : String},
    test_series_end_date: {type : String},
    test_series_end_time: {type : String},
    content: {type : String},
    orderList: {type : Number},
    status: {type : Number},
    ts: {type:String}
}, {collection: 'test_series_name', timestamps: true});
 
const TestSeriesName = mongoose.model('test_series_name', testSeriesNameSchema);

module.exports = 
   {TestSeriesName};
