/**
 * Todo reminder value object and scheduling business rules.
 */

/** Parent error for reminder business-rule failures. */
export class ReminderError extends Error {
  constructor(message) {
    super(message);
    this.name = this.constructor.name;
  }
}

/** Raised when due/reminder dates cannot make a valid schedule. */
export class InvalidReminderError extends ReminderError {}

/** Raised when a sent reminder is marked as sent again. */
export class ReminderAlreadySentError extends ReminderError {}

/** Reminder choices exposed by the API and frontend. */
export const ReminderOption = Object.freeze({
  NONE: 'NONE',
  ONE_MINUTE: '1_MINUTE',
  ONE_HOUR: '1_HOUR',
  ONE_DAY: '1_DAY',
  THREE_DAYS: '3_DAYS',
  CUSTOM: 'CUSTOM',
});

const REMINDER_OPTIONS = new Set(Object.values(ReminderOption));

const MINUTE = 60 * 1000;
const REMINDER_OFFSETS_MS = {
  [ReminderOption.ONE_MINUTE]: MINUTE,
  [ReminderOption.ONE_HOUR]: 60 * MINUTE,
  [ReminderOption.ONE_DAY]: 24 * 60 * MINUTE,
  [ReminderOption.THREE_DAYS]: 3 * 24 * 60 * MINUTE,
};

// An ISO string must end with `Z` or a `+hh:mm` / `-hh:mm` offset.
const TIMEZONE_SUFFIX = /(Z|[+-]\d{2}:?\d{2})$/i;

/**
 * Require timezone-aware input and return a JavaScript Date (always UTC inside).
 * Accepts a Date (already absolute) or an ISO string that includes a timezone.
 */
export function asUtc(value) {
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) {
      throw new InvalidReminderError('Dates must be valid.');
    }
    return new Date(value.getTime());
  }
  if (typeof value === 'string' && TIMEZONE_SUFFIX.test(value.trim())) {
    const parsed = new Date(value);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed;
    }
  }
  throw new InvalidReminderError('Dates must include a timezone.');
}

function optionalUtc(value) {
  return value ? asUtc(value) : null;
}

/**
 * What: Keep one todo's due date and optional email reminder valid.
 * When: A todo is created/restored or the scheduler sends its reminder.
 * How: Normalize UTC dates, calculate offsets, and track one-time delivery.
 */
export class ReminderSettings {
  constructor({
    dueAt = null,
    reminderAt = null,
    recipientEmail = null,
    sentAt = null,
    option = ReminderOption.NONE,
  } = {}) {
    this.dueAt = dueAt;
    this.reminderAt = reminderAt;
    this.recipientEmail = recipientEmail;
    this.sentAt = sentAt;
    this.option = option;
  }

  /** Create valid reminder settings from the user's selected option. */
  static create({ dueAt, option, customReminderAt, recipientEmail, now = new Date() }) {
    const currentTime = asUtc(now);
    const selectedOption = typeof option === 'string' ? option.toUpperCase() : null;
    if (!REMINDER_OPTIONS.has(selectedOption)) {
      throw new InvalidReminderError('Select a valid reminder option.');
    }

    if (dueAt === null || dueAt === undefined) {
      if (selectedOption !== ReminderOption.NONE) {
        throw new InvalidReminderError('Select a due date before adding a reminder.');
      }
      return new ReminderSettings();
    }

    const cleanDueAt = asUtc(dueAt);
    if (cleanDueAt <= currentTime) {
      throw new InvalidReminderError('Due date must be in the future.');
    }

    if (selectedOption === ReminderOption.NONE) {
      return new ReminderSettings({ dueAt: cleanDueAt });
    }

    if (!String(recipientEmail ?? '').trim()) {
      throw new InvalidReminderError('A reminder needs the account email.');
    }

    let reminderAt;
    if (selectedOption === ReminderOption.CUSTOM) {
      if (customReminderAt === null || customReminderAt === undefined) {
        throw new InvalidReminderError('Select a custom reminder date and time.');
      }
      reminderAt = asUtc(customReminderAt);
    } else {
      reminderAt = new Date(cleanDueAt.getTime() - REMINDER_OFFSETS_MS[selectedOption]);
    }

    if (reminderAt >= cleanDueAt) {
      throw new InvalidReminderError('Reminder must be before the due date.');
    }
    if (reminderAt <= currentTime) {
      throw new InvalidReminderError(
        'Reminder time must be in the future; choose a later due date.',
      );
    }

    return new ReminderSettings({
      dueAt: cleanDueAt,
      reminderAt,
      recipientEmail: recipientEmail.trim().toLowerCase(),
      option: selectedOption,
    });
  }

  /** Restore persisted settings without rejecting an old due date. */
  static restore({ dueAt, reminderAt, recipientEmail, sentAt, option }) {
    const inferredOption = option || (reminderAt ? ReminderOption.CUSTOM : ReminderOption.NONE);
    if (!REMINDER_OPTIONS.has(inferredOption)) {
      throw new InvalidReminderError('Saved reminder option is invalid.');
    }
    return new ReminderSettings({
      dueAt: optionalUtc(dueAt),
      reminderAt: optionalUtc(reminderAt),
      recipientEmail: recipientEmail ?? null,
      sentAt: optionalUtc(sentAt),
      option: inferredOption,
    });
  }

  /** True only for an unsent reminder whose time has arrived. */
  isDue(now) {
    return Boolean(
      this.reminderAt && this.recipientEmail && this.sentAt === null && this.reminderAt <= asUtc(now),
    );
  }

  /** Record successful delivery once. */
  markSent(sentAt) {
    if (this.sentAt !== null) {
      throw new ReminderAlreadySentError('Reminder email was already sent.');
    }
    this.sentAt = asUtc(sentAt);
  }
}
