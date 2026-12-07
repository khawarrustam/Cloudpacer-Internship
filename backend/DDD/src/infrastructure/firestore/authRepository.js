/**
 * Firestore implementation of the AuthRepository port.
 */

import { createHash, randomUUID } from 'node:crypto';

import {
  AuthRepository,
  DisplayName,
  EmailAddress,
  GitHubAccountPolicy,
  GoogleAccountPolicy,
  PasswordPolicy,
  userData,
  ValidationException,
} from '../../domain/auth.js';
import { logError, logStep } from '../../logging.js';
import { raiseForStatus } from './restClient.js';

/** Convert simple user values into Firestore REST fields. */
function toDocument(user) {
  return {
    fields: Object.fromEntries(
      Object.entries(user).map(([key, value]) => [key, { stringValue: String(value) }]),
    ),
  };
}

/** Convert Firestore REST user fields into simple values. */
function fromDocument(document) {
  return Object.fromEntries(
    Object.entries(document.fields ?? {}).map(([key, value]) => [key, value.stringValue ?? '']),
  );
}

/**
 * What: Store and authenticate users inside Firestore.
 * How: An email-derived document key, hashed password, and JWT.
 */
export class FirestoreAuthRepository extends AuthRepository {
  constructor({ client, documentsUrl, collectionId, security, githubOAuth }) {
    super();
    this.client = client;
    this.usersUrl = `${documentsUrl}/${encodeURIComponent(collectionId)}`;
    // runQuery provider subject lookup deta hai; email identity key nahi banti.
    this.runQueryUrl = `${documentsUrl}:runQuery`;
    this.collectionId = collectionId;
    this.security = security;
    this.githubOAuth = githubOAuth;
  }

  async signup(email, password, name) {
    // Domain values har database mein same email/password/name rules lagati hain.
    const cleanEmail = new EmailAddress(email).value;
    PasswordPolicy.validateForSignup(password);
    const cleanName = new DisplayName(name).value;
    let uid;
    try {
      if (await this.#findUser(cleanEmail)) {
        throw new ValidationException('This email is already registered in Firestore.');
      }
      uid = randomUUID();
      // Plain password kabhi document mein nahi jata; sirf salt:hash save hota hai.
      await this.#saveUser({
        uid,
        email: cleanEmail,
        display_name: cleanName,
        password_hash: this.security.hashPassword(password),
      });
    } catch (error) {
      if (error instanceof ValidationException) throw error;
      logError('Infrastructure', `Firestore signup failed: ${error.message}`);
      throw new ValidationException('Firestore signup failed.');
    }

    const token = this.security.createToken(uid, cleanEmail);
    logStep('Infrastructure', 'Firestore user account created.', 'Firestore user account ban gaya.');
    return userData(uid, cleanEmail, token);
  }

  async login(email, password) {
    const cleanEmail = new EmailAddress(email).value;
    let user;
    try {
      user = await this.#findUser(cleanEmail);
    } catch (error) {
      logError('Infrastructure', `Firestore login failed: ${error.message}`);
      throw new ValidationException('Firestore login failed.');
    }

    if (!user || !this.security.passwordMatches(password, user.password_hash)) {
      throw new ValidationException('Invalid Firestore email or password.');
    }

    logStep('Infrastructure', 'Firestore authentication succeeded.', 'Firestore authentication kamyab ho gayi.');
    return userData(user.uid, user.email, this.security.createToken(user.uid, user.email));
  }

  async loginWithGoogle(credential) {
    const profile = await this.security.verifyGoogleCredential(credential);
    const user = await this.#findOrCreateProviderUser({
      field: 'google_sub',
      profile,
      shouldLink: (saved) => GoogleAccountPolicy.shouldLink(saved, profile),
      providerName: 'Google',
    });
    logStep(
      'Infrastructure',
      'Firestore Google authentication succeeded.',
      'Firestore Google authentication kamyab ho gayi.',
    );
    return userData(user.uid, user.email, this.security.createToken(user.uid, user.email));
  }

  async loginWithGitHub(code) {
    const profile = await this.githubOAuth.verifyCode(code);
    const user = await this.#findOrCreateProviderUser({
      field: 'github_sub',
      profile,
      shouldLink: (saved) => GitHubAccountPolicy.shouldLink(saved, profile),
      providerName: 'GitHub',
    });
    logStep(
      'Infrastructure',
      'Firestore GitHub authentication succeeded.',
      'Firestore GitHub authentication kamyab ho gayi.',
    );
    return userData(user.uid, user.email, this.security.createToken(user.uid, user.email));
  }

  async authenticate(token) {
    const { uid, email } = this.security.readToken(token);
    let user;
    try {
      user = await this.#findUser(email);
    } catch (error) {
      logError('Infrastructure', `Firestore token check failed: ${error.message}`);
      throw new ValidationException('Firestore session check failed.');
    }
    // Valid JWT ke baad live DB check deleted/replaced user ko reject karta hai.
    if (!user || user.uid !== uid) {
      throw new ValidationException('Firestore user no longer exists.');
    }
    return userData(uid, email, token);
  }

  /** Shared Google/GitHub find-or-create-or-link flow. */
  async #findOrCreateProviderUser({ field, profile, shouldLink, providerName }) {
    try {
      // Stable provider subject first; email may change during account lifetime.
      let user = await this.#findProviderUser(field, profile.subject)
        ?? await this.#findUser(profile.email.value);

      if (!user) {
        user = {
          uid: randomUUID(),
          email: profile.email.value,
          display_name: profile.displayName.value,
          [field]: profile.subject,
        };
      } else if (shouldLink(user[field])) {
        user[field] = profile.subject;
      }
      await this.#saveUser(user);
      return user;
    } catch (error) {
      if (error instanceof ValidationException) throw error;
      logError('Infrastructure', `Firestore ${providerName} login failed: ${error.message}`);
      throw new ValidationException(`Firestore ${providerName} login failed.`);
    }
  }

  async #saveUser(user) {
    await raiseForStatus(
      await this.client.request('PATCH', this.#userUrl(user.email), { json: toDocument(user) }),
    );
  }

  async #findUser(email) {
    const response = await this.client.request('GET', this.#userUrl(email));
    if (response.status === 404) {
      return null;
    }
    await raiseForStatus(response);
    return fromDocument(await response.json());
  }

  async #findProviderUser(fieldName, subject) {
    const query = {
      structuredQuery: {
        from: [{ collectionId: this.collectionId }],
        where: {
          fieldFilter: {
            field: { fieldPath: fieldName },
            op: 'EQUAL',
            value: { stringValue: subject },
          },
        },
        limit: 1,
      },
    };
    const response = await raiseForStatus(
      await this.client.request('POST', this.runQueryUrl, { json: query }),
    );
    for (const result of await response.json()) {
      if (result.document) {
        return fromDocument(result.document);
      }
    }
    return null;
  }

  /** A private, stable document URL for a normalized email. */
  #userUrl(email) {
    // Deterministic hash direct lookup deta hai; raw email document path mein nahi jati.
    const emailKey = createHash('sha256').update(email, 'utf8').digest('hex');
    return `${this.usersUrl}/${emailKey}`;
  }
}
