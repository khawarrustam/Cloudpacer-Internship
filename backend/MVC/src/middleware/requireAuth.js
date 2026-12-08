/**
 * =============================================================================
 * MIDDLEWARE — requireAuth: only logged-in users may use /todos
 * =============================================================================
 * 1. Reads `Authorization: Bearer <token>` (frontend adds it in api/client.js).
 * 2. Verifies the JWT and checks the user still exists (userModel.findUserForToken).
 * 3. Sets `req.user = { uid, email }`. Controllers use req.user.uid as the
 *    todo owner; the owner is NEVER read from the request body.
 * Any problem → 401, which makes the frontend log the user out.
 * =============================================================================
 */

import { InvalidTokenError } from '../helpers/security.js';
import { AuthError, findUserForToken } from '../models/userModel.js';
import { HttpError } from '../views/httpError.js';

export async function requireAuth(req, _res, next) {
  const [scheme, token] = (req.get('authorization') ?? '').split(' ');
  if (scheme?.toLowerCase() !== 'bearer' || !token) {
    throw new HttpError(401, 'Not authenticated');
  }

  try {
    req.user = await findUserForToken(token);
  } catch (error) {
    if (error instanceof InvalidTokenError || error instanceof AuthError) {
      throw new HttpError(401, error.message);
    }
    throw error;
  }
  next();
}
