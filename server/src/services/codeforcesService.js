import axios from 'axios';
import logger from '../utils/logger.js';

const CF_BASE_URL = 'https://codeforces.com/api';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const fetchWithRetry = async (url, retries = 3, backoff = 1000) => {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const response = await axios.get(url, { timeout: 20000 });
      if (response.data && response.data.status === 'OK') {
        return response.data.result;
      }
      if (response.data && response.data.status === 'FAILED') {
        throw new Error(response.data.comment || 'Codeforces API error');
      }
      return response.data;
    } catch (error) {
      logger.warn(`CF API call failed (attempt ${attempt}/${retries}): ${url} - ${error.message}`);
      if (attempt === retries) throw error;
      await sleep(backoff * Math.pow(2, attempt - 1));
    }
  }
};

export const getUserInfo = async (handle) => {
  const result = await fetchWithRetry(`${CF_BASE_URL}/user.info?handles=${encodeURIComponent(handle)}`);
  return result[0];
};

export const getUserRating = async (handle) => {
  try {
    return await fetchWithRetry(`${CF_BASE_URL}/user.rating?handle=${encodeURIComponent(handle)}`);
  } catch (error) {
    logger.warn(`Could not fetch rating history for handle ${handle}: ${error.message}`);
    return [];
  }
};

export const getUserStatus = async (handle, from = 1, count = 10000) => {
  return await fetchWithRetry(`${CF_BASE_URL}/user.status?handle=${encodeURIComponent(handle)}&from=${from}&count=${count}`);
};

let cachedProblemset = null;
let lastProblemsetFetch = 0;

export const getProblemset = async () => {
  const now = Date.now();
  if (cachedProblemset && now - lastProblemsetFetch < 24 * 60 * 60 * 1000) {
    return cachedProblemset;
  }
  try {
    const data = await fetchWithRetry(`${CF_BASE_URL}/problemset.problems`);
    cachedProblemset = data;
    lastProblemsetFetch = now;
    return data;
  } catch (error) {
    if (cachedProblemset) return cachedProblemset;
    throw error;
  }
};
