/**
 * VIEW LAYER — Auth request & response shapes (MVC Pattern).
 */

import { z } from 'zod';

export const SignupRequest = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  display_name: z.string().default('User'),
});

export function authResponse({ uid, email, token, message }) {
  return { uid, email, message, token: token ?? null };
}
