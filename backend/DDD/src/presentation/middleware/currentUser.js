/**
 * Express middleware that verifies the Bearer token and attaches the user.
 * (In FastAPI this was the `current_user` dependency.)
 */

import { ValidationException } from '../../domain/auth.js';
import { logError, logStep } from '../../logging.js';
import { HttpError } from '../httpError.js';

/**
 * What: Verify `Authorization: Bearer <token>` and set `req.user`.
 * When: Any protected todo endpoint receives a request.
 * How: Delegate token/user validation to the AuthService.
 */
export function currentUser(authService) {
  return async (req, _res, next) => {
    const header = req.get('authorization') ?? '';
    const [scheme, token] = header.split(' ');
    if (scheme?.toLowerCase() !== 'bearer' || !token) {
      throw new HttpError(401, 'Not authenticated');
    }

    try {
      // Owner UID request body se trust nahi hoti; verified token se milti hai.
      const result = await authService.authenticate(token);
      req.user = Object.freeze({ uid: result.uid, email: result.email });
      logStep('Auth', `Token is valid for ${req.user.email}.`, `${req.user.email} ka token valid hai.`);
    } catch (error) {
      if (error instanceof ValidationException) {
        // Expected auth problem ko safe user-facing 401 mein translate karte hain.
        logStep('Auth', 'Database session was rejected.', 'Database session reject ho gaya.');
        throw new HttpError(401, error.message);
      }
      // Unexpected detail terminal log mein jati hai; client ko generic message milta hai.
      logError('Auth', `Token verification failed: ${error.message}`);
      throw new HttpError(401, 'Authentication failed. Please log in again.');
    }
    next();
  };
}
