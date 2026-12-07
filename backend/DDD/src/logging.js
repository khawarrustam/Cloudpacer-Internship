/**
 * Small bilingual terminal logger shared by every backend layer.
 *
 * AsyncLocalStorage concurrent requests ke logs ko unki correct request
 * identity ke sath rakhta hai (Python version mein yeh ContextVar karta tha).
 */

import { AsyncLocalStorage } from 'node:async_hooks';
import { STATUS_CODES } from 'node:http';

const LEVELS = { DEBUG: 10, INFO: 20, WARNING: 30, ERROR: 40 };
const requestContext = new AsyncLocalStorage();
let requestNumber = 0;
let minimumLevel = LEVELS.INFO;

export function setLogLevel(level) {
  minimumLevel = LEVELS[String(level).toUpperCase()] ?? LEVELS.INFO;
}

function timestamp() {
  return new Date().toTimeString().slice(0, 8);
}

function write(level, message) {
  if (LEVELS[level] < minimumLevel) {
    return;
  }
  const label = level === 'WARNING' ? 'WARN ' : level.padEnd(5);
  const line = `${timestamp()} | ${label} | ${message}`;
  if (level === 'ERROR') {
    console.error(line);
  } else {
    console.log(line);
  }
}

function withRequest(area) {
  const request = requestContext.getStore();
  return request ? `${request} | ${area}` : area;
}

/**
 * What: Print one bilingual application step.
 * When: A layer completes an important request action.
 * How: Attach the current request label without logging sensitive values.
 */
export function logStep(area, english, romanUrdu) {
  write('INFO', `${withRequest(area)} | ${english}\n         |       |      ${romanUrdu}`);
}

/** Print a safe technical error. Callers never pass passwords or tokens. */
export function logError(area, message) {
  write('ERROR', `${withRequest(area)} | ${message}`);
}

/**
 * What: Express middleware for request/response timing.
 * How: Give every non-OPTIONS request an ID and run the rest of the request
 * inside that logging context.
 */
export function requestLogger(req, res, next) {
  // Browser preflight background request hai; isko skip karne se logs clean rehte hain.
  if (req.method === 'OPTIONS') {
    return next();
  }

  requestNumber += 1;
  const label = `#${String(requestNumber).padStart(3, '0')} ${req.method} ${req.path}`;
  const started = performance.now();
  write('INFO', `REQUEST  | ${label}`);

  res.on('finish', () => {
    const duration = Math.round(performance.now() - started);
    const statusText = STATUS_CODES[res.statusCode] ?? 'Unknown';
    write('INFO', `RESPONSE | ${label} | ${res.statusCode} ${statusText} | ${duration} ms\n`);
  });

  return requestContext.run(label, next);
}
