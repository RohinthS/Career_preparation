import dns from 'dns';
import mongoose from 'mongoose';

// Fix Windows/ISP DNS SRV lookup failures for mongodb+srv://
dns.setServers(['8.8.8.8', '1.1.1.1']);

export async function connectDB() {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/careerprep';
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 });
    console.log(`MongoDB connected: ${mongoose.connection.host}/${mongoose.connection.name}`);
    return true;
  } catch (err) {
    console.warn(`MongoDB not connected (${err.message}). Running with in-memory fallback.`);
    return false;
  }
}
