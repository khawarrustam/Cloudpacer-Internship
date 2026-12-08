/**
 * VIEW LAYER — Auth request & response shapes (MVC Pattern).
 * The JSON matches what the React app expects in features/auth/authSlice.js.
 */

import { z } from 'zod';

export const SignupRequest = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  // Max 100 matches the users.display_name VARCHAR(100) column, so a long
  // name is a clean 422 here instead of a database error (500).
  display_name: z.string().trim().max(100).default('User'),
});

export const LoginRequest = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export const GoogleLoginRequest = z.object({
  credential: z.string().min(20),
});

export const GitHubLoginRequest = z.object({
  code: z.string().min(5).max(500),
});

export function authResponse({ uid, email, token }, message) {
  return { uid, email, token, message };
}
