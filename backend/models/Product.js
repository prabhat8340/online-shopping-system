const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  productNumber: {
    type: String,
    required: true,
    unique: true
  },
  name: {
    type: String,
    required: true
  },
  category: {
    type: String,
    required: true
  },
  images: [{
    type: String // URL or path
  }],
  description: {
    type: String,
    required: true
  },
  features: [{
    type: String
  }],
  constraints: [{
    type: String
  }],
  stockQuantity: {
    type: Number,
    required: true,
    default: 0
  },
  stockStatus: {
    type: String,
    enum: ['In Stock', 'Out of Stock'],
    default: 'Out of Stock'
  }
}, {
  timestamps: true
});

// Pre-save to auto-update stockStatus
productSchema.pre('save', function() {
  if (this.stockQuantity > 0) {
    this.stockStatus = 'In Stock';
  } else {
    this.stockStatus = 'Out of Stock';
  }
});

const Product = mongoose.model('Product', productSchema);

module.exports = Product;
