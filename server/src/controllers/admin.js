const User = require('../models/User');
const Product = require('../models/Product');
const asyncHandler = require('../utils/asyncHandler');

const listOwners = asyncHandler(async (_req, res) => {
  const [users, stockByOwner] = await Promise.all([
    User.find({ role: 'owner' }).select('name shopName email createdAt').lean(),
    Product.aggregate([
      {
        $group: {
          _id: '$owner',
          totalProducts: { $sum: 1 },
          totalUnits: { $sum: '$quantity' },
          totalStockValue: { $sum: '$stockValue' },
        },
      },
    ]),
  ]);

  const statsMap = new Map(stockByOwner.map((s) => [String(s._id), s]));
  const owners = users.map((u) => {
    const stats = statsMap.get(String(u._id)) || {
      totalProducts: 0,
      totalUnits: 0,
      totalStockValue: 0,
    };
    return {
      id: u._id,
      name: u.name,
      shopName: u.shopName,
      email: u.email,
      createdAt: u.createdAt,
      totalProducts: stats.totalProducts,
      totalUnits: stats.totalUnits,
      totalStockValue: stats.totalStockValue,
    };
  });

  res.status(200).json({ owners });
});

module.exports = { listOwners };
