import winston from "winston";

const level = (process.env.LOG_LEVEL || (process.env.NODE_ENV === "development" ? "debug" : "info")) as winston.LoggerOptions["level"];

export const nodeLogger = winston.createLogger({
  level,
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.splat(),
    winston.format.json()
  ),
  defaultMeta: { service: "kms-project" },
  transports: [
    new winston.transports.Console(),
  ],
});

export default nodeLogger;
