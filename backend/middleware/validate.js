import { ApiError } from '../utils/ApiError.js';

/**
 * Zod validation middleware.
 * Usage: validate({ body: schema, query: schema, params: schema })
 */
export function validate(schemas) {
  return (req, res, next) => {
    try {
      if (schemas.body) req.body = schemas.body.parse(req.body);
      if (schemas.query) req.query = schemas.query.parse(req.query);
      if (schemas.params) req.params = schemas.params.parse(req.params);
      next();
    } catch (err) {
      return next(new ApiError(400, 'Validation error', err.errors ?? err));
    }
  };
}
