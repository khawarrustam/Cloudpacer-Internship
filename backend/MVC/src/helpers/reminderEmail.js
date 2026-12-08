/**
 * =============================================================================
 * HELPERS — Build and send one reminder email through Resend
 * =============================================================================
 * The HTML uses inline styles because many email clients ignore <style> tags.
 * User text (the todo title) is HTML-escaped so it cannot inject markup.
 * The idempotency key is stable per reminder, so a retry never sends twice.
 * =============================================================================
 */

import { Resend } from 'resend';

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July',
  'August', 'September', 'October', 'November', 'December'];
const PRIORITY_COLORS = {
  High: ['#fef2f2', '#b91c1c'],
  Medium: ['#fff7ed', '#c2410c'],
  Low: ['#ecfdf5', '#047857'],
};

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;').replaceAll("'", '&#x27;');
}

/** "Monday, 07 December 2026 at 03:00 PM UTC" */
function formatUtc(date) {
  const pad = (n) => String(n).padStart(2, '0');
  const hours = date.getUTCHours();
  return `${WEEKDAYS[date.getUTCDay()]}, ${pad(date.getUTCDate())} ${MONTHS[date.getUTCMonth()]} `
    + `${date.getUTCFullYear()} at ${pad(hours % 12 || 12)}:${pad(date.getUTCMinutes())} `
    + `${hours < 12 ? 'AM' : 'PM'} UTC`;
}

export function buildReminderEmail(todo) {
  const priority = todo.priority.charAt(0) + todo.priority.slice(1).toLowerCase();
  const [background, color] = PRIORITY_COLORS[priority];
  const dueText = formatUtc(new Date(todo.due_at));
  const title = escapeHtml(todo.title);

  const html = `<!doctype html>
<html lang="en">
  <body style="margin:0;background:#f3f5f9;font-family:Arial,sans-serif;color:#172033;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:40px 16px;">
      <tr><td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0"
               style="max-width:600px;background:#ffffff;border:1px solid #e4e7ec;border-radius:18px;overflow:hidden;">
          <tr><td style="background:#3157d5;padding:22px 30px;color:#ffffff;font-size:18px;font-weight:800;">✓ TodoFlow</td></tr>
          <tr><td style="padding:34px 30px 30px;">
            <p style="margin:0 0 10px;color:#3157d5;font-size:12px;font-weight:800;letter-spacing:1.2px;text-transform:uppercase;">Task reminder</p>
            <h1 style="margin:0;font-size:26px;line-height:1.3;">Your task is due soon</h1>
            <p style="margin:24px 0 6px;color:#98a2b3;font-size:11px;font-weight:800;text-transform:uppercase;">Task</p>
            <p style="margin:0;font-size:18px;font-weight:800;line-height:1.5;">${title}</p>
            <p style="margin:20px 0 6px;color:#98a2b3;font-size:11px;font-weight:800;text-transform:uppercase;">Due date</p>
            <p style="margin:0;color:#344054;font-size:14px;font-weight:700;">${escapeHtml(dueText)}</p>
            <p style="margin:20px 0 0;"><span style="display:inline-block;padding:7px 11px;border-radius:999px;background:${background};color:${color};font-size:11px;font-weight:800;text-transform:uppercase;">${priority} priority</span></p>
            <p style="margin:25px 0 0;color:#667085;font-size:14px;line-height:1.7;">Open TodoFlow to review the task and mark it complete when you are done.</p>
          </td></tr>
        </table>
      </td></tr>
    </table>
  </body>
</html>`;

  return {
    to: todo.reminder_email,
    subject: `Reminder: ${todo.title.split(/\r?\n/).join(' ')} is due soon`,
    html,
    text: `TODOFLOW TASK REMINDER\n\nTask: ${todo.title}\nDue: ${dueText}\nPriority: ${priority}\n\n`
      + 'Open TodoFlow to review the task and mark it complete.',
    idempotencyKey: `todo-reminder/${todo.id}/${Math.floor(new Date(todo.reminder_at).getTime() / 1000)}`,
  };
}

/** Creates a sender bound to one Resend API key. send() resolves to the email id. */
export function createReminderSender({ apiKey, from }) {
  const resend = new Resend(apiKey);
  return async function sendReminder(todo) {
    const email = buildReminderEmail(todo);
    const { data, error } = await resend.emails.send(
      { from, to: [email.to], subject: email.subject, html: email.html, text: email.text },
      { idempotencyKey: email.idempotencyKey },
    );
    if (error) {
      throw new Error(`Resend error: ${error.message}`);
    }
    return data?.id;
  };
}
