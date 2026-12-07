import { syncUserData } from '../services/syncService.js';
import SyncLog from '../models/SyncLog.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const refreshSync = asyncHandler(async (req, res) => {
  const syncLog = await syncUserData(req.user._id);
  res.json({ syncLog });
});

export const getSyncStatus = asyncHandler(async (req, res) => {
  const lastSync = await SyncLog.findOne({ userId: req.user._id }).sort({ createdAt: -1 });
  res.json({
    lastSyncedAt: lastSync ? lastSync.finishedAt || lastSync.startedAt : null,
    status: lastSync ? lastSync.status : 'never_synced',
  });
});
