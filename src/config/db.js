// File: src/config/db.js (or wherever your DB config resides)

import mongoose from 'mongoose';

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log(` MongoDB Connected: ${conn.connection.host}`);

    // Optional: Ping the admin database to ensure full connectivity
    await mongoose.connection.db.admin().command({ ping: 1 });
    console.log('MongoDB ping successful');
    
  } catch (error) {
    console.error(' MongoDB connection error:', error.message);
    process.exit(1);
  }
};

export default connectDB;
