import { AppError } from './errorHandler.js';

export const validateRequest = (schema) => (req, _res, next) => {
  try {
    const parsed = schema.parse({
      body: req.body,
      query: req.query,
      params: req.params,
    });
    req.body = parsed.body || req.body;
    req.query = parsed.query || req.query;
    req.params = parsed.params || req.params;
    next();
  } catch (error) {
    const message = error.errors ? error.errors.map((e) => `${e.path.join('.')}: ${e.message}`).join(', ') : error.message;
    next(new AppError(message, 400, 'VALIDATION_ERROR'));
  }
};
