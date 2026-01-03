// routes/productRoutes.js
const express = require('express');
const router = express.Router();
// const productController = require('../controllers/productController');
const { getOffers, addOffer } = require('../controllers/OfferCarouselController');

// router.post("/add", productController.addProduct);

router.get("/offers", getOffers);
router.post("./offers", addOffer);

module.exports = router;
