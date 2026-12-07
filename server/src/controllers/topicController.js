import TopicMastery from '../models/TopicMastery.js';
import { classifyMastery } from '../services/masteryService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getTopicMastery = asyncHandler(async (req, res) => {
  const masteries = await TopicMastery.find({ userId: req.user._id }).sort({ masteryScore: 1 });

  const topics = masteries.map((m) => {
    const classification = classifyMastery(m.masteryScore);
    return {
      topic: m.topic,
      solvedCount: m.solvedCount,
      attemptedCount: m.attemptedCount,
      avgRatingSolved: m.avgRatingSolved,
      masteryScore: m.masteryScore,
      lastSolvedAt: m.lastSolvedAt,
      classification: classification.label,
      color: classification.color,
    };
  });

  res.json({ topics });
});
