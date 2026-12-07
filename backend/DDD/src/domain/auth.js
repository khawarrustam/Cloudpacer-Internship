/**
 * Authentication business rules, data, and persistence contract.
 * Nothing here knows about Express, HTTP, or any database driver.
 */

/** A safe authentication/input error that may be returned by the API. */
export class ValidationException extends Error {
  constructor(message) {
    super(message);
    this.name = this.constructor.name;
  }
}

/** Raised when an email cannot represent a valid account identity. */
export class InvalidEmailError extends ValidationException {}

/** Raised when a new password breaks the signup password policy. */
export class WeakPasswordError extends ValidationException {}

/** Raised when an email is already linked to another Google account. */
export class GoogleAccountConflictError extends ValidationException {}

/** Raised when an email is already linked to another GitHub account. */
export class GitHubAccountConflictError extends ValidationException {}

/** Raised when a third-party email cannot be linked automatically. */
export class PasswordLoginRequiredError extends ValidationException {}

/**
 * What: Keep every authentication email normalized and valid.
 * How: Trim, lowercase, and require exactly one valid `@` split.
 */
export class EmailAddress {
  constructor(value) {
    // Domain bhi validation karta hai taa-ke HTTP ke ilawa kisi aur entry
    // point se anay wali invalid email account state mein enter na kar sakay.
    const cleanEmail = String(value ?? '').trim().toLowerCase();
    const at = cleanEmail.indexOf('@');
    const localPart = at === -1 ? '' : cleanEmail.slice(0, at);
    const domainPart = at === -1 ? '' : cleanEmail.slice(at + 1);
    if (at === -1 || !localPart || !domainPart || domainPart.includes('@') || /\s/.test(cleanEmail)) {
      throw new InvalidEmailError('Enter a valid email address.');
    }
    this.value = cleanEmail;
    Object.freeze(this);
  }
}

/** Keep a clean display name and provide a safe default. */
export class DisplayName {
  constructor(value) {
    this.value = String(value ?? '').trim() || 'User';
    Object.freeze(this);
  }
}

/** The shared password rule, independent of Express and databases. */
export class PasswordPolicy {
  static MIN_LENGTH = 6;

  static validateForSignup(password) {
    if (typeof password !== 'string' || password.length < PasswordPolicy.MIN_LENGTH) {
      throw new WeakPasswordError(
        `Password must have at least ${PasswordPolicy.MIN_LENGTH} characters.`,
      );
    }
  }
}

/** Trusted Google identity expressed as domain-friendly values. */
export class GoogleIdentity {
  constructor({ subject, email, displayName, hasGoogleHostedDomain }) {
    this.subject = subject;
    this.email = email;
    this.displayName = displayName;
    this.hasGoogleHostedDomain = hasGoogleHostedDomain;
    Object.freeze(this);
  }

  /** Build a valid identity after infrastructure verifies Google's token. */
  static create({ subject, email, displayName, hasGoogleHostedDomain }) {
    const cleanSubject = String(subject ?? '').trim();
    if (!cleanSubject) {
      throw new ValidationException('Google account identity is missing.');
    }
    const cleanEmail = new EmailAddress(email);
    // Google name optional ho sakta hai; email prefix readable fallback hai.
    const fallbackName = cleanEmail.value.split('@')[0];
    return new GoogleIdentity({
      subject: cleanSubject,
      email: cleanEmail,
      displayName: new DisplayName(displayName || fallbackName),
      hasGoogleHostedDomain: Boolean(hasGoogleHostedDomain),
    });
  }

  /** Allow safe auto-linking only when Google controls the email identity. */
  get canLinkExistingPasswordAccount() {
    return this.email.value.endsWith('@gmail.com') || this.hasGoogleHostedDomain;
  }
}

/** Decide whether a verified Google identity may use an existing account. */
export class GoogleAccountPolicy {
  /** Validate account ownership and report whether a new link is needed. */
  static shouldLink(savedGoogleSubject, identity) {
    // Different Google subject ko same email account lena allow nahi karte.
    if (savedGoogleSubject) {
      if (savedGoogleSubject !== identity.subject) {
        throw new GoogleAccountConflictError('This email belongs to another Google account.');
      }
      return false;
    }
    // Gmail/Workspace mein Google email authority prove karta hai. Doosray
    // providers ke existing password accounts ko silently link nahi karte.
    if (!identity.canLinkExistingPasswordAccount) {
      throw new PasswordLoginRequiredError(
        'Use your password for this non-Google-managed email account.',
      );
    }
    return true;
  }
}

/** Verified GitHub identity expressed without OAuth/HTTP details. */
export class GitHubIdentity {
  constructor({ subject, email, displayName }) {
    this.subject = subject;
    this.email = email;
    this.displayName = displayName;
    Object.freeze(this);
  }

  static create({ subject, email, displayName }) {
    const cleanSubject = String(subject ?? '').trim();
    if (!cleanSubject) {
      throw new ValidationException('GitHub account identity is missing.');
    }
    const cleanEmail = new EmailAddress(email);
    const fallbackName = cleanEmail.value.split('@')[0];
    return new GitHubIdentity({
      subject: cleanSubject,
      email: cleanEmail,
      displayName: new DisplayName(displayName || fallbackName),
    });
  }
}

/** Protect an existing local account from a different GitHub identity. */
export class GitHubAccountPolicy {
  static shouldLink(savedGitHubSubject, identity) {
    if (savedGitHubSubject) {
      if (savedGitHubSubject !== identity.subject) {
        throw new GitHubAccountConflictError('This email belongs to another GitHub account.');
      }
      return false;
    }
    // GitHub client sirf verified account email accept karta hai, isliye
    // same selected database user ke sath provider safely link ho sakta hai.
    return true;
  }
}

/** Database-independent authenticated user returned by repositories. */
export function userData(uid, email, token) {
  return Object.freeze({ uid, email, token });
}

/**
 * What: Storage-independent authentication operations (a "port").
 * How: Each selected database provides its own concrete subclass.
 * All methods are async and resolve to `userData(...)`.
 */
export class AuthRepository {
  async signup(_email, _password, _name) {
    throw new Error('Not implemented');
  }

  async login(_email, _password) {
    throw new Error('Not implemented');
  }

  async loginWithGoogle(_credential) {
    throw new Error('Not implemented');
  }

  async loginWithGitHub(_code) {
    throw new Error('Not implemented');
  }

  async authenticate(_token) {
    throw new Error('Not implemented');
  }
}
