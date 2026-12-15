const Movement = require('../models/Movement');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { parseIstDate, toIstDateString } = require('../utils/ist');

const getSalesReport = asyncHandler(async (req, res) => {
  const { from, to } = req.query;
  const filter = { owner: req.user._id, type: 'sale' };

  if (from || to) {
    filter.createdAt = {};
    try {
      if (from) filter.createdAt.$gte = parseIstDate(String(from), false);
      if (to) filter.createdAt.$lt = parseIstDate(String(to), true);
    } catch (err) {
      throw new AppError(err.message, 400);
    }
  }

  const movements = await Movement.find(filter)
    .populate('product', 'name sku category')
    .sort({ createdAt: -1 });

  const totals = {
    count: movements.length,
    quantity: 0,
    lineTotal: 0,
    taxable: 0,
    gst: 0,
    costRemoved: 0,
    profit: 0,
  };

  const sales = movements.map((m) => {
    const qty = Math.abs(m.quantity);
    const taxable = m.taxable || 0;
    const gst = m.gst || 0;
    const lineTotal = taxable + gst;
    const costRemoved = m.costRemoved || 0;
    const profit = m.profit || 0;

    totals.quantity += qty;
    totals.lineTotal += lineTotal;
    totals.taxable += taxable;
    totals.gst += gst;
    totals.costRemoved += costRemoved;
    totals.profit += profit;

    return {
      _id: m._id,
      createdAt: m.createdAt,
      istDate: toIstDateString(m.createdAt),
      productId: m.product?._id || null,
      productName: m.product?.name || 'Deleted product',
      sku: m.product?.sku || '',
      category: m.product?.category || '',
      quantity: qty,
      unitPrice: m.unitPrice || 0,
      lineTotal,
      taxable,
      gst,
      costRemoved,
      profit,
      note: m.note || '',
    };
  });

  res.status(200).json({ sales, totals });
});

module.exports = { getSalesReport };
