const Product = require('../models/Product');
const Movement = require('../models/Movement');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { validateSku } = require('../utils/sku');
const { CATEGORIES } = require('../utils/gst');

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const listProducts = asyncHandler(async (req, res) => {
  const { category, lowStock, search, page, limit } = req.query;
  const filter = { owner: req.user._id };

  if (category && CATEGORIES.includes(category)) {
    filter.category = category;
  }

  if (lowStock === 'true') {
    filter.$expr = { $lt: ['$quantity', '$lowStockThreshold'] };
  }

  if (search && String(search).trim()) {
    const regex = new RegExp(escapeRegex(String(search).trim()), 'i');
    filter.$or = [{ name: regex }, { sku: regex }];
  }

  const usePagination = page !== undefined || limit !== undefined;
  if (usePagination) {
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
    const skip = (pageNum - 1) * limitNum;

    const [products, total] = await Promise.all([
      Product.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limitNum),
      Product.countDocuments(filter),
    ]);

    return res.status(200).json({
      products,
      total,
      page: pageNum,
      pages: Math.ceil(total / limitNum) || 1,
    });
  }

  const products = await Product.find(filter).sort({ createdAt: -1 });
  res.status(200).json({ products, total: products.length });
});

const createProduct = asyncHandler(async (req, res) => {
  const { name, sku, category, sellingPrice, lowStockThreshold } = req.body;

  const skuCheck = validateSku(sku, category);
  if (!skuCheck.valid) {
    throw new AppError(skuCheck.error, 400, { sku: skuCheck.error });
  }

  const product = await Product.create({
    name,
    sku: skuCheck.normalized,
    category,
    sellingPrice,
    lowStockThreshold: lowStockThreshold ?? 5,
    quantity: 0,
    stockValue: 0,
    owner: req.user._id,
  });

  res.status(201).json({ product });
});

const getProduct = asyncHandler(async (req, res) => {
  const product = await Product.findOne({ _id: req.params.id, owner: req.user._id });
  if (!product) {
    throw new AppError('Product not found', 404);
  }
  res.status(200).json({ product });
});

const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findOne({ _id: req.params.id, owner: req.user._id });
  if (!product) {
    throw new AppError('Product not found', 404);
  }

  const nextCategory = req.body.category ?? product.category;
  const nextSku = req.body.sku ?? product.sku;

  const skuCheck = validateSku(nextSku, nextCategory);
  if (!skuCheck.valid) {
    throw new AppError(skuCheck.error, 400, { sku: skuCheck.error });
  }

  if (req.body.name !== undefined) product.name = req.body.name;
  product.sku = skuCheck.normalized;
  product.category = nextCategory;
  if (req.body.sellingPrice !== undefined) product.sellingPrice = req.body.sellingPrice;
  if (req.body.lowStockThreshold !== undefined) {
    product.lowStockThreshold = req.body.lowStockThreshold;
  }

  await product.save();
  res.status(200).json({ product });
});

const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findOneAndDelete({ _id: req.params.id, owner: req.user._id });
  if (!product) {
    throw new AppError('Product not found', 404);
  }
  await Movement.deleteMany({ product: product._id });
  res.status(200).json({ message: 'Product deleted' });
});

module.exports = {
  listProducts,
  createProduct,
  getProduct,
  updateProduct,
  deleteProduct,
};
