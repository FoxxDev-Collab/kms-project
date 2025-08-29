type LogLevel = "error" | "warn" | "info" | "debug";

const envLevel = (process.env.LOG_LEVEL || (process.env.NODE_ENV === "development" ? "debug" : "info")).toLowerCase() as LogLevel;

const levels: Record<LogLevel, number> = {
  error: 0,
  warn: 1,
  info: 2,
  debug: 3,
};

function shouldLog(level: LogLevel) {
  return levels[level] <= levels[envLevel];
}

function serialize(message: any, meta?: any) {
  try {
    return JSON.stringify({
      timestamp: new Date().toISOString(),
      level: currentLevel,
      message,
      ...(meta ? { meta } : {}),
    });
  } catch {
    return `${message} ${meta ? JSON.stringify(meta) : ""}`;
  }
}

let currentLevel: LogLevel = envLevel;

export const logger = {
  setLevel(level: LogLevel) {
    currentLevel = level;
  },
  error(message: any, meta?: any) {
    if (shouldLog("error")) console.error(serialize(message, meta));
  },
  warn(message: any, meta?: any) {
    if (shouldLog("warn")) console.warn(serialize(message, meta));
  },
  info(message: any, meta?: any) {
    if (shouldLog("info")) console.info(serialize(message, meta));
  },
  debug(message: any, meta?: any) {
    if (shouldLog("debug")) console.debug(serialize(message, meta));
  },
};

export default logger;
