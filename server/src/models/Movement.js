const mongoose = require('mongoose');

const integerValidator = {
  validator: Number.isInteger,
  message: '{PATH} must be an integer',
};

const optionalIntegerValidator = {
  validator: (v) => v === undefined || Number.isInteger(v),
  message: '{PATH} must be an integer',
};

const movementSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
      index: true,
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    type: {
      type: String,
      required: true,
      enum: {
        values: ['in', 'sale', 'adjustment'],
        message: 'Movement type must be in, sale, or adjustment',
      },
    },
    quantity: {
      type: Number,
      required: true,
      validate: {
        validator: (v) => Number.isInteger(v) && v !== 0,
        message: 'Movement quantity must be a non-zero integer',
      },
    },
    unitCost: {
      type: Number,
      min: [0, 'Unit cost cannot be negative'],
      validate: optionalIntegerValidator,
    },
    unitPrice: {
      type: Number,
      min: [0, 'Unit price cannot be negative'],
      validate: optionalIntegerValidator,
    },
    taxable: {
      type: Number,
      min: [0, 'Taxable amount cannot be negative'],
      validate: optionalIntegerValidator,
    },
    gst: {
      type: Number,
      min: [0, 'GST amount cannot be negative'],
      validate: optionalIntegerValidator,
    },
    costRemoved: {
      type: Number,
      min: [0, 'Cost removed cannot be negative'],
      validate: optionalIntegerValidator,
    },
    profit: {
      type: Number,
      validate: optionalIntegerValidator,
    },
    valueChange: {
      type: Number,
      required: true,
      validate: integerValidator,
    },
    note: {
      type: String,
      trim: true,
      maxlength: [200, 'Note cannot exceed 200 characters'],
    },
  },
  { timestamps: true }
);

movementSchema.index({ owner: 1, type: 1, createdAt: -1 });
movementSchema.index({ product: 1, createdAt: -1 });

module.exports = mongoose.model('Movement', movementSchema);
