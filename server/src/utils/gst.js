const GST_RATES = {
  Electronics: 18,
  Stationery: 12,
  Accessories: 18,
  Other: 5,
};

const CATEGORIES = Object.keys(GST_RATES);

const getGstRate = (category) => {
  if (!(category in GST_RATES)) {
    throw new Error(`Invalid category: ${category}`);
  }
  return GST_RATES[category];
};

module.exports = {
  GST_RATES,
  CATEGORIES,
  getGstRate,
};
