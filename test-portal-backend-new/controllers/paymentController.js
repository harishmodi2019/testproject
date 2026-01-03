const axios = require("axios");
const crypto = require("crypto");
// const User = require("../models/student-register");
const { StudentRegister: User } = require("../models/student-register");

const DummyProduct = require("../models/DummyProduct");
const TransactionDetail = require("../models/TransactionalModel");
const Purchase = require("../models/PurchaseModel");
const { ProductBuy } = require("../models/ProductBuy");

const APP_ID = process.env.CASHFREE_APP_ID;
// const APP_ID = process.env.APP_ID;
// const SECRET_KEY = process.env.SECRET_KEY;
const SECRET_KEY = process.env.CASHFREE_SECRET_KEY;
const RETURN_URL = process.env.CASHFREE_RETURN_URL;
const NOTIFY_URL = process.env.CASHFREE_NOTIFY_URL;

exports.payment = async (req, res) => {
  const { userId, productId } = req.body;

  //

  if (!userId || !productId) {
    return res
      .status(400)
      .json({ error: "User ID and Product ID are required" });
  }

  try {
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    const product = await DummyProduct.findOne({ id: productId });
    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }

    const orderId = [product.id.toString(), Date.now()].join("-");
    const options = {
      method: "POST",
      url: "https://api.cashfree.com/pg/orders",
      data: {
        customer_details: {
          customer_id: user._id.toString(),
          customer_email: user.email_id,
          customer_phone: user.mobile_number,
          customer_name: user.full_name,
        },
        order_id: orderId,
        order_amount: `${product.product_price}`,
        order_currency: "INR",
        order_note: `${product.Product_title}`,
        order_meta: {
          return_url: RETURN_URL,
          notify_url: NOTIFY_URL,
        },
      },
      headers: {
        accept: "application/json",
        "x-api-version": "2022-09-01",
        "content-type": "application/json",
        "x-client-id": APP_ID,
        "x-client-secret": SECRET_KEY,
      },
    };

    const response = await axios.request(options);

    if (response.data.order_status === "ACTIVE") {
      const cftoken = response.data.payment_session_id;
      const orderDetails = response.data;
      res.json({
        cftoken: response.data.payment_session_id,
        orderId: response.data.order_id,
        orderDetails: response.data,
      });
    } else {
      console.error("Order creation failed:", response.data.message);
      res.status(400).json({ error: response.data.message });
    }
  } catch (error) {
    console.error(
      "Error during Cashfree API request:",
      error.response ? error.response.data : error.message
    );
    res.status(500).json({
      error: "Internal Server Error",
      details: error.response ? error.response.data : error.message,
    });
    if (!res.headersSent) {
      res.status(500).json({
        error: "Internal server Error",
        details: error.response ? error.response.data : error.message,
      });
    }
  }
};

exports.WebhookData = async (req, res) => {
  try {
    const ts = req.headers["x-webhook-timestamp"];
    const signature = req.headers["x-webhook-signature"];

    const currTs = Math.floor(new Date().getTime() / 1000);
    // Check if the timestamp is older than 30 seconds
    if (!ts || currTs - ts > 30) {
      return res.status(400).send("Failed: Timestamp expired or missing");
    }
    const rawBody = req.rawBody;
    if (!rawBody) {
      return res.status(400).send("Failed: Raw body missing");
    }
    const genSignature = verify(String(ts), String(rawBody));

    if (signature !== genSignature) {
      return res.status(401).send("Failed: Invalid signature");
    }
    // Send acknowledgment immediately
    res.status(200).send("Webhook received");
    // Process webhook data asynchronously
    await processWebhookData(rawBody);
  } catch (error) {
    if (!res.headersSent) {
      return res.status(500).json({
        error: "Internal Server Error",
        details: error.message,
      });
    }
  }
};
// Asynchronous webhook data processing
const processWebhookData = async (rawBody) => {
  try {
    const webhookData = JSON.parse(rawBody);
    const { data } = webhookData;
    const { customer_details, order, payment } = data;
    const { customer_id, customer_email } = customer_details;
    const { order_id, order_amount, order_note } = order;
    const product_id = order_id.split("-")[0];
    const payment_method = payment.payment_method || {};
    let paymentMethodDetails = "";

    if (payment_method.upi) {
      paymentMethodDetails = `UPI (${payment_method.upi.upi_id || "unkown"})`;
    } else if (payment_method.card) {
      paymentMethodDetails = `Card (${
        payment_method.card.card_type || "unkown"
      })`;
    } else {
      paymentMethodDetails = "Unknown Payment Method";
    }

    // Check the payment status
    if (
      payment.payment_status === "SUCCESS" ||
      payment.payment_status === "PAID"
    ) {
      const existingProductBuy = await ProductBuy.findOne({ order_id });
      if (existingProductBuy) {
        return;
      }

      const lastProductBuyObject = await ProductBuy.findOne().sort({
        id: -1,
      });
      const newProductBuyId = lastProductBuyObject
        ? lastProductBuyObject.id + 1
        : 1;

      const purchaseTime = new Date(payment.payment_time);
      const expiryDate = new Date(purchaseTime);
      expiryDate.setFullYear(expiryDate.getFullYear() + 1);
      const formattedPurchaseTime = purchaseTime.toISOString(); // Convert to UTC ISO string
      const formattedExpiryDate = expiryDate.toISOString();

      const newProductBuy = new ProductBuy({
        id: newProductBuyId,
        student_id: customer_id,
        email_id: customer_email,
        product_id,
        order_id,
        product_title: order_note,
        payment_mode: paymentMethodDetails,
        pay_amount: order_amount,
        reference_id: payment.cf_payment_id,
        message: payment.payment_message,
        status: payment.payment_status,
        // ts: payment.payment_time,
        ts: formattedPurchaseTime,
        Expiry_Date: formattedExpiryDate,
      });

      await newProductBuy.save();
    }
  } catch (error) {
    console.error("Error processing webhook data:", error);
  }
};

