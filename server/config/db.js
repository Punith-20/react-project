import mongoose from 'mongoose';

let mongoConnected = false;

export const isMongoConnected = () => mongoConnected;

export const connectDB = async () => {
  const uri = process.env.MONGO_URI?.trim();
  if (!uri) {
    console.log('[DB] MONGO_URI not set — running with local JSON persistence (server/data/db.json).');
    mongoConnected = false;
    return false;
  }

  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
    mongoConnected = true;
    console.log(`[DB] MongoDB connected: ${mongoose.connection.host}`);
    return true;
  } catch (err) {
    console.warn(`[DB] MongoDB connection failed (${err.message}). Falling back to local JSON store.`);
    mongoConnected = false;
    return false;
  }
};
