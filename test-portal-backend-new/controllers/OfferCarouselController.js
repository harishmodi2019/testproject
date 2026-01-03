const OfferCarousel = require("../models/OfferCarousel");
const DummyProduct = require("../models/DummyProduct");
const { ExamMasterTable } = require("../models/ExamMasterTable");

// Fetch all offers
// const getOffers = async (req, res) => {
//   try {
//     const offers = await OfferCarousel.find().populate("productsId");
//     // 
//     // Fetch subtitle details from DummyProduct where subtitle matches
//     // const subtitles = await DummyProduct.find({
//     //   Product_title: { $in: offers.map((offer) => offer.subtitle) }
//     // });
//     // 
//     const examNames= await ExamMasterTable.find();
//     const examName = offers.map((offer) => {
//       const exam_id = offer.productsId.exam_id[0]
//       const exam = examNames.find(examName => examName.id === exam_id)
//       const 
//     })
//     
//     res.status(200).json(offers);
    

//   } catch (error) {
//     res.status(500).json({ message: "Error fetching offers", error });
//   }
// };

const getOffers = async (req, res) => {
  try {
    // Fetch offers data and populate productsId
    const offers = await OfferCarousel.find().populate("productsId");

    // Fetch exam names from ExamMasterTable
    const examNames = await ExamMasterTable.find();

    // Map over offers to match exam_id with examMasterTable
    const updatedOffers = offers.map((offer) => {
      // Get the first exam_id from the offer's productsId
      const exam_id = offer.productsId.exam_id[0]; // Assuming there's at least one exam_id

      // Find the corresponding exam in examNames
      const exam = examNames.find((examName) => examName.id === exam_id);

      // Return the offer with the matched exam name
      return {
        ...offer._doc, // Spread the existing offer data
        exam_name: exam ? exam.exam_name : "Exam not found", // Add exam_name if matched
      };
    });

    

    // Send the updated offers data with matched exam names
    res.status(200).json(updatedOffers);
  } catch (error) {
    console.error("Error fetching offers:", error);
    res.status(500).json({ message: "Error fetching offers", error });
  }
};



// Add a new offer
const addOffer = async (req, res) => {
  const { title, subtitle, tests, price, originalPrice, offerTitle, offerTime } = req.body;

  try {
    const newOffer = new OfferCarousel({
      title,
      subtitle,
      tests,
      price,
      originalPrice,
      offerTitle,
      offerTime,
    });

    await newOffer.save();
    res.status(201).json({ message: "Offer added successfully", newOffer });
  } catch (error) {
    res.status(500).json({ message: "Error adding offer", error });
  }
};

// Delete an offer
const deleteOffer = async (req, res) => {
  try {
    const { id } = req.params;
    await OfferCarousel.findByIdAndDelete(id);
    res.status(200).json({ message: "Offer deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting offer", error });
  }
};

module.exports = { getOffers, addOffer, deleteOffer };
