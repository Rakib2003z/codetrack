import nodemailer from 'nodemailer';
import { env } from '../config/env.js';
import logger from '../utils/logger.js';

let transporter = null;

if (env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS) {
  transporter = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: Number(env.SMTP_PORT) || 587,
    auth: {
      user: env.SMTP_USER,
      pass: env.SMTP_PASS,
    },
  });
}

export const sendWeeklyDigestEmail = async (user, _summaryData) => {
  if (!transporter) {
    logger.info(`SMTP not configured. Skipping email digest for user ${user.email}`);
    return false;
  }

  try {
    await transporter.sendMail({
      from: env.EMAIL_FROM,
      to: user.email,
      subject: `[CP Coach] Your Weekly Competitive Programming Progress Digest`,
      html: `
        <h2>Hi ${user.name},</h2>
        <p>Here is your weekly progress update on CP Coach!</p>
        <ul>
          <li><strong>Current Rating:</strong> ${user.currentRating || 'Unrated'}</li>
          <li><strong>Rank:</strong> ${user.rank || 'N/A'}</li>
        </ul>
        <p>Keep up the great work and target your weakness topics on your personalized roadmap!</p>
      `,
    });
    logger.info(`Weekly digest email sent to ${user.email}`);
    return true;
  } catch (error) {
    logger.error(`Failed to send email digest to ${user.email}: ${error.message}`);
    return false;
  }
};
