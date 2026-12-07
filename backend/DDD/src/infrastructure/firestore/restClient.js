/**
 * A tiny authorized HTTP client for the Firestore REST API.
 * (The Python version used google-auth's AuthorizedSession for the same job.)
 */

import { GoogleAuth } from 'google-auth-library';

export class HttpStatusError extends Error {
  constructor(response, body) {
    super(`Firestore responded with HTTP ${response.status}: ${body.slice(0, 300)}`);
    this.status = response.status;
  }
}

export class FirestoreRestClient {
  constructor({ credentialFile }) {
    this.auth = new GoogleAuth({
      keyFile: credentialFile,
      scopes: ['https://www.googleapis.com/auth/datastore'],
    });
  }

  /** The Google Cloud project ID read from the service-account key file. */
  async projectId() {
    return this.auth.getProjectId();
  }

  /**
   * Send one authorized request. Resolves to the fetch Response, so callers
   * can check `status` (for example 404) before reading the body.
   */
  async request(method, url, { json, params } = {}) {
    const target = new URL(url);
    Object.entries(params ?? {}).forEach(([key, value]) => target.searchParams.set(key, value));
    const token = await this.auth.getAccessToken();
    return fetch(target, {
      method,
      headers: {
        Authorization: `Bearer ${token}`,
        ...(json === undefined ? {} : { 'Content-Type': 'application/json' }),
      },
      body: json === undefined ? undefined : JSON.stringify(json),
      signal: AbortSignal.timeout(15_000),
    });
  }
}

/** Throw a readable error for any non-2xx response. */
export async function raiseForStatus(response) {
  if (!response.ok) {
    throw new HttpStatusError(response, await response.text());
  }
  return response;
}
