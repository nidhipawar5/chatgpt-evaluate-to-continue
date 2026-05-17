const mongoose = require('mongoose');

let isConnected = false;

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI);
    isConnected = true;
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (err) {
    isConnected = false;
    console.error(
      `MongoDB unavailable — running in-memory mode (data won't persist): ${err.message}`
    );
  }
};

const dbConnected = () => isConnected;

module.exports = { connectDB, dbConnected };
