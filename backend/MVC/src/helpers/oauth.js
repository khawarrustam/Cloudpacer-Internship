/**
 * =============================================================================
 * HELPERS — Google and GitHub identity verification
 * =============================================================================
 * Frontend kabhi user ki identity "trust" nahi karta; server khud verify karta hai:
 * - Google: browser se aaya ID token google-auth-library se verify (signature,
 *   audience = our client id, expiry, verified email).
 * - GitHub: browser se aaya short-lived `code` server par client secret ke sath
 *   access token mein badla jata hai, phir verified email parhi jati hai.
 * Dono functions aik simple identity object return karte hain:
 *   { subject, email, displayName, hasGoogleHostedDomain? }
 * =============================================================================
 */

import { OAuth2Client } from 'google-auth-library';

import { isConfigured, settings } from '../config.js';

/** Safe, user-facing auth failure; the controller returns it as HTTP 401. */
export class AuthError extends Error {}

const googleClient = new OAuth2Client();

export async function verifyGoogleCredential(credential) {
  if (!isConfigured(settings.googleClientId)) {
    throw new AuthError('Google login is not configured. Add GOOGLE_CLIENT_ID.');
  }

  let claims;
  try {
    const ticket = await googleClient.verifyIdToken({ idToken: credential, audience: settings.googleClientId });
    claims = ticket.getPayload() ?? {};
  } catch {
    throw new AuthError('Invalid Google login. Please try again.');
  }

  if (!claims.sub || !claims.email || claims.email_verified !== true) {
    throw new AuthError('Google account email is not verified.');
  }
  return {
    subject: claims.sub,
    email: claims.email.toLowerCase(),
    displayName: claims.name || claims.email.split('@')[0],
    hasGoogleHostedDomain: Boolean(claims.hd),
  };
}

async function fetchJson(url, options) {
  const response = await fetch(url, { ...options, signal: AbortSignal.timeout(10_000) });
  if (!response.ok) {
    throw new Error(`GitHub responded with HTTP ${response.status}`);
  }
  return response.json();
}

export async function exchangeGitHubCode(code) {
  const { githubClientId, githubClientSecret, githubRedirectUri } = settings;
  if (![githubClientId, githubClientSecret, githubRedirectUri].every(isConfigured)) {
    throw new AuthError('GitHub login is not configured. Add GitHub OAuth settings.');
  }

  try {
    const token = await fetchJson('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: { Accept: 'application/json' },
      body: new URLSearchParams({
        client_id: githubClientId,
        client_secret: githubClientSecret,
        code,
        redirect_uri: githubRedirectUri,
      }),
    });
    if (!token.access_token) {
      throw new AuthError('GitHub login code is invalid or expired. Please try again.');
    }

    const headers = {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${token.access_token}`,
      'User-Agent': 'TodoFlow',
    };
    const profile = await fetchJson('https://api.github.com/user', { headers });
    const emails = await fetchJson('https://api.github.com/user/emails', { headers });

    // Only a VERIFIED email is accepted; prefer the primary one.
    const verified = (Array.isArray(emails) ? emails : []).filter((item) => item?.verified === true);
    const selected = verified.find((item) => item.primary) ?? verified[0];
    if (!selected?.email || !profile?.id) {
      throw new AuthError('GitHub account email could not be verified.');
    }
    return {
      subject: String(profile.id),
      email: selected.email.toLowerCase(),
      displayName: profile.name || profile.login || selected.email.split('@')[0],
    };
  } catch (error) {
    if (error instanceof AuthError) throw error;
    throw new AuthError('GitHub login is temporarily unavailable.');
  }
}
