import cron from 'node-cron';
import User from '../models/User.js';
import { getOrCreateDailyProblem } from '../services/dailyProblemService.js';
import logger from '../utils/logger.js';

export const initDailyProblemJob = () => {
  // Run daily at 00:05 UTC
  cron.schedule('5 0 * * *', async () => {
    logger.info('Starting daily problem generation cron job...');
    try {
      const users = await User.find({});
      for (const user of users) {
        try {
          await getOrCreateDailyProblem(user._id);
        } catch (err) {
          logger.error(`Error generating daily problem for user ${user._id}: ${err.message}`);
        }
      }
      logger.info('Daily problem generation cron job completed.');
    } catch (err) {
      logger.error(`Daily problem generation cron job failed: ${err.message}`);
    }
  });
};
