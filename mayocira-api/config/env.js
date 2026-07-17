const REQUIRED_VARS = [
  'NODE_ENV',
  'PORT',
  'MONGODB_URI',
  'JWT_SECRET',
  'CORS_ORIGIN',
];

const OPTIONAL_VARS = {
  JWT_EXPIRES_IN: '24h',
  UPLOAD_DIR: './uploads',
  MAX_FILE_SIZE_MB: '20',
  LOG_LEVEL: 'debug',
};

function validateEnv() {
  let hasError = false;

  for (const key of REQUIRED_VARS) {
    if (!process.env[key]) {
      console.error(`MISSING ENV: ${key} — must be set in .env`);
      hasError = true;
    }
  }

  for (const [key, defaultValue] of Object.entries(OPTIONAL_VARS)) {
    if (!process.env[key]) {
      process.env[key] = defaultValue;
    }
  }

  const port = parseInt(process.env.PORT, 10);
  if (!port || port < 1 || port > 65535) {
    console.error('PORT must be a valid number between 1 and 65535');
    hasError = true;
  }
  process.env.PORT = port;
  process.env.MAX_FILE_SIZE_MB = parseInt(process.env.MAX_FILE_SIZE_MB, 10);

  if (process.env.JWT_SECRET && process.env.JWT_SECRET.length < 32) {
    console.error('JWT_SECRET must be at least 32 characters');
    hasError = true;
  }

  if (!['development', 'production', 'test'].includes(process.env.NODE_ENV)) {
    console.error('NODE_ENV must be development, production, or test');
    hasError = true;
  }

  if (hasError) {
    process.exit(1);
  }
}

module.exports = validateEnv;
