/**
 * =============================================================================
 * JOB — Background reminder scan (runs inside the MVC API process)
 * =============================================================================
 * Har N seconds (REMINDER_SCAN_INTERVAL_SECONDS):
 * 1. PostgreSQL se woh todos laao jin ka reminder time aa gaya, jo open hain aur
 *    jin ki email abhi nahi gayi (partial index todos_due_reminders_idx).
 * 2. Har aik ke liye Resend se email bhejo.
 * 3. Kamyabi ke BAAD hi reminder_sent_at save karo. Fail ho to agle scan mein
 *    dobara koshish hogi; Resend idempotency key duplicate email rokti hai.
 * `running` flag ensures scans never overlap.
 * Without RESEND_API_KEY the job stays off (the API still works).
 * =============================================================================
 */

import { Op } from 'sequelize';

import { isConfigured, settings } from '../config.js';
import { createReminderSender } from '../helpers/reminderEmail.js';
import { Todo } from '../models/Todo.js';
import { reminderIsDue } from '../models/todoModel.js';

export function startReminderJob() {
  if (!isConfigured(settings.resendApiKey)) {
    console.log('⚠️  RESEND_API_KEY not set: email reminders are OFF (todos still save reminder times).');
    return () => {};
  }

  const sendReminder = createReminderSender({
    apiKey: settings.resendApiKey,
    from: settings.reminderEmailFrom,
  });
  let running = false;

  async function scan() {
    if (running) return; // previous scan still working
    running = true;
    try {
      const now = new Date();
      // SQL (uses the partial index todos_due_reminders_idx):
      //   SELECT "id", "owner_uid", "title", ... , "reminder_sent_at"
      //   FROM "todos" AS "Todo"
      //   WHERE "Todo"."is_completed" = false
      //     AND "Todo"."reminder_sent_at" IS NULL
      //     AND ("Todo"."reminder_at" IS NOT NULL AND "Todo"."reminder_at" <= '<now>')
      //   ORDER BY "Todo"."reminder_at" ASC
      //   LIMIT 50;
      const due = await Todo.findAll({
        where: {
          is_completed: false,
          reminder_sent_at: null,
          reminder_at: { [Op.ne]: null, [Op.lte]: now },
        },
        order: [['reminder_at', 'ASC']],
        limit: settings.reminderBatchSize,
      });

      let sent = 0;
      let failed = 0;
      for (const row of due) {
        const todo = row.toJSON();
        if (!reminderIsDue(todo, now)) continue;
        try {
          const emailId = await sendReminder(todo);
          // SQL: UPDATE "todos" SET "reminder_sent_at"=$1 WHERE "id" = $2;
          await row.update({ reminder_sent_at: now });
          sent += 1;
          console.log(`📧 Reminder sent for todo ${todo.id} (${emailId})`);
        } catch (error) {
          failed += 1;
          console.error(`❌ Reminder for todo ${todo.id} failed: ${error.message}`);
        }
      }
      if (due.length) {
        console.log(`⏰ Reminder scan: found ${due.length}, sent ${sent}, failed ${failed}`);
      }
    } catch (error) {
      console.error(`❌ Reminder scan failed: ${error.message}`);
    } finally {
      running = false;
    }
  }

  scan(); // recover reminders that became due while the server was off
  const timer = setInterval(scan, settings.reminderScanIntervalSeconds * 1000);
  console.log(`⏰ Email reminder job started (every ${settings.reminderScanIntervalSeconds}s)`);
  return () => clearInterval(timer);
}
