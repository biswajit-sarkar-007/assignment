const mongoose = require('mongoose');

const connectDB = async (uri) => {
  if (!uri) {
    throw new Error('MONGODB_URI is not defined');
  }
  await mongoose.connect(uri, {
    dbName: 'stocksmart',
  });
};

module.exports = connectDB;
