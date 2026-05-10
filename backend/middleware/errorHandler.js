import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';

export function errorHandler(err, req, res, next) {
  const statusCode = err instanceof ApiError ? err.statusCode : 500;
  const payload = {
    message: err.message || 'Internal Server Error'
  };

  if (err instanceof ApiError && err.details) {
    payload.details = err.details;
  }

  if (!env.isProd) {
    payload.stack = err.stack;
  }

  res.status(statusCode).json(payload);
}
