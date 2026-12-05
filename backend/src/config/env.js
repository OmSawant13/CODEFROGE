const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const rawClientUrls = String(process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((u) => u.trim().replace(/\/+$/, ''))
  .filter(Boolean);

const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 5000,
  clientUrl: rawClientUrls[0] || 'http://localhost:5173',
  clientUrls: rawClientUrls,
  corsOrigin(origin, callback) {
    if (!origin) return callback(null, true);
    const clean = origin.replace(/\/+$/, '');
    if (rawClientUrls.includes(clean)) return callback(null, true);
    return callback(new Error(`Origin not allowed by CORS: ${origin}`));
  },
  mongodbUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/codeforge',
  jwtAccessSecret:
    process.env.JWT_ACCESS_SECRET ||
    (process.env.NODE_ENV === 'test' ? 'test-access-secret-key-32-chars-min' : ''),
  jwtRefreshSecret:
    process.env.JWT_REFRESH_SECRET ||
    (process.env.NODE_ENV === 'test' ? 'test-refresh-secret-key-32-chars-min' : ''),
  jwtAccessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
  jwtRefreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  bcryptSaltRounds: Number(process.env.BCRYPT_SALT_ROUNDS) || 12,
  cookieSecure: process.env.COOKIE_SECURE === 'true' || process.env.NODE_ENV === 'production',
  cookieSameSite: process.env.COOKIE_SAME_SITE || 'lax',
  passwordResetExpiresMinutes: Number(process.env.PASSWORD_RESET_EXPIRES_MINUTES) || 15,
  rateLimitWindowMs: Number(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
  rateLimitMaxRequests: Number(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
  authRateLimitMax: Number(process.env.AUTH_RATE_LIMIT_MAX) || 20,
  submissionRateLimitMax: Number(process.env.SUBMISSION_RATE_LIMIT_MAX) || 30,
  // Code execution sandbox ('docker' for isolated containers, 'process' for container PaaS like Render)
  judgeMode: process.env.JUDGE_MODE === 'process' ? 'process' : 'docker',
  sandboxImage: process.env.SANDBOX_IMAGE || 'codeforge-sandbox:latest',
  sandboxCpus: Number(process.env.SANDBOX_CPUS) || 1,
  sandboxMinMemoryMb: Number(process.env.SANDBOX_MIN_MEMORY_MB) || 512,
  sandboxPidsLimit: Number(process.env.SANDBOX_PIDS_LIMIT) || 128,
  sandboxCompileTimeoutSec: Number(process.env.SANDBOX_COMPILE_TIMEOUT_SEC) || 20,
  sandboxMaxOutputBytes: Number(process.env.SANDBOX_MAX_OUTPUT_BYTES) || 4 * 1024 * 1024,
};

function validateEnv() {
  if (env.nodeEnv === 'test') return;
  const missing = [];
  if (!env.jwtAccessSecret) missing.push('JWT_ACCESS_SECRET');
  if (!env.jwtRefreshSecret) missing.push('JWT_REFRESH_SECRET');
  if (!env.mongodbUri) missing.push('MONGODB_URI');

  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }
}

module.exports = { env, validateEnv };
