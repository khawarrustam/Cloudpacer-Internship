/**
 * Express composition root: configure and connect all application layers.
 *
 * This is the only file that knows every concrete class. Domain, application,
 * and presentation never import a database driver directly.
 */

import cors from 'cors';
import express from 'express';

import { AuthService } from './application/authService.js';
import { ReminderService } from './application/reminderService.js';
import { TodoService } from './application/todoService.js';
import { ReminderScheduler } from './infrastructure/reminderScheduler.js';
import { createRepositories } from './infrastructure/repositoryFactory.js';
import { ResendEmailSender } from './infrastructure/resendEmailSender.js';
import { logStep, requestLogger, setLogLevel } from './logging.js';
import { errorHandler } from './presentation/middleware/errorHandler.js';
import { createAuthRouter } from './presentation/routers/auth.js';
import { createTodoRouter } from './presentation/routers/todos.js';

/**
 * What: Build and wire the complete Express application.
 * When: `server.js` starts, or a test needs an isolated application.
 * How: Configure middleware, repositories, services, routers, and health.
 * Returns `{ app, scheduler, close }`; the caller starts the scheduler.
 */
export async function createApp(settings) {
  setLogLevel(settings.logLevel);

  // Composition root concrete database choose karta hai. Domain, application,
  // aur presentation ko selected driver ka direct knowledge nahi hota.
  const { todoRepository, authRepository, close } = await createRepositories(settings);
  const todoService = new TodoService(todoRepository);
  const authService = new AuthService(authRepository);
  const reminderService = new ReminderService({
    repository: todoRepository,
    emailSender: new ResendEmailSender({
      apiKey: settings.resendApiKey,
      sender: settings.reminderEmailFrom,
    }),
    batchSize: settings.reminderBatchSize,
  });
  const scheduler = new ReminderScheduler({
    service: reminderService,
    intervalSeconds: settings.reminderScanIntervalSeconds,
  });

  const app = express();
  app.use(cors({ origin: settings.allowedOrigins, credentials: true }));
  app.use(express.json());
  app.use(requestLogger);

  logStep(
    'Setup',
    `Todo and auth database connected: ${settings.selectedDatabase}.`,
    `Todo aur auth database connect ho gaya: ${settings.selectedDatabase}.`,
  );

  app.get('/', (_req, res) => {
    res.json({
      status: 'ok',
      architecture: settings.appArchitecture,
      database: settings.selectedDatabase,
    });
  });

  // Feature routers mount karne ke baad public URLs /auth/* aur /todos/* banti hain.
  app.use('/auth', createAuthRouter(authService));
  app.use('/todos', createTodoRouter({ todoService, authService }));

  app.use(errorHandler);

  logStep('Setup', 'API, services, and repositories are ready.', 'API, services aur repositories ready hain.');
  return { app, scheduler, close };
}
