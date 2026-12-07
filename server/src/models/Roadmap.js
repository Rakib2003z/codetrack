import mongoose from 'mongoose';

const problemSchema = new mongoose.Schema(
  {
    problemId: { type: String, required: true },
    name: { type: String, required: true },
    rating: { type: Number },
    link: { type: String, required: true },
  },
  { _id: false }
);

const focusTopicSchema = new mongoose.Schema(
  {
    topic: { type: String, required: true },
    masteryScoreAtGeneration: { type: Number, default: 0 },
    reason: { type: String, required: true },
    suggestedRatingMin: { type: Number, default: 800 },
    suggestedRatingMax: { type: Number, default: 1200 },
    problems: [problemSchema],
    tip: { type: String, required: true },
  },
  { _id: false }
);

const roadmapSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    generatedAt: {
      type: Date,
      default: Date.now,
    },
    userRatingAtGeneration: {
      type: Number,
      default: 0,
    },
    focusTopics: [focusTopicSchema],
  },
  { timestamps: true }
);

export default mongoose.model('Roadmap', roadmapSchema);
