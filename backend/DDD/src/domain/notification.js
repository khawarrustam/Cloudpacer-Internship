/**
 * Database and provider-independent email notification contract.
 */

import { EmailAddress } from './auth.js';

/** A validated transactional email requested by an application use case. */
export class EmailMessage {
  constructor({ recipient, subject, html, text, idempotencyKey }) {
    const cleanSubject = String(subject ?? '').trim();
    const cleanKey = String(idempotencyKey ?? '').trim();
    if (!cleanSubject) {
      throw new Error('Email subject cannot be empty.');
    }
    if (!cleanKey || cleanKey.length > 256) {
      throw new Error('Email idempotency key must be 1 to 256 characters.');
    }
    this.recipient = new EmailAddress(recipient).value;
    this.subject = cleanSubject;
    this.html = html;
    this.text = text;
    this.idempotencyKey = cleanKey;
    Object.freeze(this);
  }
}

/** Outgoing port implemented by an email provider such as Resend. */
export class EmailSender {
  /** Send one email and resolve to the provider's message ID. */
  async send(_message) {
    throw new Error('Not implemented');
  }
}
