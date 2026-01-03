const mongoose = require("mongoose");

const ProductMetaKeySchema = new mongoose.Schema(
  {
    id: { type: Number },
    product_id: { type: Number },
    meta_key: { type: String },
    meta_keywords: { type: String },
    ts: { type: Date },
  },
  { collection: "product_meta_key", timestamps: true }
);

const ProductMetaKey = mongoose.model("product_meta_key", ProductMetaKeySchema);

module.exports = ProductMetaKey;
