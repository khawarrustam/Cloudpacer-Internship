/**
 * An HTTP error with a status code and a client-safe `detail` message.
 * Only the presentation layer creates these; domain errors are translated
 * into them by the controllers.
 */
export class HttpError extends Error {
  constructor(status, detail) {
    super(detail);
    this.status = status;
    this.detail = detail;
  }
}
