// models/Product.js
const mongoose = require("mongoose");

const testpassSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: true,
      // unique: true,
    },
    exam: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      required: true,
    },
    price: {
      type: Number,
      required: true,
    },
    expirePeriod: {
      type: String,
      required: true,
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
    name: String,
    max_price: Number,
    exam_id: Number,
    exam_mode_id: Number,
    post_tier_id: Number,
  },
  { collection: "testpasses", timestamp: true }
);

const TestPass = mongoose.model("testpass", testpassSchema);

module.exports = TestPass;
