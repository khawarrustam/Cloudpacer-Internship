/**
 * Resend implementation of the domain EmailSender port.
 */

import { Resend } from 'resend';

import { EmailSender } from '../domain/notification.js';

/**
 * What: Send transactional reminder emails through Resend.
 * How: One API key and a stable idempotency key for safe retries.
 */
export class ResendEmailSender extends EmailSender {
  constructor({ apiKey, sender }) {
    super();
    const cleanKey = apiKey.trim();
    const cleanSender = sender.trim();
    if (!cleanKey || cleanKey.startsWith('replace-with-')) {
      throw new Error('Add RESEND_API_KEY before starting the API.');
    }
    if (!cleanSender) {
      throw new Error('Add REMINDER_EMAIL_FROM before starting the API.');
    }
    this.client = new Resend(cleanKey);
    this.sender = cleanSender;
  }

  /** Send one reminder and resolve to Resend's email ID. */
  async send(message) {
    const { data, error } = await this.client.emails.send(
      {
        from: this.sender,
        to: [message.recipient],
        subject: message.subject,
        html: message.html,
        text: message.text,
      },
      // Stable key same reminder ki safe retry ko duplicate email se bachati hai.
      { idempotencyKey: message.idempotencyKey },
    );
    if (error) {
      throw new Error(`Resend error: ${error.message}`);
    }
    if (!data?.id) {
      throw new Error('Resend did not return an email ID.');
    }
    return String(data.id);
  }
}
