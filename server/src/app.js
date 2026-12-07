import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { env } from './config/env.js';
import { AppError, errorHandler } from './middleware/errorHandler.js';

import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import syncRoutes from './routes/syncRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import topicRoutes from './routes/topicRoutes.js';
import roadmapRoutes from './routes/roadmapRoutes.js';
import dailyProblemRoutes from './routes/dailyProblemRoutes.js';
import progressRoutes from './routes/progressRoutes.js';

const app = express();

const allowedOrigins = (env.CLIENT_URL || 'http://localhost:3000')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

if (env.NODE_ENV === 'development') {
  if (!allowedOrigins.includes('http://localhost:3000')) {
    allowedOrigins.push('http://localhost:3000');
  }
  if (!allowedOrigins.includes('http://127.0.0.1:3000')) {
    allowedOrigins.push('http://127.0.0.1:3000');
  }
}

app.use(helmet());
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new AppError('Not allowed by CORS', 403, 'CORS_ERROR'));
    },
    credentials: true,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Health check endpoint
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'OK',
    app: 'CP Coach API',
    timestamp: new Date().toISOString(),
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/sync', syncRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/topics', topicRoutes);
app.use('/api/roadmap', roadmapRoutes);
app.use('/api/daily-problem', dailyProblemRoutes);
app.use('/api/progress', progressRoutes);

// Centralized error handler
app.use(errorHandler);

export default app;
