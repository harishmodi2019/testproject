const mongoose = require("mongoose");

const OfferCarouselSchema = new mongoose.Schema({
  title: { type: String, required: true },
  subtitle: { type: String, required: true },
  tests: { type: String, required: true },
  price: { type: String, required: true },
  originalPrice: { type: String, required: true },
  offerTitle: { type: String, required: true },
  offerTime: { type: String, required: true },
  productsId: { type: mongoose.Schema.Types.ObjectId, ref: "dummyproduct" } // Reference to DummyProduct
});

const OfferCarousel = mongoose.model("OfferCarousel", OfferCarouselSchema);

module.exports = OfferCarousel;
