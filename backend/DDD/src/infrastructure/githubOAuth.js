/**
 * GitHub OAuth code exchange and verified-profile adapter.
 */

import { GitHubIdentity, ValidationException } from '../domain/auth.js';

const TOKEN_URL = 'https://github.com/login/oauth/access_token';
const USER_URL = 'https://api.github.com/user';
const EMAILS_URL = 'https://api.github.com/user/emails';
const TIMEOUT_MS = 10_000;

/** Prefer the verified primary email, then any verified email. */
function verifiedEmail(emails) {
  if (!Array.isArray(emails)) {
    throw new ValidationException('GitHub account email could not be verified.');
  }
  const verified = emails.filter((item) => item && typeof item === 'object' && item.verified === true);
  const selected = verified.find((item) => item.primary === true) ?? verified[0];
  const email = selected?.email;
  if (typeof email !== 'string' || !email) {
    throw new ValidationException('GitHub account email could not be verified.');
  }
  return email;
}

async function fetchJson(url, options) {
  const response = await fetch(url, { ...options, signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!response.ok) {
    throw new Error(`GitHub responded with HTTP ${response.status}`);
  }
  return response.json();
}

/**
 * What: Turn a short-lived GitHub OAuth code into a trusted identity.
 * How: Exchange the code server-side, then read profile and verified email.
 */
export class GitHubOAuthClient {
  constructor({ clientId, clientSecret, redirectUri }) {
    this.clientId = clientId.trim();
    this.clientSecret = clientSecret.trim();
    this.redirectUri = redirectUri.trim();
  }

  /** Exchange one code and return GitHub's stable ID and verified email. */
  async verifyCode(code) {
    this.#validateConfiguration();
    const cleanCode = String(code ?? '').trim();
    if (!cleanCode) {
      throw new ValidationException('GitHub did not return a login code.');
    }

    let profile;
    let email;
    try {
      const tokenData = await fetchJson(TOKEN_URL, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: new URLSearchParams({
          client_id: this.clientId,
          client_secret: this.clientSecret,
          code: cleanCode,
          redirect_uri: this.redirectUri,
        }),
      });
      if (!tokenData || typeof tokenData !== 'object') {
        throw new ValidationException('GitHub returned an invalid token response.');
      }
      if (!tokenData.access_token) {
        throw new ValidationException('GitHub login code is invalid or expired. Please try again.');
      }

      const headers = {
        Accept: 'application/vnd.github+json',
        Authorization: `Bearer ${tokenData.access_token}`,
        'X-GitHub-Api-Version': '2026-03-10',
        'User-Agent': 'TodoFlow',
      };
      profile = await fetchJson(USER_URL, { headers });
      if (!profile || typeof profile !== 'object' || Array.isArray(profile)) {
        throw new ValidationException('GitHub returned an invalid user profile.');
      }
      email = verifiedEmail(await fetchJson(EMAILS_URL, { headers }));
    } catch (error) {
      if (error instanceof ValidationException) {
        throw error;
      }
      throw new ValidationException('GitHub login is temporarily unavailable.');
    }

    // Numeric GitHub user ID stable hai; username future mein change ho sakta hai.
    return GitHubIdentity.create({
      subject: String(profile.id ?? ''),
      email,
      displayName: String(profile.name || profile.login || ''),
    });
  }

  /** Fail clearly before making an incomplete OAuth request. */
  #validateConfiguration() {
    const values = [this.clientId, this.clientSecret, this.redirectUri];
    if (values.some((value) => !value || value.startsWith('replace-with-'))) {
      throw new ValidationException('GitHub login is not configured. Add GitHub OAuth settings.');
    }
  }
}
