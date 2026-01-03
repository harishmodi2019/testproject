const mongoose = require("mongoose");

const DummyProductSchema = new mongoose.Schema({
  id: { type: Number },
  Product_title: { type: String },
  product_price: { type: Number },
  product_max_price: { type: Number },
  product_validation_period: { type: Number },
  status: { type: Number },
  exam_id: { type: Array },
  exam_post_id: { type: Array },
  exam_post_tier_id: { type: Array },
  exam_mode_id: { type: Array },
  description: { type: Array },
  slug: { type: String}
});

const DummyProduct = mongoose.model("dummyproduct", DummyProductSchema);

module.exports = DummyProduct;
