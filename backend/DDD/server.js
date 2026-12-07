/**
 * Entry point for `npm start` / `npm run dev`.
 *
 * Root file thin bridge hai: actual application wiring `src/app.js` mein rehti hai.
 */

import { createApp } from './src/app.js';
import { getSettings } from './src/config.js';

const settings = getSettings();
const { app, scheduler, close } = await createApp(settings);

const server = app.listen(settings.backendPort, settings.backendHost, async () => {
  console.log(`${settings.appName} running at http://${settings.backendHost}:${settings.backendPort}`);
  // Scheduler API process ke sath start aur stop hota hai.
  await scheduler.start();
});

async function shutdown() {
  scheduler.shutdown();
  server.close();
  await close();
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
