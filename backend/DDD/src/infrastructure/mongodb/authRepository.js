/**
 * MongoDB implementation of the AuthRepository port.
 */

import { randomUUID } from 'node:crypto';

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

const DUPLICATE_KEY = 11000;

/**
 * What: Store and authenticate users inside MongoDB.
 * How: Unique email index, hashed passwords, and database-bound JWTs.
 */
export class MongoAuthRepository extends AuthRepository {
  constructor({ collection, security, githubOAuth }) {
    super();
    this.collection = collection;
    this.security = security;
    this.githubOAuth = githubOAuth;
  }

  /** Create the indexes once at startup. */
  async init() {
    // Unique index selected Mongo database mein duplicate normalized email rokta hai.
    await this.collection.createIndex({ email: 1 }, { unique: true });
    // Sparse index provider-only/link records par stable subject unique rakhta hai.
    await this.collection.createIndex({ google_sub: 1 }, { unique: true, sparse: true });
    await this.collection.createIndex({ github_sub: 1 }, { unique: true, sparse: true });
    return this;
  }

  async signup(email, password, name) {
    const cleanEmail = new EmailAddress(email).value;
    PasswordPolicy.validateForSignup(password);
    const cleanName = new DisplayName(name).value;
    const uid = randomUUID();
    // Application UUID ko Mongo _id banane se identity three DBs mein same format rakhti hai.
    try {
      await this.collection.insertOne({
        _id: uid,
        email: cleanEmail,
        display_name: cleanName,
        password_hash: this.security.hashPassword(password),
      });
    } catch (error) {
      if (error?.code === DUPLICATE_KEY) {
        throw new ValidationException('This email is already registered in MongoDB.');
      }
      logError('Infrastructure', `MongoDB signup failed: ${error.message}`);
      throw new ValidationException('MongoDB signup failed.');
    }

    const token = this.security.createToken(uid, cleanEmail);
    logStep('Infrastructure', 'MongoDB user account created.', 'MongoDB user account ban gaya.');
    return userData(uid, cleanEmail, token);
  }

  async login(email, password) {
    const cleanEmail = new EmailAddress(email).value;
    const user = await this.collection.findOne({ email: cleanEmail });
    if (!user || !this.security.passwordMatches(password, user.password_hash)) {
      throw new ValidationException('Invalid MongoDB email or password.');
    }

    const uid = String(user._id);
    const token = this.security.createToken(uid, cleanEmail);
    logStep('Infrastructure', 'MongoDB authentication succeeded.', 'MongoDB authentication kamyab ho gayi.');
    return userData(uid, cleanEmail, token);
  }

  async loginWithGoogle(credential) {
    const profile = await this.security.verifyGoogleCredential(credential);
    let user;
    try {
      // Stable Google subject first; email fallback existing password account links.
      user = await this.collection.findOne({ google_sub: profile.subject })
        ?? await this.collection.findOne({ email: profile.email.value });

      if (!user) {
        user = {
          _id: randomUUID(),
          email: profile.email.value,
          display_name: profile.displayName.value,
          google_sub: profile.subject,
        };
        await this.collection.insertOne(user);
      } else if (GoogleAccountPolicy.shouldLink(user.google_sub, profile)) {
        await this.collection.updateOne({ _id: user._id }, { $set: { google_sub: profile.subject } });
      }
    } catch (error) {
      if (error instanceof ValidationException) throw error;
      if (error?.code === DUPLICATE_KEY) {
        throw new ValidationException('This Google account already exists in MongoDB.');
      }
      logError('Infrastructure', `MongoDB Google login failed: ${error.message}`);
      throw new ValidationException('MongoDB Google login failed.');
    }

    const uid = String(user._id);
    const email = String(user.email);
    logStep(
      'Infrastructure',
      'MongoDB Google authentication succeeded.',
      'MongoDB Google authentication kamyab ho gayi.',
    );
    return userData(uid, email, this.security.createToken(uid, email));
  }

  async loginWithGitHub(code) {
    const profile = await this.githubOAuth.verifyCode(code);
    let user;
    try {
      user = await this.collection.findOne({ github_sub: profile.subject })
        ?? await this.collection.findOne({ email: profile.email.value });

      if (!user) {
        user = {
          _id: randomUUID(),
          email: profile.email.value,
          display_name: profile.displayName.value,
          github_sub: profile.subject,
        };
        await this.collection.insertOne(user);
      } else if (GitHubAccountPolicy.shouldLink(user.github_sub, profile)) {
        await this.collection.updateOne({ _id: user._id }, { $set: { github_sub: profile.subject } });
      }
    } catch (error) {
      if (error instanceof ValidationException) throw error;
      if (error?.code === DUPLICATE_KEY) {
        throw new ValidationException('This GitHub account already exists in MongoDB.');
      }
      logError('Infrastructure', `MongoDB GitHub login failed: ${error.message}`);
      throw new ValidationException('MongoDB GitHub login failed.');
    }

    const uid = String(user._id);
    const email = String(user.email);
    logStep(
      'Infrastructure',
      'MongoDB GitHub authentication succeeded.',
      'MongoDB GitHub authentication kamyab ho gayi.',
    );
    return userData(uid, email, this.security.createToken(uid, email));
  }

  async authenticate(token) {
    const { uid, email } = this.security.readToken(token);
    // UID aur email dono match karna stale/deleted account reuse ko avoid karta hai.
    const user = await this.collection.findOne({ _id: uid, email });
    if (!user) {
      throw new ValidationException('MongoDB user no longer exists.');
    }
    return userData(uid, email, token);
  }
}
