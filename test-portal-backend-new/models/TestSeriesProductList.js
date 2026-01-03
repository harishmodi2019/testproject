const mongoose = require("mongoose");
const Product = require("./Product");
const { TestSeriesName } = require("./TestSeriesName");

const testseriesproductlistSchema = new mongoose.Schema(
  {
    id: { type: Number },
    product_id: { type: Number, ref: "Product" },
    test_series_id: {
      type: Number,
      ref: "TestSeriesName",
    },
    exam_id: { type: Number, ref: "ExamMasterTable" },
    post_id: { type: Number, ref: "ExamPostTable" },
    tier_id: { type: Number , ref: "ExamPostTierTable" },
    mode_id: { type: Number , ref: "ExamModeTable" },
    test_series_id: { type: Number },
    ts: { type: Date },
  },
  {
    collection: "test_series_product_list",
    timestamps: true,
  }
);

const TestSeriesProductList = mongoose.model(
  "Testseriesproductlist",
  testseriesproductlistSchema
);

module.exports = TestSeriesProductList;
