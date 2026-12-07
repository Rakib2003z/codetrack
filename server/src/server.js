import app from './app.js';
import { env } from './config/env.js';
import { connectDB } from './config/db.js';
import logger from './utils/logger.js';
import { initDailySyncJob } from './jobs/dailySyncJob.js';
import { initDailyProblemJob } from './jobs/dailyProblemJob.js';
import { initWeeklyRoadmapJob } from './jobs/weeklyRoadmapJob.js';
import { initWeeklyDigestJob } from './jobs/weeklyDigestJob.js';

const startServer = async () => {
  await connectDB();

  // Initialize background jobs
  initDailySyncJob();
  initDailyProblemJob();
  initWeeklyRoadmapJob();
  initWeeklyDigestJob();

  const PORT = env.PORT || 5000;
  const server = app.listen(PORT, () => {
    logger.info(`🚀 CodeTrack Server running on port ${PORT} in ${env.NODE_ENV} mode`);
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      logger.error(`❌ Port ${PORT} is already in use! Please kill the process using port ${PORT} or specify a different PORT in .env`);
      process.exit(1);
    } else {
      logger.error(`❌ Server startup error: ${err.message}`);
      process.exit(1);
    }
  });
};

startServer();

