import mongoose from 'mongoose';

const topicMasterySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    topic: {
      type: String,
      required: true,
    },
    solvedCount: {
      type: Number,
      default: 0,
    },
    attemptedCount: {
      type: Number,
      default: 0,
    },
    avgRatingSolved: {
      type: Number,
      default: 0,
    },
    lastSolvedAt: {
      type: Date,
    },
    masteryScore: {
      type: Number,
      default: 0,
    },
    lastUpdated: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

topicMasterySchema.index({ userId: 1, topic: 1 }, { unique: true });

export default mongoose.model('TopicMastery', topicMasterySchema);