// Signature verification function
function verify(ts, rawBody) {
  const body = ts + rawBody;
  const secretKey = SECRET_KEY;
  return crypto.createHmac("sha256", secretKey).update(body).digest("base64");
}

// // Signature verification function (used for Cashfree webhook signature)
// function verifySignature(ts, rawBody, secretKey) {
//   const body = ts + rawBody; // Concatenate timestamp and raw body
//   return crypto.createHmac("sha256", secretKey).update(body).digest("base64");
// }

// exports.checkStatus = async (req, res) => {
//
//   const orderid = req.params.orderid;
//   //
//   const product_id = orderid.split("-")[0];

//   try {
//     const options = {
//       method: "GET",
//       url: `https://api.cashfree.com/pg/orders/${orderid}`,
//       headers: {
//         accept: "application/json",
//         "x-api-version": "2022-09-01",
//         "content-type": "application/json",
//         "x-client-id": APP_ID,
//         "x-client-secret": SECRET_KEY,
//       },
//     };

//

// exports.checkStatus = async (req, res) => {
//   // const orderId = req.params.order_id;
//   const orderId = req.query.order_id;

//   try {
//     const response = await axios.get(
//       `https://api.cashfree.com/pg/orders/${orderId}`,
//       {
//         headers: {
//           accept: "application/json",
//           "x-api-version": "2022-09-01",
//           "x-client-id": APP_ID,
//           "x-client-secret": SECRET_KEY,
//         },
//       }
//     );

//

//     const paymentStatus = response.data.order_status;

//     if (
//       paymentStatus === "Paid" ||
//       paymentStatus === "Success" ||
//       paymentStatus === "PAID" ||
//       paymentStatus === "SUCCESS"
//     ) {
//       return res.status(200).json({
//         status: "Success",
//         message: "Payment successful",
//         details: response.data,
//       });
//     } else {
//       return res.status(400).json({
//         status: "Failed",
//         message: "Payment not completed",
//         details: response.data,
//       });
//     }
//   } catch (error) {
//
//     console.error("Error checking payment status:", error.message);
//     return res.status(500).json({
//       status: "Error",
//       message: "Failed to check payment status",
//     });
//   }
// };

// exports.checkStatus = async (req, res) => {
//   const orderId = req.query.order_id;

//   if (!orderId) {
//     return res.status(400).json({
//       status: "Error",
//       message: "Missing or invalid order_id",
//     });
//   }

//   try {
//     // Step 1: Check status in ProductBuy collection
//     const productBuy = await ProductBuy.findOne({ order_id: orderId });

//     if (productBuy) {
//       if (productBuy.status === "SUCCESS") {
//         return res.status(200).json({
//           status: "Success",
//           message: "Payment successful",
//           details: productBuy, // Return details from database
//         });
//       } else {
//         return res.status(400).json({
//           status: "Failed",
//           message: "Payment not completed in our records",
//         });
//       }
//     }

