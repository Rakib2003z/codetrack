import mongoose from 'mongoose';

const dailyProblemSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    date: {
      type: Date,
      required: true,
      index: true,
    },
    problemId: { type: String, required: true },
    name: { type: String, required: true },
    rating: { type: Number, default: 800 },
    topic: { type: String, required: true },
    link: { type: String, required: true },
    status: {
      type: String,
      enum: ['pending', 'solved', 'skipped'],
      default: 'pending',
    },
    resolvedAt: { type: Date },
  },
  { timestamps: true }
);

dailyProblemSchema.index({ userId: 1, date: 1 }, { unique: true });

export default mongoose.model('DailyProblem', dailyProblemSchema);
