import cron from 'node-cron';
import User from '../models/User.js';
import { sendWeeklyDigestEmail } from '../services/emailService.js';
import logger from '../utils/logger.js';

export const initWeeklyDigestJob = () => {
  // Run every Monday at 08:00 UTC
  cron.schedule('0 8 * * 1', async () => {
    logger.info('Starting weekly email digest cron job...');
    try {
      const users = await User.find({ emailDigestEnabled: true });
      for (const user of users) {
        try {
          await sendWeeklyDigestEmail(user, {});
        } catch (err) {
          logger.error(`Error sending weekly digest to user ${user._id}: ${err.message}`);
        }
      }
      logger.info('Weekly email digest cron job completed.');
    } catch (err) {
      logger.error(`Weekly email digest cron job failed: ${err.message}`);
    }
  });
};
