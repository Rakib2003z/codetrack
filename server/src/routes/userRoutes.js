import express from 'express';
import { z } from 'zod';
import { getMe, linkHandle, updateSettings } from '../controllers/userController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateRequest.js';

const router = express.Router();

const linkHandleSchema = z.object({
  body: z.object({
    handle: z.string().min(1, 'Handle is required').trim(),
  }),
});

const updateSettingsSchema = z.object({
  body: z.object({
    theme: z.enum(['light', 'dark']).optional(),
    emailDigestEnabled: z.boolean().optional(),
    timezone: z.string().min(1).optional(),
  }),
});

router.use(protect);
router.get('/me', getMe);
router.post('/link-handle', validateRequest(linkHandleSchema), linkHandle);
router.put('/settings', validateRequest(updateSettingsSchema), updateSettings);

export default router;
