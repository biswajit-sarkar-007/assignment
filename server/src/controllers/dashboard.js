const Product = require('../models/Product');
const Movement = require('../models/Movement');
const asyncHandler = require('../utils/asyncHandler');
const { getLast7DaysStart } = require('../utils/ist');

const getDashboardStats = asyncHandler(async (req, res) => {
  const ownerId = req.user._id;
  const last7Start = getLast7DaysStart();

  const [productAgg, movementAgg, lowStockProducts] = await Promise.all([
    Product.aggregate([
      { $match: { owner: ownerId } },
      {
        $group: {
          _id: null,
          totalProducts: { $sum: 1 },
          totalUnits: { $sum: '$quantity' },
          totalStockValue: { $sum: '$stockValue' },
          lowStockCount: {
            $sum: {
              $cond: [{ $lt: ['$quantity', '$lowStockThreshold'] }, 1, 0],
            },
          },
        },
      },
    ]),
    Movement.aggregate([
      { $match: { owner: ownerId, type: 'sale' } },
      {
        $group: {
          _id: null,
          totalProfit: { $sum: '$profit' },
          unitsSoldLast7Days: {
            $sum: {
              $cond: [
                { $gte: ['$createdAt', last7Start] },
                { $abs: '$quantity' },
                0,
              ],
            },
          },
        },
      },
    ]),
    Product.find({
      owner: ownerId,
      $expr: { $lt: ['$quantity', '$lowStockThreshold'] },
    })
      .sort({ quantity: 1 })
      .limit(10)
      .select('name sku category quantity lowStockThreshold sellingPrice stockValue'),
  ]);

  const pStats = productAgg[0] || {
    totalProducts: 0,
    totalUnits: 0,
    totalStockValue: 0,
    lowStockCount: 0,
  };

  const mStats = movementAgg[0] || {
    totalProfit: 0,
    unitsSoldLast7Days: 0,
  };

  res.status(200).json({
    stats: {
      totalProducts: pStats.totalProducts,
      totalUnits: pStats.totalUnits,
      totalStockValue: pStats.totalStockValue,
      totalProfit: mStats.totalProfit,
      lowStockCount: pStats.lowStockCount,
      unitsSoldLast7Days: mStats.unitsSoldLast7Days,
    },
    lowStockProducts,
  });
});

module.exports = { getDashboardStats };
