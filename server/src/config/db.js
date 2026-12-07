import dns from 'dns';
dns.setServers(['8.8.8.8']);
import mongoose from 'mongoose';
import { env } from './env.js';
import logger from '../utils/logger.js';
export const connectDB = async () => {
  try {
    const conn = await mongoose.connect(env.MONGODB_URI);
    logger.info(`MongoDB Connected: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    logger.error(`Error connecting to MongoDB: ${error.message}`);
    // If not in test environment, exit on db connection failure
    if (env.NODE_ENV !== 'test') {
      process.exit(1);
    }
  }
};
