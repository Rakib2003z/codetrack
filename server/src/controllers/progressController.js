import { asyncHandler } from '../utils/asyncHandler.js';

export const getProgressHistory = asyncHandler(async (req, res) => {
  const range = req.query.range || 'month';

  res.json({
    range,
    solvedOverTime: [],
    ratingOverTime: [],
    topicsPracticedOverTime: [],
    milestones: [
      { id: 'first_solve', name: 'First AC', description: 'Solve your first problem on Codeforces', achieved: true, date: new Date() },
      { id: 'solve_50', name: 'Half Century', description: 'Solve 50 total problems', achieved: false },
      { id: 'solve_100', name: 'Century Club', description: 'Solve 100 total problems', achieved: false },
      { id: 'rating_1200', name: 'Pupil Rank', description: 'Reach a Codeforces rating of 1200+', achieved: req.user.maxRating >= 1200 },
      { id: 'rating_1400', name: 'Specialist Rank', description: 'Reach a Codeforces rating of 1400+', achieved: req.user.maxRating >= 1400 },
      { id: 'rating_1600', name: 'Expert Rank', description: 'Reach a Codeforces rating of 1600+', achieved: req.user.maxRating >= 1600 },
    ],
    projection: {
      targetRating: (req.user.currentRating || 1200) + 100,
      estimatedWeeks: 4,
    },
  });
});