//     // Step 2: If not found in the database, check with Cashfree API
//     const response = await axios.get(
//       `https://api.cashfree.com/pg/orders/${orderId}`,
//       {
//         headers: {
//           accept: "application/json",
//           "x-api-version": "2022-09-01",
//           "x-client-id": APP_ID,
//           "x-client-secret": SECRET_KEY,
//         },
//       }
//     );

//

//     const paymentStatus = response.data.order_status;

//     if (
//       paymentStatus === "Paid" ||
//       paymentStatus === "Success" ||
//       paymentStatus === "PAID" ||
//       paymentStatus === "SUCCESS"
//     ) {
//       return res.status(200).json({
//         status: "Success",
//         message: "Payment successful",
//         details: response.data,
//       });
//     } else {
//       return res.status(400).json({
//         status: "Failed",
//         message: "Payment not completed",
//         details: response.data,
//       });
//     }
//   } catch (error) {
//     console.error("Error checking payment status:", error.message);
//     return res.status(500).json({
//       status: "Error",
//       message: "Failed to check payment status",
//     });
//   }
// };

exports.checkStatus = async (req, res) => {
  const { orderId } = req.params;

  if (!orderId) {
    return res.status(400).json({
      status: "Error",
      message: "Missing or invalid order ID",
    });
  }

  try {
    // Step 1: Check the payment status directly from Cashfree API
    const response = await axios.get(
      `https://api.cashfree.com/pg/orders/${orderId}`,
      {
        headers: {
          accept: "application/json",
          "x-api-version": "2022-09-01",
          "x-client-id": APP_ID,
          "x-client-secret": SECRET_KEY,
        },
      }
    );

    // Extract the payment status
    const {
      order_status: paymentStatus,
      order_id,
      order_amount,
    } = response.data;

    // Step 2: Respond based on Cashfree's payment status
    if (
      paymentStatus === "Paid" ||
      paymentStatus === "Success" ||
      paymentStatus === "PAID" ||
      paymentStatus === "SUCCESS"
    ) {
      return res.status(200).json({
        status: "Success",
        message: "Your payment was successful!",
        order_id,
        amount: order_amount,
        details: response.data, // Include optional additional details
      });
    } else if (
      paymentStatus === "Failed" ||
      paymentStatus === "CANCELLED" ||
      paymentStatus === "EXPIRED" ||
      paymentStatus === "REFUNDED"
    ) {
      return res.status(400).json({
        status: "Failed",
        message: "Your payment failed",
        details: response.data, // Include optional additional details
      });
    } else {
      return res.status(400).json({
        status: "Pending",
        message: "Your payment is Failed. ",
        details: response.data, // Include optional additional details
      });
    }
  } catch (error) {
    console.error(
      " unable to get  payment status from Cashfree:",
      error.message
    );

    // Handle specific API errors
    if (error.response) {
      return res.status(error.response.status).json({
        status: "Error",
        message: "unable to get payment status from Cashfree",
        details: error.response.data,
      });
    }

    // Generic error response
    return res.status(500).json({
      status: "Error",
      message: "unable to  check your  payment status",
    });
  }
};

// exports.checkStatus = async (req, res) => {
//   const { orderId } = req.params;

//

//   if (!orderId) {
//     return res.status(400).json({
//       status: "Error",
//       message: "Missing or invalid order ID",
//     });
//   }

//   try {
//     // Step 1: Check the payment status directly from Cashfree API
//     const response = await axios.get(
//       `https://api.cashfree.com/pg/orders/${orderId}`,
//       {
//         headers: {
//           accept: "application/json",
//           "x-api-version": "2022-09-01",
//           "x-client-id": APP_ID,
//           "x-client-secret": SECRET_KEY,
//         },
//       }
//     );

//

//     // Extract the payment status
//     const {
//       order_status: paymentStatus,
//       order_id,
//       order_amount,
//       ...details // Extract remaining details
//     } = response.data;

//     // Step 2: Respond based on Cashfree's payment status
//     if (
//       paymentStatus === "Paid" ||
//       paymentStatus === "Success" ||
//       paymentStatus === "PAID" ||
//       paymentStatus === "SUCCESS"
//     ) {
//       return res.status(200).json({
//         status: "Success",
//         message: "Your payment was successful!",
//         order_id,
//         amount: order_amount,
//         details: response.data, // Include optional additional details
//       });
//     } else {
//       return res.status(400).json({
//         status: "Failed",
//         message: "Your payment failed",
//         order_id,
//         amount: order_amount,
//         details: response.data, // Send full details
//       });
//     }
//   } catch (error) {
//     console.error("Unable to get payment status from Cashfree:", error.message);

