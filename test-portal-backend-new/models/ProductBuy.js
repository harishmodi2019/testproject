const mongoose = require("mongoose");

const productBuySchema = new mongoose.Schema(
  {
    id: { type: Number },
    // student_id: {type : Number},
    student_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "student-register", // Reference to the student-register model
      required: true,
    },
    email_id: { type: String },
    product_id: { type: String },
    programme_code: { type: String },
    order_id: { type: String },
    product_title: { type: String },
    pay_amount: { type: String },
    payment_mode: { type: String },
    payment_type: { type: String },
    reference_id: { type: String },
    message: { type: String },
    status: { type: String },

    ts: { type: String },
    Expiry_Date: { type: String },
  },
  { collection: "new_product_buy", timestamps: true }
);

const ProductBuy = mongoose.model("ProductBuy", productBuySchema);

module.exports = {
  ProductBuy,
};
