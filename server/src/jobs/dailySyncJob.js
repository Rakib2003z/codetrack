import cron from 'node-cron';
import User from '../models/User.js';
import { syncUserData } from '../services/syncService.js';
import logger from '../utils/logger.js';

export const initDailySyncJob = () => {
  // Run daily at 02:00 UTC
  cron.schedule('0 2 * * *', async () => {
    logger.info('Starting daily sync cron job...');
    try {
      const users = await User.find({ 'handles.0': { $exists: true } });
      for (const user of users) {
        try {
          await syncUserData(user._id);
          // 1s delay per node-cron iteration to respect Codeforces API rate limits
          await new Promise((resolve) => setTimeout(resolve, 1000));
        } catch (err) {
          logger.error(`Error syncing user ${user._id}: ${err.message}`);
        }
      }
      logger.info('Daily sync cron job completed.');
    } catch (err) {
      logger.error(`Daily sync cron job failed: ${err.message}`);
    }
  });
};
