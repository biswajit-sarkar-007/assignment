const mongoose = require('mongoose');
const { CATEGORIES } = require('../utils/gst');
const { MAX_MONEY_PAISE } = require('../utils/money');

const integerValidator = {
  validator: Number.isInteger,
  message: '{PATH} must be an integer',
};

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      maxlength: [150, 'Product name cannot exceed 150 characters'],
    },
    sku: {
      type: String,
      required: [true, 'SKU is required'],
      uppercase: true,
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: {
        values: CATEGORIES,
        message: 'Category must be one of Electronics, Stationery, Accessories, Other',
      },
    },
    sellingPrice: {
      type: Number,
      required: [true, 'Selling price is required'],
      min: [0, 'Selling price cannot be negative'],
      max: [MAX_MONEY_PAISE, 'Selling price exceeds maximum allowed'],
      validate: integerValidator,
    },
    quantity: {
      type: Number,
      required: true,
      default: 0,
      min: [0, 'Quantity cannot be negative'],
      validate: integerValidator,
    },
    stockValue: {
      type: Number,
      required: true,
      default: 0,
      min: [0, 'Stock value cannot be negative'],
      validate: integerValidator,
    },
    lowStockThreshold: {
      type: Number,
      required: true,
      default: 5,
      min: [0, 'Low stock threshold cannot be negative'],
      validate: integerValidator,
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
  },
  { timestamps: true }
);

productSchema.index({ owner: 1, sku: 1 }, { unique: true });
productSchema.index({ owner: 1, category: 1 });

module.exports = mongoose.model('Product', productSchema);
