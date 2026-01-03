const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    id: { type: Number },
    upload_id: { type: Number },
    product_title: { type: String },
    orderList: { type: Number },
    product_permalink: { type: String },
    seo_title: { type: String },
    product_price: { type: Number },
    product_max_price: { type: Number },
    product_validation_period: { type: Number },
    product_image: { type: String },
    product_mobile_image: { type: String },
    product_pdf: { type: String },
    video_url: { type: String },
    product_description: { type: String },
    status: { type: Number },
    ts: { type: Date },
    exam_id: { type: [Number] },
    exam_post_id: { type: [Number] },
    exam_post_tier_id: { type: [Number] },
    exam_mode_id: { type: [Number] },
    // variety_id: { type: Number },
    // selected_variety_id: { type: Number },
  },
  { collection: "dummyproducts", timestamps: true }
);

const Product = mongoose.model("dummyproducts", productSchema);

module.exports = Product;
