import TopicMastery from '../models/TopicMastery.js';
import Submission from '../models/Submission.js';
import User from '../models/User.js';

export const COMMON_CF_TAGS = [
  'implementation',
  'math',
  'greedy',
  'dp',
  'data structures',
  'brute force',
  'constructive algorithms',
  'graphs',
  'sortings',
  'binary search',
  'dfs and similar',
  'trees',
  'number theory',
  'strings',
  'two pointers',
  'bitmasks',
  'geometry',
  'dsu',
  'combinatorics',
  'shortest paths',
  'probabilities',
];

export const calculateMasteryScore = ({ solvedCount, attemptedCount, avgRatingSolved, lastSolvedAt, userMaxRating }) => {
  const maxRating = Math.max(userMaxRating || 1200, 800);

  // 1. Volume Score (max 40)
  const volumeScore = Math.min(solvedCount / 15, 1) * 40;

  // 2. Difficulty Score (max 35)
  const difficultyScore = Math.min((avgRatingSolved || 0) / maxRating, 1) * 35;

  // 3. Recency Score (max 15)
  let recencyFactor = 0;
  if (lastSolvedAt) {
    const daysAgo = (Date.now() - new Date(lastSolvedAt).getTime()) / (1000 * 60 * 60 * 24);
    if (daysAgo <= 14) {
      recencyFactor = 1;
    } else if (daysAgo >= 90) {
      recencyFactor = 0;
    } else {
      recencyFactor = 1 - (daysAgo - 14) / (90 - 14);
    }
  }
  const recencyScore = recencyFactor * 15;

  // 4. Accuracy Score (max 10)
  const accuracyScore = (solvedCount / Math.max(attemptedCount, 1)) * 10;

  const rawScore = volumeScore + difficultyScore + recencyScore + accuracyScore;
  const masteryScore = Math.min(Math.max(Math.round(rawScore), 0), 100);

  return masteryScore;
};

export const classifyMastery = (score) => {
  if (score < 25) return { label: 'Not Started / Very Weak', color: 'red' };
  if (score < 50) return { label: 'Weak', color: 'orange' };
  if (score < 75) return { label: 'Developing', color: 'yellow' };
  return { label: 'Strong', color: 'green' };
};

export const recomputeTopicMasteryForUser = async (userId) => {
  const user = await User.findById(userId);
  const userMaxRating = user?.maxRating || 1200;

  // Fetch all user submissions
  const submissions = await Submission.find({ userId }).lean();

  // Map to store per-tag stats
  // tag -> { solvedProblems: Set(problemId), attemptedProblems: Set(problemId), solvedRatings: [], lastSolvedAt: Date }
  const tagMap = new Map();

  // Initialize common tags
  COMMON_CF_TAGS.forEach((tag) => {
    tagMap.set(tag, {
      solvedProblems: new Set(),
      attemptedProblems: new Set(),
      solvedRatings: [],
      lastSolvedAt: null,
    });
  });

  submissions.forEach((sub) => {
    if (!sub.tags || !sub.tags.length) return;

    sub.tags.forEach((tag) => {
      const lowerTag = tag.toLowerCase();
      if (!tagMap.has(lowerTag)) {
        tagMap.set(lowerTag, {
          solvedProblems: new Set(),
          attemptedProblems: new Set(),
          solvedRatings: [],
          lastSolvedAt: null,
        });
      }

      const data = tagMap.get(lowerTag);
      data.attemptedProblems.add(sub.problemId);

      if (sub.verdict === 'OK') {
        data.solvedProblems.add(sub.problemId);
        if (sub.problemRating && sub.problemRating > 0) {
          data.solvedRatings.push(sub.problemRating);
        }
        const subDate = new Date(sub.submittedAt);
        if (!data.lastSolvedAt || subDate > data.lastSolvedAt) {
          data.lastSolvedAt = subDate;
        }
      }
    });
  });

  const updatedMasteries = [];

  for (const [topic, data] of tagMap.entries()) {
    const solvedCount = data.solvedProblems.size;
    const attemptedCount = data.attemptedProblems.size;
    const avgRatingSolved =
      data.solvedRatings.length > 0
        ? Math.round(data.solvedRatings.reduce((a, b) => a + b, 0) / data.solvedRatings.length)
        : 0;

    const masteryScore = calculateMasteryScore({
      solvedCount,
      attemptedCount,
      avgRatingSolved,
      lastSolvedAt: data.lastSolvedAt,
      userMaxRating,
    });

    const doc = await TopicMastery.findOneAndUpdate(
      { userId, topic },
      {
        solvedCount,
        attemptedCount,
        avgRatingSolved,
        lastSolvedAt: data.lastSolvedAt,
        masteryScore,
        lastUpdated: new Date(),
      },
      { upsert: true, new: true }
    );

    updatedMasteries.push(doc);
  }

  return updatedMasteries;
};
