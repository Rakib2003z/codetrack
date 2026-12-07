import DailyProblem from '../models/DailyProblem.js';
import Roadmap from '../models/Roadmap.js';
import TopicMastery from '../models/TopicMastery.js';
import User from '../models/User.js';
import Submission from '../models/Submission.js';
import { getProblemset } from './codeforcesService.js';

export const getOrCreateDailyProblem = async (userId) => {
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  let daily = await DailyProblem.findOne({ userId, date: today });
  if (daily) {
    return daily;
  }

  const user = await User.findById(userId);
  const userRating = user?.currentRating || 1200;

  // 1. Determine target topic
  let targetTopic = 'implementation';
  const latestRoadmap = await Roadmap.findOne({ userId }).sort({ createdAt: -1 });

  if (latestRoadmap && latestRoadmap.focusTopics?.length > 0) {
    targetTopic = latestRoadmap.focusTopics[0].topic;
  } else {
    const lowestMastery = await TopicMastery.findOne({ userId }).sort({ masteryScore: 1 });
    if (lowestMastery) {
      targetTopic = lowestMastery.topic;
    }
  }

  // 2. Fetch solved problems
  const solvedSubmissions = await Submission.find({ userId, verdict: 'OK' }).select('problemId').lean();
  const solvedProblemIds = new Set(solvedSubmissions.map((s) => s.problemId));

  // 3. Fetch past 30 days daily problem IDs to avoid duplicates
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const recentDailies = await DailyProblem.find({ userId, createdAt: { $gte: thirtyDaysAgo } }).select('problemId').lean();
  const recentDailyIds = new Set(recentDailies.map((d) => d.problemId));

  // 4. Filter catalog
  let candidates = [];
  try {
    const res = await getProblemset();
    const catalog = res?.problems || [];

    candidates = catalog.filter((p) => {
      const pid = `${p.contestId}${p.index}`;
      const matchesTag = p.tags && p.tags.some((t) => t.toLowerCase() === targetTopic.toLowerCase());
      const inRatingBand = p.rating && p.rating >= Math.max(800, userRating - 100) && p.rating <= userRating + 200;
      return matchesTag && inRatingBand && !solvedProblemIds.has(pid) && !recentDailyIds.has(pid);
    });
  } catch (_e) {
    // catalog fallback
  }

  let selected = null;
  if (candidates.length > 0) {
    selected = candidates[Math.floor(Math.random() * candidates.length)];
  }

  const problemId = selected ? `${selected.contestId}${selected.index}` : '4A';
  const name = selected ? selected.name : 'Watermelon';
  const rating = selected ? selected.rating || 800 : 800;
  const link = selected ? `https://codeforces.com/problemset/problem/${selected.contestId}/${selected.index}` : 'https://codeforces.com/problemset/problem/4/A';

  daily = await DailyProblem.create({
    userId,
    date: today,
    problemId,
    name,
    rating,
    topic: targetTopic,
    link,
    status: 'pending',
  });

  return daily;
};

export const skipDailyProblem = async (userId) => {
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  let daily = await DailyProblem.findOne({ userId, date: today });
  if (!daily) {
    daily = await getOrCreateDailyProblem(userId);
  }

  daily.status = 'skipped';
  daily.resolvedAt = new Date();
  await daily.save();
  return daily;
};
