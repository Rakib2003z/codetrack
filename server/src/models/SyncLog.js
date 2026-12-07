import mongoose from 'mongoose';

const syncLogSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    startedAt: {
      type: Date,
      default: Date.now,
    },
    finishedAt: {
      type: Date,
    },
    status: {
      type: String,
      enum: ['success', 'partial', 'failed'],
      default: 'partial',
    },
    newSubmissions: {
      type: Number,
      default: 0,
    },
    errorMessage: {
      type: String,
    },
  },
  { timestamps: true }
);

export default mongoose.model('SyncLog', syncLogSchema);
