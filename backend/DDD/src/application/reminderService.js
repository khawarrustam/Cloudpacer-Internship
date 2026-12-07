/**
 * Application use case for sending due todo reminder emails.
 */

import { EmailMessage } from '../domain/notification.js';
import { logError, logStep } from '../logging.js';

const PRIORITY_COLORS = {
  High: ['#fef2f2', '#b91c1c'],
  Medium: ['#fff7ed', '#c2410c'],
  Low: ['#ecfdf5', '#047857'],
};

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#x27;');
}

/** Format like "Monday, 07 December 2026 at 03:00 PM UTC". */
function formatDueDate(date) {
  const pad = (number) => String(number).padStart(2, '0');
  const hours = date.getUTCHours();
  const hour12 = hours % 12 || 12;
  const period = hours < 12 ? 'AM' : 'PM';
  return (
    `${WEEKDAYS[date.getUTCDay()]}, ${pad(date.getUTCDate())} ${MONTHS[date.getUTCMonth()]} `
    + `${date.getUTCFullYear()} at ${pad(hour12)}:${pad(date.getUTCMinutes())} ${period} UTC`
  );
}

/**
 * What: Find due reminders, send email, and persist delivery state.
 * When: The API's background scheduler runs its recurring scan.
 * How: Read through TodoRepository and send through the EmailSender port.
 */
export class ReminderService {
  constructor({ repository, emailSender, batchSize }) {
    this.repository = repository;
    this.emailSender = emailSender;
    this.batchSize = batchSize;
  }

  /** Attempt every due reminder once and leave failures for a later retry. */
  async processDue(now = new Date()) {
    const todos = await this.repository.getDueReminders(now, this.batchSize);
    let sent = 0;
    let failed = 0;

    for (const todo of todos) {
      if (!todo.reminderIsDue(now)) {
        continue;
      }
      try {
        const providerId = await this.emailSender.send(ReminderService.buildMessage(todo));
        // Sent state provider success ke baad save hoti hai. Same stable
        // idempotency key retry ke waqt duplicate Resend email rokti hai.
        todo.markReminderSent(now);
        await this.repository.save(todo);
        sent += 1;
        logStep(
          'Reminder',
          `Todo ${todo.id} reminder sent as ${providerId}.`,
          `Todo ${todo.id} ka reminder send ho gaya.`,
        );
      } catch (error) {
        failed += 1;
        logError('Reminder', `Todo ${todo.id} reminder failed: ${error.message}`);
      }
    }

    return { found: todos.length, sent, failed };
  }

  /** Create a safe branded email plus a plain-text fallback. */
  static buildMessage(todo) {
    const title = todo.title.value;
    const safeTitle = escapeHtml(title);
    const subjectTitle = title.split(/\r?\n/).join(' ');
    const priority = todo.priority.charAt(0) + todo.priority.slice(1).toLowerCase();
    const dueText = formatDueDate(todo.reminder.dueAt);
    const reminderStamp = Math.floor(todo.reminder.reminderAt.getTime() / 1000);
    const [priorityBackground, priorityColor] = PRIORITY_COLORS[priority];

    // Inline styles zyada email clients mein reliably render hoti hain.
    const html = `<!doctype html>
<html lang="en">
  <body style="margin:0;background:#f3f5f9;font-family:Arial,sans-serif;color:#172033;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0"
           style="background:#f3f5f9;padding:40px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0"
                 style="max-width:600px;background:#ffffff;border:1px solid #e4e7ec;
                        border-radius:18px;overflow:hidden;box-shadow:0 10px 30px rgba(23,32,51,.08);">
            <tr>
              <td style="background:#3157d5;padding:22px 30px;color:#ffffff;">
                <span style="display:inline-block;width:30px;height:30px;line-height:30px;
                             margin-right:10px;border-radius:9px;background:#ffffff;color:#3157d5;
                             text-align:center;font-size:17px;font-weight:800;">✓</span>
                <span style="font-size:18px;font-weight:800;vertical-align:middle;">TodoFlow</span>
              </td>
            </tr>
            <tr>
              <td style="padding:34px 30px 30px;">
                <p style="margin:0 0 10px;color:#3157d5;font-size:12px;font-weight:800;
                          letter-spacing:1.2px;text-transform:uppercase;">Task reminder</p>
                <h1 style="margin:0;font-size:26px;line-height:1.3;color:#172033;">
                  Your task is due soon
                </h1>
                <p style="margin:12px 0 26px;color:#667085;font-size:15px;line-height:1.7;">
                  Here is a friendly reminder for your upcoming task.
                </p>

                <table role="presentation" width="100%" cellspacing="0" cellpadding="0"
                       style="border:1px solid #e4e7ec;border-radius:14px;background:#fafbfc;">
                  <tr>
                    <td colspan="2" style="padding:22px 22px 18px;">
                      <p style="margin:0 0 7px;color:#98a2b3;font-size:11px;font-weight:800;
                                letter-spacing:1px;text-transform:uppercase;">Task</p>
                      <p style="margin:0;color:#172033;font-size:18px;font-weight:800;
                                line-height:1.5;">${safeTitle}</p>
                    </td>
                  </tr>
                  <tr>
                    <td style="border-top:1px solid #e4e7ec;padding:18px 22px;">
                      <p style="margin:0 0 5px;color:#98a2b3;font-size:11px;font-weight:800;
                                text-transform:uppercase;">Due date</p>
                      <p style="margin:0;color:#344054;font-size:14px;font-weight:700;">
                        ${escapeHtml(dueText)}
                      </p>
                    </td>
                    <td align="right" style="border-top:1px solid #e4e7ec;padding:18px 22px;">
                      <span style="display:inline-block;padding:7px 11px;border-radius:999px;
                                   background:${priorityBackground};color:${priorityColor};
                                   font-size:11px;font-weight:800;text-transform:uppercase;">
                        ${priority} priority
                      </span>
                    </td>
                  </tr>
                </table>

                <p style="margin:25px 0 0;color:#667085;font-size:14px;line-height:1.7;">
                  Open TodoFlow to review the task and mark it complete when you are done.
                </p>
              </td>
            </tr>
            <tr>
              <td style="border-top:1px solid #e4e7ec;background:#fafbfc;padding:18px 30px;
                         color:#98a2b3;font-size:12px;line-height:1.6;">
                This automated reminder was scheduled from your TodoFlow account.
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;

    return new EmailMessage({
      recipient: todo.reminder.recipientEmail ?? '',
      subject: `Reminder: ${subjectTitle} is due soon`,
      text:
        'TODOFLOW TASK REMINDER\n\n'
        + `Task: ${title}\n`
        + `Due: ${dueText}\n`
        + `Priority: ${priority}\n\n`
        + 'Open TodoFlow to review the task and mark it complete.',
      html,
      idempotencyKey: `todo-reminder/${todo.id}/${reminderStamp}`,
    });
  }
}
