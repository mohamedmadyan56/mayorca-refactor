const winston = require('winston');
const path = require('path');
const fs = require('fs');

const logDir = path.join(__dirname, '../logs');
if (!fs.existsSync(logDir)) {
  fs.mkdirSync(logDir, { recursive: true });
}

// ===== صيغة الملفات: JSON =====
const fileFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.errors({ stack: true }),
  winston.format.json(),
);

// ===== صيغة الكونسول: مقروء + ألوان =====
const consoleFormat = winston.format.combine(
  winston.format.colorize(),
  winston.format.timestamp({ format: 'HH:mm:ss' }),
  winston.format.printf(({ timestamp, level, message, ...meta }) => {
    let msg = typeof message === 'object' ? JSON.stringify(message, null, 2) : message;
    const rest = Object.keys(meta).length ? `\n${JSON.stringify(meta, null, 2)}` : '';
    return `${timestamp} ${level}: ${msg}${rest}`;
  }),
);

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: fileFormat,
  defaultMeta: { service: 'mayori-api' },
  transports: [
    // 📄 error.log — فقط الأخطاء
    new winston.transports.File({
      filename: path.join(logDir, 'error.log'),
      level: 'error',
      maxsize: 5 * 1024 * 1024,
      maxFiles: 7,
    }),
    // 📄 combined.log — كل المستويات
    new winston.transports.File({
      filename: path.join(logDir, 'combined.log'),
      level: 'info',
      maxsize: 10 * 1024 * 1024,
      maxFiles: 5,
    }),
    // 📄 debug.log — فقط في development للتفاصيل
    ...(process.env.NODE_ENV === 'development'
      ? [
          new winston.transports.File({
            filename: path.join(logDir, 'debug.log'),
            level: 'debug',
            maxsize: 10 * 1024 * 1024,
            maxFiles: 3,
          }),
        ]
      : []),
  ],
});

// 🖥️ Console — فقط خارج production
if (process.env.NODE_ENV !== 'production') {
  logger.add(
    new winston.transports.Console({
      format: consoleFormat,
      level: process.env.LOG_LEVEL || 'debug',
    }),
  );
}

module.exports = logger;
