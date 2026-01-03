// // backend/routes/payment.js
// const express = require('express');
// const router = express.Router();
// const axios = require('axios');

// // Set your Cashfree API credentials
// const APP_ID = "525548c5802522ef616779d7e45525";
// const SECRET_KEY = "3bed5dce0a3876c177ff5b1120dbff0a5f535b9a";

// router.post('/initiate', (req, res) => {
//   // Define payment data
//   const paymentData = {
//     appId: APP_ID,
//     orderId: '455446556', // Replace with your order ID
//     orderAmount: '100', // Replace with your order amount
//     orderCurrency: 'INR', // Replace with your currency
//     orderNote: 'Sample order',
//     customerName: 'John Doe',
//     customerPhone: '1234567890',
//     customerEmail: 'john.doe@example.com',
//     //returnUrl: 'https://example.com/payment/success', // Replace with your success URL
//     //notifyUrl: 'https://example.com/payment/notify',
//     // Include other payment details here
//   };

//   // Calculate the signature (similar to the previous example)
//   // ...

//   // Send a POST request to Cashfree to initiate the payment
//   axios.post('https://api.cashfree.com/api/v1/order/create', paymentData, {
//     headers: {
//       'x-client-id': APP_ID,
//       'x-client-secret': SECRET_KEY,
//       //'x-client-timestamp': timestamp,
//       //'x-client-signature': signature,
//       // Add other headers as needed
//     },
//   })
//   .then((response) => {
//     // Handle the Cashfree response, e.g., return a response to the frontend
//     res.json(response.data);
//   })
//   .catch((error) => {
//     // Handle errors and return an error response
//     res.status(500).json({ error: 'Payment initiation failed' });
//   });
// });

// module.exports = router;

// const express = require('express');
// const router = express.Router();
// const paymentController = require('../controllers/paymentController');

// //PAYMENT
// router.post("/payment", paymentController.payment);
// router.get("/payment/status/:orderid", paymentController.checkStatus);

// module.exports = router;

const express = require("express");
const router = express.Router();
const paymentController = require("../controllers/paymentController");

// function rawBodyCapture(req, res, buf, encoding) {
//   if (buf && buf.length) {
//     req.rawBody = buf.toString(encoding || "utf8"); // Store raw body in req.rawBody
//   }
// }

// function captureRawBody(req, res, next) {
//   req.rawBody = "";

//   req.on("data", (chunk) => {
//     req.rawBody += chunk.toString(); // Store raw body as string
//   });

//   req.on("end", () => {
//     next(); // Continue to the next middleware
//   });
// }

// Payment routes
router.post("/payment", paymentController.payment);
// router.get("/payment/status/:orderid", paymentController.checkStatus);
router.get("/payment/check-status/:orderId", paymentController.checkStatus);

// router.post(
//   "/payment/webhook",
//   express.json({ limit: "10mb", verify: rawBodyCapture }),
//   paymentController.WebhookData
// );
router.post("/payment/webhook", paymentController.WebhookData);

module.exports = router;
