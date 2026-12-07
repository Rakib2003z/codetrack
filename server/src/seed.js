import bcrypt from 'bcryptjs';
import { connectDB } from './config/db.js';
import User from './models/User.js';
import Submission from './models/Submission.js';
import { recomputeTopicMasteryForUser } from './services/masteryService.js';
import { generateRoadmapForUser } from './services/roadmapService.js';
import { getOrCreateDailyProblem } from './services/dailyProblemService.js';
import logger from './utils/logger.js';

const SAMPLE_TAGS = [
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
];

const seedDatabase = async () => {
  try {
    await connectDB();
    logger.info('Connected to MongoDB Atlas for seeding...');

    let user = await User.findOne({ email: 'demo@codetrack.dev' });
    if (!user) {
      const salt = await bcrypt.genSalt(12);
      const passwordHash = await bcrypt.hash('password123', salt);

      user = await User.create({
        name: 'Demo Competitive Programmer',
        email: 'demo@codetrack.dev',
        passwordHash,
        handles: [
          {
            platform: 'codeforces',
            handle: 'tourist',
            verified: true,
            verifiedAt: new Date(),
          },
        ],
        currentRating: 1550,
        maxRating: 1620,
        rank: 'Specialist',
        timezone: 'UTC',
        emailDigestEnabled: true,
        theme: 'dark',
      });
      logger.info(`Created demo user: ${user.email} (Password: password123)`);
    } else {
      user.currentRating = 1550;
      user.maxRating = 1620;
      user.rank = 'Specialist';
      await user.save();
    }

    // Seed sample submissions across topics to populate Topic Mastery
    const subCount = await Submission.countDocuments({ userId: user._id });
    if (subCount === 0) {
      logger.info('Seeding sample submissions for demo user...');
      const bulkOps = [];
      let subId = 100000;

      SAMPLE_TAGS.forEach((tag, idx) => {
        // Higher solves for implementation, math, greedy; lower for dp, graphs
        const solveCount = idx < 3 ? 18 : idx < 7 ? 10 : idx < 12 ? 4 : 1;

        for (let i = 0; i < solveCount; i++) {
          subId++;
          const problemRating = 800 + (i % 6) * 200;
          const daysAgo = Math.floor(Math.random() * 60);

          bulkOps.push({
            insertOne: {
              document: {
                userId: user._id,
                platform: 'codeforces',
                submissionId: String(subId),
                problemId: `${1000 + idx}${String.fromCharCode(65 + (i % 4))}`,
                problemName: `Sample ${tag.toUpperCase()} Problem ${i + 1}`,
                tags: [tag, 'implementation'],
                problemRating,
                verdict: 'OK',
                language: 'GNU C++20 (64)',
                submittedAt: new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000),
              },
            },
          });
        }
      });

      if (bulkOps.length > 0) {
        await Submission.bulkWrite(bulkOps);
        logger.info(`Seeded ${bulkOps.length} sample submissions.`);
      }
    }

    // Recompute Topic Mastery, Roadmap, and Daily Problem
    logger.info('Computing Topic Mastery scores...');
    await recomputeTopicMasteryForUser(user._id);
    await generateRoadmapForUser(user._id);
    await getOrCreateDailyProblem(user._id);

    logger.info('Database seed & Topic Mastery calculation complete!');
    process.exit(0);
  } catch (error) {
    logger.error(`Database seeding failed: ${error.message}`);
    process.exit(1);
  }
};

seedDatabase();
