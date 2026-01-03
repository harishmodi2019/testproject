const mongoose = require("mongoose");
const { Schema } = mongoose;

// const transactionSchema = new Schema({
//   order_id: { type: String, required: true, unique: true },
//   cf_order_id: { type: String, required: true, unique: true },
//   order_amount: { type: Number, required: true },
//   order_currency: { type: String, required: true, default: 'INR' },
//   order_status: { type: String, required: true },
//   order_note: { type: String, required: true },
//   payment_session_id: { type: String, required: true },
//   created_at: { type: Date, default: Date.now },
//   order_expiry_time: { type: Date, required: true },
//   customer_details: {
//     customer_id: { type: String, required: true },
//     customer_name: { type: String, required: true },
//     customer_email: { type: String, required: true },
//     customer_phone: { type: String, required: true },
//     customer_uid: { type: String, default: null },
//   },
//   order_meta: {
//     return_url: { type: String, required: true },
//     notify_url: { type: String, required: true },
//     payment_methods: { type: [String], default: [] },
//   },
//   // Optional fields based on use cases
//   payments_url: { type: String }, // URL to access the payments
//   refunds_url: { type: String }, // URL to access the refunds
//   settlements_url: { type: String }, // URL to access the settlements
// }, { timestamps: true }); // This adds `createdAt` and `updatedAt` fields


const paymentMethodSchema = new Schema({}, { strict: false }); // Flexible schema for payment method details

const transactionSchema = new Schema(
  {
    order_id: { type: String, required: true, unique: true },
    cf_order_id: { type: String, required: true, unique: true },
    order_amount: { type: Number, required: true },
    order_currency: { type: String, required: true, default: "INR" },
    order_status: { type: String, required: true },
    order_note: { type: String, required: true },
    payment_session_id: { type: String, required: true },
    created_at: { type: Date, default: Date.now },
    order_expiry_time: { type: Date, required: true },
    customer_id: { type: String, required: true },
    customer_email: { type: String, required: true },
    payment_methods: paymentMethodSchema,
    product_id: { type: String}
  },
  { timestamps: true }
); // This adds `createdAt` and `updatedAt` fields

const TransactionDetail = mongoose.model("TransactionDetail", transactionSchema);

module.exports = TransactionDetail;
