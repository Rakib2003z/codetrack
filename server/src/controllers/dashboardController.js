import Submission from '../models/Submission.js';
import { calculateStreaks } from '../services/streakService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getDashboardOverview = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  const totalSubmissions = await Submission.countDocuments({ userId });
  const totalSolved = await Submission.countDocuments({ userId, verdict: 'OK' });
  const acceptanceRate = totalSubmissions > 0 ? Math.round((totalSolved / totalSubmissions) * 100) : 0;

  const solvedSubmissions = await Submission.find({ userId, verdict: 'OK' }).select('submittedAt').lean();
  const submissionDates = solvedSubmissions.map((s) => s.submittedAt);
  const { currentStreak, longestStreak } = calculateStreaks(submissionDates);

  res.json({
    stats: {
      currentRating: req.user.currentRating || 0,
      maxRating: req.user.maxRating || 0,
      rank: req.user.rank || 'Unrated',
      totalSolved,
      totalSubmissions,
      acceptanceRate,
      currentStreak,
      longestStreak,
    },
    ratingHistory: [], // Populated in step 4
  });
});

export const getHeatmap = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  const oneYearAgo = new Date();
  oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);

  const submissions = await Submission.aggregate([
    { $match: { userId, verdict: 'OK', submittedAt: { $gte: oneYearAgo } } },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$submittedAt' } },
        count: { $sum: 1 },
      },
    },
    { $project: { date: '$_id', count: 1, _id: 0 } },
    { $sort: { date: 1 } },
  ]);

  res.json({ days: submissions });
});

export const getRecentSubmissions = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const limit = parseInt(req.query.limit, 10) || 20;

  const submissions = await Submission.find({ userId })
    .sort({ submittedAt: -1 })
    .limit(limit)
    .lean();

  res.json({ submissions });
});
