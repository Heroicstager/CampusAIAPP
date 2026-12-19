const mongoose = require('mongoose');

const LOCAL_MONGO_URI = 'mongodb://127.0.0.1:27017/campusaiapp';

const connectDB = async () => {
  const uri = process.env.MONGODB_URI || LOCAL_MONGO_URI;

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 10000,
    });
    console.log(`MongoDB Connected: ${conn.connection.host}/${conn.connection.name}`);
    return conn;
  } catch (error) {
    console.error('\nMongoDB connection failed.');
    console.error(`Reason: ${error.message}`);
    console.error('\nFor the Windows Community Server setup, make sure the MongoDB service is running and MONGODB_URI is:');
    console.error(LOCAL_MONGO_URI);
    throw error;
  }
};

module.exports = connectDB;
