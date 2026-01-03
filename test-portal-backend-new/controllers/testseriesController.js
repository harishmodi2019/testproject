// controllers/productController.js
const TestSeries = require('../models/TestSeries');

exports.addTestSeries = async (req, res) => {
  try {
    const {
      seriesTitle,
      totalPapers,
      totalMarks,
      totalDuration,
    } = req.body;

    console.log(req)

    const newTestSeries = new TestSeries({
      seriesTitle,
      totalPapers,
      totalMarks,
      totalDuration,
    });

    const savedTestSeries = await newTestSeries.save();

    res.status(201).json(savedTestSeries);
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'An error occurred while adding the product.', error });
  }
};


exports.getTestSeries = async (req, res) => {
  try {
    const testseries = await TestSeries.find().sort({id: -1});
    res.status(200).json(testseries);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'An error occurred while fetching products.', error });
  }
};
