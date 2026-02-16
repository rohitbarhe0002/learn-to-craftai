const LOG_LEVELS = { ERROR: 0, WARN: 1, INFO: 2, DEBUG: 3 };
const CURRENT_LEVEL = LOG_LEVELS[process.env.LOG_LEVEL?.toUpperCase()] ?? LOG_LEVELS.INFO;

function format(level, message, context = null) {
  const timestamp = new Date().toISOString();
  const contextStr = context ? ` | ${JSON.stringify(context)}` : '';
  return `[${timestamp}] [${level}] ${message}${contextStr}`;
}

export function logError(message, error = null, context = null) {
  if (CURRENT_LEVEL >= LOG_LEVELS.ERROR) {
    const errorDetails = error instanceof Error 
      ? { message: error.message, stack: error.stack }
      : error;
    console.error(format('ERROR', message, { ...context, error: errorDetails }));
  }
}

export function logWarn(message, context = null) {
  if (CURRENT_LEVEL >= LOG_LEVELS.WARN) {
    console.warn(format('WARN', message, context));
  }
}

export function logInfo(message, context = null) {
  if (CURRENT_LEVEL >= LOG_LEVELS.INFO) {
    console.log(format('INFO', message, context));
  }
}

