const mongoose = require('mongoose');

const priceMasterSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  vendor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  baseCost: {
    type: Number,
    required: true
  },
  discountPercentage: {
    type: Number,
    default: 0
  },
  finalPrice: {
    type: Number
  },
  priceHistory: [{
    baseCost: Number,
    discountPercentage: Number,
    finalPrice: Number,
    changedAt: {
      type: Date,
      default: Date.now
    }
  }]
}, {
  timestamps: true
});

// Calculate final price before saving
priceMasterSchema.pre('save', function() {
  this.finalPrice = this.baseCost - (this.baseCost * (this.discountPercentage / 100));
  
  // Update price history if new or modified
  if (this.isModified('baseCost') || this.isModified('discountPercentage')) {
    this.priceHistory.push({
      baseCost: this.baseCost,
      discountPercentage: this.discountPercentage,
      finalPrice: this.finalPrice,
      changedAt: Date.now()
    });
  }
});

const PriceMaster = mongoose.model('PriceMaster', priceMasterSchema);

module.exports = PriceMaster;
