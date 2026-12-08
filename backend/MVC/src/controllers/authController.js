/**
 * =============================================================================
 * CONTROLLER LAYER — Auth routes (MVC Pattern)
 * =============================================================================
 * Mounted in `server.js` with `app.use('/auth', authRouter)`.
 *   POST /auth/signup  → 201 { uid, email, token, message }
 *   POST /auth/login   → 200 { uid, email, token, message }
 *   POST /auth/google  → 200 (Google ID token from the browser)
 *   POST /auth/github  → 200 (GitHub OAuth code from the callback page)
 * Status codes: 422 bad body (View), 400 signup problem, 401 login failed.
 * =============================================================================
 */

import { Router } from 'express';

import {
  AuthError,
  login,
  loginWithGitHub,
  loginWithGoogle,
  signup,
  SignupError,
} from '../models/userModel.js';
import {
  authResponse,
  GitHubLoginRequest,
  GoogleLoginRequest,
  LoginRequest,
  SignupRequest,
} from '../views/authViews.js';
import { HttpError, parseBody } from '../views/httpError.js';

const router = Router();

function logAuth(route, detail) {
  console.log(`\n🔐 [MVC] ${route}  ${detail}`);
}

/** Run a model call and translate its known errors into HTTP errors. */
async function translate(action) {
  try {
    return await action();
  } catch (error) {
    if (error instanceof SignupError) throw new HttpError(400, error.message);
    if (error instanceof AuthError) throw new HttpError(401, error.message);
    throw error;
  }
}

router.post('/signup', async (req, res) => {
  const body = parseBody(SignupRequest, req.body);
  logAuth('POST /auth/signup', '→ userModel.signup() → INSERT INTO users');
  const result = await translate(() => signup({
    email: body.email,
    password: body.password,
    displayName: body.display_name,
  }));
  console.log(`   ✅ user created: ${result.uid}`);
  res.status(201).json(authResponse(result, 'User created successfully'));
});

router.post('/login', async (req, res) => {
  const body = parseBody(LoginRequest, req.body);
  logAuth('POST /auth/login', '→ userModel.login() → SELECT ... FROM users WHERE email = ?');
  const result = await translate(() => login(body));
  console.log(`   ✅ login ok: ${result.uid}`);
  res.json(authResponse(result, 'Login successful'));
});

router.post('/google', async (req, res) => {
  const body = parseBody(GoogleLoginRequest, req.body);
  logAuth('POST /auth/google', '→ verify Google ID token → find or create user');
  const result = await translate(() => loginWithGoogle(body.credential));
  res.json(authResponse(result, 'Google login successful'));
});

router.post('/github', async (req, res) => {
  const body = parseBody(GitHubLoginRequest, req.body);
  logAuth('POST /auth/github', '→ exchange GitHub code → find or create user');
  const result = await translate(() => loginWithGitHub(body.code));
  res.json(authResponse(result, 'GitHub login successful'));
});

export default router;
