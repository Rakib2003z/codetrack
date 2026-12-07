import { z } from 'zod';
import dotenv from 'dotenv';

dotenv.config();

const DEV_FALLBACK_ACCESS_SECRET = 'dev_only_access_secret_not_for_production_use_32c';
const DEV_FALLBACK_REFRESH_SECRET = 'dev_only_refresh_secret_not_for_production_use_32c';

const envSchema = z
  .object({
    PORT: z.string().default('5000'),
    NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
    CLIENT_URL: z.string().default('http://localhost:3000'),
    CROSS_SITE_COOKIES: z.enum(['true', 'false']).default('false'),
    MONGODB_URI: z.string().default('mongodb://127.0.0.1:27017/codetrack'),
    JWT_ACCESS_SECRET: z.string().optional(),
    JWT_REFRESH_SECRET: z.string().optional(),
    JWT_ACCESS_EXPIRES_IN: z.string().default('15m'),
    JWT_REFRESH_EXPIRES_IN: z.string().default('7d'),
    SMTP_HOST: z.string().optional(),
    SMTP_PORT: z.string().optional(),
    SMTP_USER: z.string().optional(),
    SMTP_PASS: z.string().optional(),
    EMAIL_FROM: z.string().default('CodeTrack <noreply@codetrack.dev>'),
  })
  .superRefine((data, ctx) => {
    if (data.NODE_ENV === 'production') {
      if (!data.JWT_ACCESS_SECRET || data.JWT_ACCESS_SECRET.trim().length < 32) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['JWT_ACCESS_SECRET'],
          message: 'JWT_ACCESS_SECRET must be set and at least 32 characters in production',
        });
      }
      if (!data.JWT_REFRESH_SECRET || data.JWT_REFRESH_SECRET.trim().length < 32) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['JWT_REFRESH_SECRET'],
          message: 'JWT_REFRESH_SECRET must be set and at least 32 characters in production',
        });
      }
      if (
        data.JWT_ACCESS_SECRET &&
        data.JWT_REFRESH_SECRET &&
        data.JWT_ACCESS_SECRET === data.JWT_REFRESH_SECRET
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['JWT_REFRESH_SECRET'],
          message: 'JWT_REFRESH_SECRET must be different from JWT_ACCESS_SECRET in production',
        });
      }
    }
  })
  .transform((data) => ({
    ...data,
    JWT_ACCESS_SECRET:
      data.JWT_ACCESS_SECRET && data.JWT_ACCESS_SECRET.trim().length > 0
        ? data.JWT_ACCESS_SECRET
        : DEV_FALLBACK_ACCESS_SECRET,
    JWT_REFRESH_SECRET:
      data.JWT_REFRESH_SECRET && data.JWT_REFRESH_SECRET.trim().length > 0
        ? data.JWT_REFRESH_SECRET
        : DEV_FALLBACK_REFRESH_SECRET,
  }));

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
  console.error('❌ Invalid environment variables:', parsedEnv.error.format());
  process.exit(1);
}

export const env = parsedEnv.data;
