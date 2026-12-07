/**
 * Turn every error into the `{ "detail": "..." }` JSON shape the frontend reads.
 */

import { logError } from '../../logging.js';
import { HttpError } from '../httpError.js';

// Express recognises an error handler by its four parameters.
// eslint-disable-next-line no-unused-vars
export function errorHandler(error, _req, res, _next) {
  if (error instanceof HttpError) {
    return res.status(error.status).json({ detail: error.detail });
  }
  if (error?.type === 'entity.parse.failed') {
    return res.status(422).json({ detail: 'Request body must be valid JSON.' });
  }
  logError('Server', error?.stack ?? String(error));
  return res.status(500).json({ detail: 'Internal Server Error' });
}
