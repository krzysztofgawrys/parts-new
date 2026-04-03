const mongoose = require('mongoose');

module.exports = async function connect() {
  const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/parts';
  await mongoose.connect(uri);
  console.log('MongoDB connected');
};