//     // Handle specific API errors
//     if (error.response) {
//       return res.status(error.response.status).json({
//         status: "Error",
//         message: "Unable to get payment status from Cashfree",
//         details: error.response.data,
//       });
//     }

//     // Generic error response
//     return res.status(500).json({
//       status: "Error",
//       message: "Unable to check your payment status",
//     });
//   }
// };

// const lastProductBuyObject = await ProductBuy.findOne().sort({ id: -1 });
// const newProductBuyId = lastProductBuyObject.id + 1;

//

// const response = await axios.request(options);
//
// if (
//   response.data.order_status === "SUCCESS" ||
//   response.data.order_status === "PAID"
// ) {
//   const newProductBuy = new ProductBuy({
//     // const newTransaction = new TransactionDetail({
//     // customer_id: response.data.customer_details.customer_id,
//     // customer_email: response.data.customer_details.customer_email,
//     // product_id: product_id,
//     // order_id: response.data.order_id,
//     // order_amount: response.data.order_amount,
//     // payment_methods: response.data.order_meta.payment_methods,
//     // cf_order_id: response.data.cf_order_id,
//     // order_note: response.data.order_note,
//     // order_status: response.data.order_status,
//     // created_at: response.data.created_at,
//     id: newProductBuyId,
//     student_id: response.data.customer_details.customer_id,
//     email_id: response.data.customer_details.customer_email,
//     product_id: product_id,
//     order_id: response.data.order_id,
//     pay_amount: response.data.order_amount,
//     payment_mode: response.data.order_meta.payment_methods,
//     reference_id: response.data.cf_order_id,
//     message: response.data.order_note,
//     status: response.data.order_status,
//     ts: response.data.created_at,

//     // order_currency: response.data.order_currency,
//     // payment_session_id: response.data.payment_session_id,
//     // order_expiry_time: response.data.order_expiry_time,
//   });

//   await newProductBuy.save();

//

// const existingPurchase = await Purchase.findOne({
//   user: response.data.customer_details.customer_id,
// });

// if (existingPurchase) {
//   existingPurchase.ebooksPurchased.push({
//     ebook: product_id,
//     quantity: 1,
//   });

//   await existingPurchase.save();
// } else {
//   const newPurchase = new Purchase({
//     user: response.data.customer_details.customer_id,
//     ebooksPurchased: [{ ebook: product_id, quantity: 1 }],
//   });

//   await newPurchase.save();
// }

//   return res.redirect("https://testportal.ssccglpinnacle.com/myorders");
// } else if (response.data.order_status === "ACTIVE") {
//   return res.redirect(
//     ` ${process.env.PINNACLE_APP_BASE_URL}/${response.data.payment_session_id}`
//   );
// } else {
//   return res.redirect("https://testportal.ssccglpinnacle.com/myorders");
// }
//     return res.redirect("https://testportal.ssccglpinnacle.com/paymentsuccess");
//   } catch (err) {
//     console.error("Error checking order status:", err.message);
//     res.json({ status: "failed", message: err.message });
//   }
// };

// const axios = require("axios");
// // const User = require("../UserModel");
// const User = require("../models/student-register")
// // const { Ebook } = require("../ebook");
// const DummyProduct = require("../models/DummyProduct")
// const TransactionDetail = require("../models/TransactionalModel")
// const Purchase = require("../models/PurchaseModel")

// exports.payment = async (req, res) => {
//   const { userId, productId } = req.body;

//   // Early return if userId or productId is not provided
//   if (!userId || !productId) {
//     return res
//       .status(400)
//       .json({ error: "User ID and Product ID are required" });
//   }
//

//   // Check if the user exists
//   const user = await User.findById(userId);
//   if (!user) {
//     return res.status(404).json({ error: "User not found" });
//   }

//   const product = await DummyProduct.findById(productId);
//   // Check if the product exists
//   if (!product) {
//     return res.status(404).json({ error: "Product not found" });
//   }

//   // Fallback for missing user details
//   // if (!user.email_id) {
//   //   user.email_id = "anishkumar@ssccglpinnacle.com";
//   //   user.phone_no = "7980161323";
//   // }

//   //
//   //

