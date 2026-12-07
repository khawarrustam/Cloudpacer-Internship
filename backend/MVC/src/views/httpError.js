/**
 * An HTTP error with a status code and a client-safe `detail` message.
 * The error handler in `server.js` turns it into `{ "detail": "..." }`.
 */
export class HttpError extends Error {
  constructor(status, detail) {
    super(detail);
    this.status = status;
    this.detail = detail;
  }
}

/**
 * Validate `req.body` with a Zod schema. A failed check becomes HTTP 422,
 * matching the status FastAPI used for request validation errors.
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
