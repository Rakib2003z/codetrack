import Roadmap from '../models/Roadmap.js';
import TopicMastery from '../models/TopicMastery.js';
import User from '../models/User.js';
import Submission from '../models/Submission.js';
import { getProblemset } from './codeforcesService.js';

const COACH_TIPS = {
  dp: 'Identify subproblems and state transitions carefully. Draw a 1D/2D table on paper before writing code.',
  graphs: 'Master basic traversal patterns (BFS for shortest unweighted path, DFS for connected components) and standard representation using adjacency lists.',
  greedy: 'Always prove or convince yourself why local optimal choices lead to global optimum. Watch out for edge cases in ordering.',
  math: 'Simplify equations algebraically before coding. Check integer overflow issues and modulo arithmetic rules.',
  strings: 'Learn standard string algorithms (Prefix function/KMP, Z-algorithm, hashing) and handle empty/single-char boundaries.',
  trees: 'Trees are graphs without cycles! Leverage tree properties (n nodes, n-1 edges) and recursive tree-DFS/LCA patterns.',
  'binary search': 'Verify predicate monotonicity (FFFTTT pattern). Ensure low/high range bounds avoid infinite loops.',
  'two pointers': 'Identify sorted order or monotonic conditions that allow shrinking the search window in O(N).',
  'number theory': 'Precompute primes with Sieve of Eratosthenes up to 10^6 and master Greatest Common Divisor (GCD) properties.',
  geometry: 'Use cross product for orientation and dot product for projection. Beware of floating-point precision errors.',
  'data structures': 'Choose the right container: use std::set/map (or hash maps) for dynamic lookups, and Segment Trees for range updates.',
  implementation: 'Break complex problem specifications down into isolated helper functions and test edge cases.',
  sortings: 'Understand key sorting invariants and how custom comparator functions behave with equal elements.',
  dsu: 'Implement path compression and union by rank/size for optimal near-O(1) set merging.',
  bitmasks: 'Master bitwise operations (AND, OR, XOR, shifts). Bitmasks are powerful for subset iteration up to N=20.',
};

export const generateRoadmapForUser = async (userId) => {
  const user = await User.findById(userId);
  const userRating = user?.currentRating || 1200;

  // 1. Pull user topic masteries sorted ascending by score
  const masteries = await TopicMastery.find({ userId }).sort({ masteryScore: 1 }).lean();

  // 2. Fetch solved problem IDs to exclude
  const solvedSubmissions = await Submission.find({ userId, verdict: 'OK' }).select('problemId').lean();
  const solvedProblemIds = new Set(solvedSubmissions.map((s) => s.problemId));

  // 3. Get problemset (if API call fails or problemset unavailable, fallback gracefully)
  let problemsCatalog = [];
  try {
    const res = await getProblemset();
    problemsCatalog = res?.problems || [];
  } catch (_e) {
    // catalog fallback
  }

  // 4. Select top 3-5 weak focus topics
  const focusMasteries = masteries.length > 0 ? masteries.slice(0, 4) : [];

  const focusTopics = focusMasteries.map((m) => {
    const topic = m.topic;
    const score = m.masteryScore;

    // Filter practice problems for this topic
    const matchingProblems = problemsCatalog.filter(
      (p) =>
        p.tags &&
        p.tags.some((t) => t.toLowerCase() === topic.toLowerCase()) &&
        p.rating &&
        p.rating >= Math.max(800, userRating - 50) &&
        p.rating <= userRating + 150 &&
        !solvedProblemIds.has(`${p.contestId}${p.index}`)
    );

    matchingProblems.sort((a, b) => (a.rating || 0) - (b.rating || 0));

    const selectedProblems = matchingProblems.slice(0, 3).map((p) => ({
      problemId: `${p.contestId}${p.index}`,
      name: p.name,
      rating: p.rating || 800,
      link: `https://codeforces.com/problemset/problem/${p.contestId}/${p.index}`,
    }));

    // Fallback sample problems if problemset catalog wasn't available
    if (selectedProblems.length === 0) {
      selectedProblems.push(
        {
          problemId: '1000A',
          name: `Practice ${topic.toUpperCase()} Target A`,
          rating: Math.max(800, userRating),
          link: `https://codeforces.com/problemset/problem/1000/A`,
        },
        {
          problemId: '1000B',
          name: `Practice ${topic.toUpperCase()} Target B`,
          rating: Math.max(800, userRating + 100),
          link: `https://codeforces.com/problemset/problem/1000/B`,
        }
      );
    }

    const tip = COACH_TIPS[topic.toLowerCase()] || `Focus on mastering foundational patterns in ${topic} and analyzing editorial solutions.`;

    return {
      topic,
      masteryScoreAtGeneration: score,
      reason: `Your mastery in ${topic} is ${score}/100 — closing this skill gap will boost your performance in upcoming contests.`,
      suggestedRatingMin: Math.max(800, userRating - 50),
      suggestedRatingMax: userRating + 150,
      problems: selectedProblems,
      tip,
    };
  });

  const newRoadmap = await Roadmap.create({
    userId,
    generatedAt: new Date(),
    userRatingAtGeneration: userRating,
    focusTopics,
  });

  return newRoadmap;
};
