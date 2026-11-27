const mongoose = require('mongoose');
const { env } = require('./env');

async function connectDB(uri = env.mongodbUri) {
  mongoose.set('strictQuery', true);
  const conn = await mongoose.connect(uri);
  return conn;
}

async function disconnectDB() {
  await mongoose.disconnect();
}

module.exports = { connectDB, disconnectDB };
