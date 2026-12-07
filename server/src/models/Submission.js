import mongoose from 'mongoose';

const submissionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    platform: {
      type: String,
      required: true,
      default: 'codeforces',
    },
    submissionId: {
      type: String,
      required: true,
    },
    problemId: {
      type: String,
      required: true,
    },
    problemName: {
      type: String,
      required: true,
    },
    tags: [{ type: String, index: true }],
    problemRating: {
      type: Number,
      default: 0,
    },
    verdict: {
      type: String,
      required: true,
    },
    language: {
      type: String,
    },
    submittedAt: {
      type: Date,
      required: true,
      index: true,
    },
  },
  { timestamps: true }
);

submissionSchema.index({ userId: 1, platform: 1, submissionId: 1 }, { unique: true });

export default mongoose.model('Submission', submissionSchema);
