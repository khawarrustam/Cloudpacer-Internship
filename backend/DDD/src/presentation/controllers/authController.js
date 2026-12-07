/**
 * Presentation controllers for authentication requests.
 * Each one: validate HTTP input → call the use case → map errors to HTTP.
 */

import {
  githubLoginInput,
  googleLoginInput,
  loginInput,
  signupInput,
} from '../../application/dto.js';
import { ValidationException } from '../../domain/auth.js';
import { logStep } from '../../logging.js';
import { HttpError } from '../httpError.js';
import {
  authResponse,
  GitHubLoginRequest,
  GoogleLoginRequest,
  LoginRequest,
  parseBody,
  SignupRequest,
} from '../schemas.js';

/** Run a use case and translate a ValidationException to the given status. */
async function translate(status, action) {
  try {
    return await action();
  } catch (error) {
    if (error instanceof ValidationException) {
      throw new HttpError(status, error.message);
    }
    throw error;
  }
}

export function createAuthController(authService) {
  return {
    async signup(req, res) {
      const body = parseBody(SignupRequest, req.body);
      logStep('Presentation', 'Signup request received.', 'Signup request mil gayi.');
      const result = await translate(400, () => authService.signup(signupInput({
        email: body.email,
        password: body.password,
        displayName: body.display_name,
      })));
      res.status(201).json(authResponse(result, 'User created successfully'));
    },

    async login(req, res) {
      const body = parseBody(LoginRequest, req.body);
      logStep('Presentation', 'Login request received.', 'Login request mil gayi.');
      const result = await translate(401, () => authService.login(loginInput(body)));
      res.json(authResponse(result, 'Login successful'));
    },

    async google(req, res) {
      const body = parseBody(GoogleLoginRequest, req.body);
      logStep('Presentation', 'Google login request received.', 'Google login request mil gayi.');
      const result = await translate(401, () => authService.loginWithGoogle(googleLoginInput(body.credential)));
      res.json(authResponse(result, 'Google login successful'));
    },

    async github(req, res) {
      const body = parseBody(GitHubLoginRequest, req.body);
      logStep('Presentation', 'GitHub login request received.', 'GitHub login request mil gayi.');
      const result = await translate(401, () => authService.loginWithGitHub(githubLoginInput(body.code)));
      res.json(authResponse(result, 'GitHub login successful'));
    },
  };
}
