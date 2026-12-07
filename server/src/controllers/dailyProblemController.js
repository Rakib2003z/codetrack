import { getOrCreateDailyProblem, skipDailyProblem } from '../services/dailyProblemService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getTodayProblem = asyncHandler(async (req, res) => {
  const dailyProblem = await getOrCreateDailyProblem(req.user._id);
  res.json({ dailyProblem });
});

export const skipTodayProblem = asyncHandler(async (req, res) => {
  const dailyProblem = await skipDailyProblem(req.user._id);
  res.json({ dailyProblem });
});
