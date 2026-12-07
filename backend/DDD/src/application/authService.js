/**
 * Authentication application use cases.
 */

import { logStep } from '../logging.js';
import { authOutput } from './dto.js';

/**
 * What: Coordinate signup, password/provider login, and token authentication.
 * When: Presentation controllers need an authentication use case.
 * How: Delegate persistence/security work through the AuthRepository port.
 */
export class AuthService {
  constructor(repository) {
    this.repository = repository;
  }

  /** Create a selected-database user and return safe auth output. */
  async signup(data) {
    // Service database ka naam nahi jaanti; injected repository correct
    // adapter mein hashing, storage aur token creation complete karti hai.
    const user = await this.repository.signup(data.email, data.password, data.displayName);
    logStep('Application', 'Signup completed.', 'Signup mukammal ho gaya.');
    return authOutput(user.uid, user.email, user.token);
  }

  /** Verify selected-database credentials and return a standard JWT. */
  async login(data) {
    const user = await this.repository.login(data.email, data.password);
    logStep('Application', 'Login completed.', 'Login mukammal ho gaya.');
    return authOutput(user.uid, user.email, user.token);
  }

  /** Verify Google and return the selected-database user's JWT. */
  async loginWithGoogle(data) {
    const user = await this.repository.loginWithGoogle(data.credential);
    logStep('Application', 'Google login completed.', 'Google login mukammal ho gaya.');
    return authOutput(user.uid, user.email, user.token);
  }

  /** Exchange a GitHub OAuth code and return the local database user's JWT. */
  async loginWithGitHub(data) {
    const user = await this.repository.loginWithGitHub(data.code);
    logStep('Application', 'GitHub login completed.', 'GitHub login mukammal ho gaya.');
    return authOutput(user.uid, user.email, user.token);
  }

  /** Verify a token against the currently selected database. */
  async authenticate(token) {
    // Repository token ke sath database user existence bhi confirm karti hai.
    const user = await this.repository.authenticate(token);
    return authOutput(user.uid, user.email, user.token);
  }
}
