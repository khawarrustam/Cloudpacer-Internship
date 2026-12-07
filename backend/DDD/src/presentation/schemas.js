/**
 * HTTP request schemas and response shapes used only by Express routes.
 *
 * Yeh Zod schemas sirf HTTP JSON contract hain. Application layer apne plain
 * DTOs use karti hai taa-ke use cases Express/Zod se independent rahen.
 */

import { z } from 'zod';

import { HttpError } from './httpError.js';

// An ISO-8601 date-time string. Timezone presence is checked by the domain,
// which replies with a clear "Dates must include a timezone." message.
const isoDateTime = z
  .string()
  .refine((value) => !Number.isNaN(Date.parse(value)), { message: 'Invalid date-time' });

export const SignupRequest = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  display_name: z.string().default('User'),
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

export const CreateTodoRequest = z.object({
  title: z.string().min(3).max(120),
  // Client lowercase ya uppercase bhej sakta hai; domain canonical uppercase banata hai.
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'low', 'medium', 'high']).default('MEDIUM'),
  due_at: isoDateTime.nullable().default(null),
  reminder_option: z.enum(['NONE', '1_MINUTE', '1_HOUR', '1_DAY', '3_DAYS', 'CUSTOM']).default('NONE'),
  custom_reminder_at: isoDateTime.nullable().default(null),
});

/** The public JSON returned after signup or login. */
export function authResponse({ uid, email, token }, message) {
  return { uid, email, token, message };
}

/**
 * Validate a request body. A failed check becomes HTTP 422 with a readable
 * `detail` string (FastAPI also used 422 for validation errors).
 */
export function parseBody(schema, body) {
  const result = schema.safeParse(body ?? {});
  if (!result.success) {
    const issue = result.error.issues[0];
    const field = issue.path.join('.') || 'body';
    throw new HttpError(422, `${field}: ${issue.message}`);
  }
  return result.data;
}
