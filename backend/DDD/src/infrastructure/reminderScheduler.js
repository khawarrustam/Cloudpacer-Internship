/**
 * Run reminder scans on a timer beside the Express server.
 */

import { logError, logStep } from '../logging.js';

/**
 * What: Trigger the reminder use case while the API keeps serving requests.
 * When: The server starts and stops.
 * How: One interval timer; a running flag stops scans from overlapping
 * (the Python version used APScheduler with max_instances=1, coalesce=True).
 */
export class ReminderScheduler {
  constructor({ service, intervalSeconds }) {
    this.service = service;
    this.intervalSeconds = intervalSeconds;
    this.timer = null;
    this.running = false;
  }

  /** Process overdue reminders once, then start recurring scans. */
  async start() {
    // Startup scan server downtime mein due honay wali reminders recover karta hai.
    await this.#processReminders();
    this.timer = setInterval(() => this.#processReminders(), this.intervalSeconds * 1000);
    logStep(
      'Setup',
      'Email reminder scheduler started with the API.',
      'Email reminder scheduler API ke sath start ho gaya.',
    );
  }

  /** Stop the timer during shutdown or restart. */
  shutdown() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
      logStep('Setup', 'Email reminder scheduler stopped.', 'Email reminder scheduler stop ho gaya.');
    }
  }

  async #processReminders() {
    if (this.running) {
      return;
    }
    this.running = true;
    try {
      const result = await this.service.processDue();
      // Empty scans are not logged, so the terminal stays readable.
      if (result.found || result.failed) {
        logStep(
          'Reminder',
          `Scan found ${result.found}; sent ${result.sent}; failed ${result.failed}.`,
          `Scan mein ${result.found} milay; ${result.sent} send; ${result.failed} fail.`,
        );
      }
    } catch (error) {
      logError('Reminder', `Reminder scan failed: ${error.message}`);
    } finally {
      this.running = false;
    }
  }
}
