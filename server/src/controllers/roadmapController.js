import { generateRoadmapForUser } from '../services/roadmapService.js';
import Roadmap from '../models/Roadmap.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getRoadmap = asyncHandler(async (req, res) => {
  let roadmap = await Roadmap.findOne({ userId: req.user._id }).sort({ createdAt: -1 });
  if (!roadmap) {
    roadmap = await generateRoadmapForUser(req.user._id);
  }
  res.json({ roadmap });
});

export const regenerateRoadmap = asyncHandler(async (req, res) => {
  const roadmap = await generateRoadmapForUser(req.user._id);
  res.json({ roadmap });
});
