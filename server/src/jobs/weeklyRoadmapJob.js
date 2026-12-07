import cron from 'node-cron';
import User from '../models/User.js';
import { generateRoadmapForUser } from '../services/roadmapService.js';
import logger from '../utils/logger.js';

export const initWeeklyRoadmapJob = () => {
  // Run every Sunday at 03:00 UTC
  cron.schedule('0 3 * * 0', async () => {
    logger.info('Starting weekly roadmap regeneration cron job...');
    try {
      const users = await User.find({});
      for (const user of users) {
        try {
          await generateRoadmapForUser(user._id);
        } catch (err) {
          logger.error(`Error regenerating roadmap for user ${user._id}: ${err.message}`);
        }
      }
      logger.info('Weekly roadmap regeneration cron job completed.');
    } catch (err) {
      logger.error(`Weekly roadmap regeneration cron job failed: ${err.message}`);
    }
  });
};
