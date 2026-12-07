import { calculateMasteryScore } from '../src/services/masteryService.js';

describe('Mastery Score Formula', () => {
  it('should calculate correct score for max volume, difficulty, recency and accuracy', () => {
    const score = calculateMasteryScore({
      solvedCount: 15,
      attemptedCount: 15,
      avgRatingSolved: 1600,
      lastSolvedAt: new Date(),
      userMaxRating: 1600,
    });
    // 40 (volume) + 35 (difficulty) + 15 (recency) + 10 (accuracy) = 100
    expect(score).toBe(100);
  });

  it('should calculate correct score for weak performance', () => {
    const score = calculateMasteryScore({
      solvedCount: 3,
      attemptedCount: 10,
      avgRatingSolved: 800,
      lastSolvedAt: new Date(Date.now() - 100 * 24 * 60 * 60 * 1000), // > 90 days
      userMaxRating: 1600,
    });
    // volume = (3/15)*40 = 8
    // difficulty = (800/1600)*35 = 17.5
    // recency = 0
    // accuracy = (3/10)*10 = 3
    // total = round(8 + 17.5 + 0 + 3) = round(28.5) = 29
    expect(score).toBe(29);
  });
});
