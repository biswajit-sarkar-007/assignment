const Product = require('../models/Product');
const Movement = require('../models/Movement');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { mulDivRound } = require('../utils/money');
const { getGstRate } = require('../utils/gst');

const MAX_RETRIES = 5;

const listMovements = asyncHandler(async (req, res) => {
  const product = await Product.findOne({ _id: req.params.id, owner: req.user._id });
  if (!product) {
    throw new AppError('Product not found', 404);
  }

  const filter = { product: product._id, owner: req.user._id };
  if (req.query.type && ['in', 'sale', 'adjustment'].includes(req.query.type)) {
    filter.type = req.query.type;
  }

  const movements = await Movement.find(filter).sort({ createdAt: -1 });
  res.status(200).json({ movements });
});

const createMovement = asyncHandler(async (req, res) => {
  const { type, quantity, unitCost, note } = req.body;
  const productId = req.params.id;
  const ownerId = req.user._id;

  if (type === 'in') {
    const existing = await Product.findOne({ _id: productId, owner: ownerId });
    if (!existing) {
      throw new AppError('Product not found', 404);
    }

    const valueChange = quantity * unitCost;
    if (!Number.isSafeInteger(valueChange)) {
      throw new AppError('Stock value exceeds safe integer limit', 400);
    }

    const updated = await Product.findOneAndUpdate(
      { _id: productId, owner: ownerId },
      { $inc: { quantity, stockValue: valueChange } },
      { returnDocument: 'after' }
    );

    if (!updated) {
      throw new AppError('Product not found', 404);
    }

    try {
      const movement = await Movement.create({
        product: productId,
        owner: ownerId,
        type: 'in',
        quantity,
        unitCost,
        valueChange,
        note,
      });
      return res.status(201).json({ movement, product: updated });
    } catch (err) {
      await Product.updateOne(
        { _id: productId, owner: ownerId },
        { $inc: { quantity: -quantity, stockValue: -valueChange } }
      );
      throw err;
    }
  }

  if (type === 'sale') {
    for (let attempt = 0; attempt < MAX_RETRIES; attempt += 1) {
      const product = await Product.findOne({ _id: productId, owner: ownerId });
      if (!product) {
        throw new AppError('Product not found', 404);
      }

      const Q = product.quantity;
      const V = product.stockValue;
      if (Q < quantity) {
        throw new AppError(`Insufficient stock: only ${Q} units available`, 400);
      }

      const costRemoved = mulDivRound(V, quantity, Q);
      const lineTotal = quantity * product.sellingPrice;
      const rate = getGstRate(product.category);
      const taxable = mulDivRound(lineTotal, 100, 100 + rate);
      const gst = lineTotal - taxable;
      const profit = taxable - costRemoved;

      const updated = await Product.findOneAndUpdate(
        { _id: productId, owner: ownerId, quantity: Q, stockValue: V },
        { $inc: { quantity: -quantity, stockValue: -costRemoved } },
        { returnDocument: 'after' }
      );

      if (!updated) {
        continue;
      }

      try {
        const movement = await Movement.create({
          product: productId,
          owner: ownerId,
          type: 'sale',
          quantity: -quantity,
          unitPrice: product.sellingPrice,
          taxable,
          gst,
          costRemoved,
          profit,
          valueChange: -costRemoved,
          note,
        });
        return res.status(201).json({ movement, product: updated });
      } catch (err) {
        await Product.updateOne(
          { _id: productId, owner: ownerId },
          { $inc: { quantity, stockValue: costRemoved } }
        );
        throw err;
      }
    }

    throw new AppError('Concurrent stock update conflict, please retry', 400);
  }

  // type === 'adjustment'
  for (let attempt = 0; attempt < MAX_RETRIES; attempt += 1) {
    const product = await Product.findOne({ _id: productId, owner: ownerId });
    if (!product) {
      throw new AppError('Product not found', 404);
    }

    const Q = product.quantity;
    const V = product.stockValue;

    if (quantity < 0) {
      const absQ = Math.abs(quantity);
      if (Q < absQ) {
        throw new AppError(`Insufficient stock: only ${Q} units available`, 400);
      }
      const costRemoved = mulDivRound(V, absQ, Q);

      const updated = await Product.findOneAndUpdate(
        { _id: productId, owner: ownerId, quantity: Q, stockValue: V },
        { $inc: { quantity, stockValue: -costRemoved } },
        { returnDocument: 'after' }
      );

      if (!updated) {
        continue;
      }

      try {
        const movement = await Movement.create({
          product: productId,
          owner: ownerId,
          type: 'adjustment',
          quantity,
          costRemoved,
          valueChange: -costRemoved,
          note,
        });
        return res.status(201).json({ movement, product: updated });
      } catch (err) {
        await Product.updateOne(
          { _id: productId, owner: ownerId },
          { $inc: { quantity: -quantity, stockValue: costRemoved } }
        );
        throw err;
      }
    } else {
      const valueAdded = Q === 0 ? 0 : mulDivRound(V, quantity, Q);

      const updated = await Product.findOneAndUpdate(
        { _id: productId, owner: ownerId, quantity: Q, stockValue: V },
        { $inc: { quantity, stockValue: valueAdded } },
        { returnDocument: 'after' }
      );

      if (!updated) {
        continue;
      }

      try {
        const movement = await Movement.create({
          product: productId,
          owner: ownerId,
          type: 'adjustment',
          quantity,
          valueChange: valueAdded,
          note,
        });
        return res.status(201).json({ movement, product: updated });
      } catch (err) {
        await Product.updateOne(
          { _id: productId, owner: ownerId },
          { $inc: { quantity: -quantity, stockValue: -valueAdded } }
        );
        throw err;
      }
    }
  }

  throw new AppError('Concurrent stock update conflict, please retry', 400);
});

module.exports = { listMovements, createMovement };
