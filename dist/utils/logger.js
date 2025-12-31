import winston from "winston";
import path from "path";
import fs from "fs";
if (!fs.existsSync("logs"))
    fs.mkdirSync("logs");
winston.addColors({
    error: "red",
    warn: "yellow",
    info: "green",
    debug: "blue",
});
const logger = winston.createLogger({
    level: "debug",
    format: winston.format.combine(winston.format.timestamp({ format: "YYYY-MM-DD HH:mm:ss" }), winston.format.errors({ stack: true }), winston.format.printf(({ timestamp, level, message, stack }) => `${timestamp} [${level.toUpperCase()}]: ${level === "error" && stack ? stack : message}`)),
    transports: [
        new winston.transports.Console({ format: winston.format.colorize({ all: true }) }),
        new winston.transports.File({ filename: path.join("logs", "error.log"), level: "error" }),
        new winston.transports.File({ filename: path.join("logs", "combined.log") }),
    ],
});
export default logger;
//# sourceMappingURL=logger.js.map