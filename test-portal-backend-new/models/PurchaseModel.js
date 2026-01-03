const mongoose = require('mongoose');

const purchaseSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'student-register', // Reference to the student-register model
    required: true,
  },
  ebooksPurchased: [{
    ebook: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'DummyProduct', // Reference to the DummyProduct model
      required: true,
    },
    quantity: {
      type: Number,
      default: 1, // You can set a default quantity or remove this line if not needed
    },
  }],
  purchaseDate: {
    type: Date,
    default: Date.now,
  },
});

const Purchase = mongoose.model('Purchase', purchaseSchema);


module.exports = Purchase;