//   let orderId;
//   try {
//     orderId = [product._id.toString(), Date.now()].join("-");
//     // Use orderId in your options for the Cashfree API request...
//   } catch (error) {
//     console.error("Error generating order ID:", error);
//     return res.status(500).json({ error: "Internal server error" });
//   }

//   //

//   try {
//     const options = {
//       method: "POST",
//       url: "https://sandbox.cashfree.com/pg/orders",
//       headers: {
//         accept: "application/json",
//         "x-api-version": "2022-09-01",
//         "content-type": "application/json",
//         "x-client-id": "525548c5802522ef616779d7e45525",
//         "x-client-secret": "3bed5dce0a3876c177ff5b1120dbff0a5f535b9a",
//       },
//       data: {
//         customer_details: {
//           customer_id: user._id.toString(),
//           customer_email: user.email_id,
//           customer_phone: user.mobile_number,
//           customer_name: user.full_name,
//         },
//         order_id: orderId,
//         // order_id: "111",
//         order_amount: `${product.product_price}`,
//         order_currency: "INR",
//         order_note: `${product.Product_title}, Exam: ${product.exam_id}, Post: ${product.exam_post_id}, Tier: ${product.exam_post_tier_id}, Type: ${product.exam_mode_id}`,
//         order_meta: {
//           return_url: "http://localhost:3000/",
//           notify_url:
//             "https://webhook.site/97ba88d6-8d2c-4f4d-bb32-410cf90f94e0",
//         },
//       },
//     };

//     const response = await axios.request(options);
//     res.json({
//       status: "success",
//       message: response.data.payment_session_id,
//       order_id: response.data.order_id,
//     });
//   } catch (error) {
//     console.error("Error creating order:", error.message);
//     res.status(500).json({ status: "failed", message: error.message });
//   }
// };

// exports.checkStatus = async (req, res) => {
//   const orderid = req.params.orderid;
//   const product_id = orderid.split("-")[0];
//
//   try {
//     const options = {
//       method: "GET",
//       url: `https://sandbox.cashfree.com/pg/orders/${orderid}`,
//       headers: {
//         accept: "application/json",
//         "x-api-version": "2022-09-01",
//         "content-type": "application/json",
//         "x-client-id": "525548c5802522ef616779d7e45525",
//         "x-client-secret": "3bed5dce0a3876c177ff5b1120dbff0a5f535b9a",
//       },
//     };
//     const response = await axios.request(options);
//     //
//     // if (response.statusText === "OK") {
//     // }
//     if (response.data.order_status === "PAID") {
//       //
//       const newTransaction = new TransactionDetail({
//         order_id: response.data.order_id,
//         product_id: product_id,
//         customer_id: response.data.customer_details.customer_id,
//         customer_email: response.data.customer_details.customer_email,
//         cf_order_id: response.data.cf_order_id,
//         order_amount: response.data.order_amount,
//         order_currency: response.data.order_currency,
//         order_status: response.data.order_status,
//         order_note: response.data.order_note,
//         payment_session_id: response.data.payment_session_id,
//         order_expiry_time: response.data.order_expiry_time,
//         payment_methods: response.data.order_meta.payment_methods,
//         created_at: response.data.created_at,
//       });

//       await newTransaction.save();

//       // Find an existing purchase for the user
//       const existingPurchase = await Purchase.findOne({
//         user: response.data.customer_details.customer_id,
//       });

//

//       if (existingPurchase) {
//         existingPurchase.ebooksPurchased.push({
//           ebook: product_id,
//           quantity: 1,
//         });

//         // Save the updated purchase
//         await existingPurchase.save();

//         // // Clear the user's cart after successful purchase
//         // user.cart = [];
//         // await user.save();
//       } else {

//         // If the user has not made a purchase before, create a new purchase
//         const newPurchase = new Purchase({
//           user: response.data.customer_details.customer_id,
//           ebooksPurchased: [{ ebook: product_id, quantity: 1 }],
//         });

//         // Save the new purchase
//         await newPurchase.save();

//       }

//       return res.redirect(
//         ` ${process.env.PINNACLE_APP_BASE_URL}/ebook/${product_id}/digitalMainPage`
//       );
//     } else if (response.data.order_status === "ACTIVE") {
//       return res.redirect(
//         ` ${process.env.PINNACLE_APP_BASE_URL}/${response.data.payment_session_id}`
//       );
//     } else {
//       return res.redirect("http://localhost:3000");
//     }
//   } catch (err) {
//
//     res.json({ status: "failed", message: err.message });
//   }
// };
