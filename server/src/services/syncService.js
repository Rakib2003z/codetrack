import User from '../models/User.js';
import Submission from '../models/Submission.js';
import SyncLog from '../models/SyncLog.js';
import { getUserInfo, getUserStatus } from './codeforcesService.js';
import { recomputeTopicMasteryForUser } from './masteryService.js';
import { generateRoadmapForUser } from './roadmapService.js';
import { getOrCreateDailyProblem } from './dailyProblemService.js';
import logger from '../utils/logger.js';

export const syncUserData = async (userId) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new Error('User not found');
  }

  const cfHandle = user.handles?.find((h) => h.platform === 'codeforces' && h.verified)?.handle;
  if (!cfHandle) {
    throw new Error('No verified Codeforces handle linked to user account');
  }

  const syncLog = await SyncLog.create({
    userId,
    startedAt: new Date(),
    status: 'partial',
    newSubmissions: 0,
  });

  try {
    // 1. Fetch CF User Info and update rating/rank
    const cfInfo = await getUserInfo(cfHandle);
    user.currentRating = cfInfo.rating || 0;
    user.maxRating = cfInfo.maxRating || cfInfo.rating || 0;
    user.rank = cfInfo.rank || 'Unrated';
    await user.save();

    // 2. Fetch User Submissions
    const rawSubmissions = await getUserStatus(cfHandle, 1, 10000);
    let newCount = 0;

    // Bulk upsert submissions
    const bulkOps = rawSubmissions.map((sub) => {
      const problemId = sub.problem?.contestId ? `${sub.problem.contestId}${sub.problem.index}` : sub.problem?.index || 'N/A';
      return {
        updateOne: {
          filter: {
            userId: user._id,
            platform: 'codeforces',
            submissionId: String(sub.id),
          },
          update: {
            $set: {
              problemId,
              problemName: sub.problem?.name || 'Unknown Problem',
              tags: sub.problem?.tags || [],
              problemRating: sub.problem?.rating || 0,
              verdict: sub.verdict || 'UNKNOWN',
              language: sub.programmingLanguage || 'Unknown',
              submittedAt: new Date(sub.creationTimeSeconds * 1000),
            },
          },
          upsert: true,
        },
      };
    });

    if (bulkOps.length > 0) {
      const bulkRes = await Submission.bulkWrite(bulkOps);
      newCount = (bulkRes.upsertedCount || 0) + (bulkRes.modifiedCount || 0);
    }

    // 3. Recompute Topic Mastery Scores
    await recomputeTopicMasteryForUser(user._id);

    // 4. Regenerate Roadmap and Daily Problem
    try {
      await generateRoadmapForUser(user._id);
      await getOrCreateDailyProblem(user._id);
    } catch (err) {
      logger.warn(`Secondary roadmap/daily problem sync warning for user ${userId}: ${err.message}`);
    }

    syncLog.finishedAt = new Date();
    syncLog.status = 'success';
    syncLog.newSubmissions = newCount;
    await syncLog.save();

    logger.info(`Sync completed for user ${user.email} (${cfHandle}). Processed ${rawSubmissions.length} submissions.`);
    return syncLog;
  } catch (error) {
    logger.error(`Error during user sync for ${user.email}: ${error.message}`);
    syncLog.finishedAt = new Date();
    syncLog.status = 'failed';
    syncLog.errorMessage = error.message;
    await syncLog.save();
    throw error;
  }
};
