import dotenv from 'dotenv';

dotenv.config();

/**
 * Centralized configuration. Read environment ONCE, validate, and expose
 * a typed object. Nothing else in the app touches process.env directly.
 */
export const config = {
  port: Number(process.env.PORT ?? 3000),
  nodeEnv: process.env.NODE_ENV ?? 'development',
  jwt: {
    secret: process.env.JWT_SECRET ?? 'dev-insecure-secret-change-me',
    expiresIn: process.env.JWT_EXPIRES_IN ?? '1d',
    cookieName: 'token'
  },
  db: {
    host: process.env.DB_HOST ?? 'localhost',
    port: Number(process.env.DB_PORT ?? 5432),
    user: process.env.DB_USER ?? 'app',
    password: process.env.DB_PASSWORD ?? 'app',
    database: process.env.DB_NAME ?? 'docai'
  },
  seed: {
    // Default user created on first boot so you can log in immediately.
    email: process.env.SEED_USER_EMAIL ?? 'admin@example.com',
    password: process.env.SEED_USER_PASSWORD ?? 'admin123',
    name: process.env.SEED_USER_NAME ?? 'Admin'
  },
  litellm: {
    apiKey: process.env.LITELLM_API_KEY ?? '',
    baseURL: process.env.LITELLM_BASE_URL ?? 'https://javbrain-litellm.up.railway.app/',
    model: process.env.LITELLM_MODEL ?? 'claude-sonnet-4-6',
  }
};

if (config.nodeEnv === 'production' && config.jwt.secret === 'dev-insecure-secret-change-me') {
  // Fail loud rather than ship a known secret to production.
  throw new Error('JWT_SECRET must be set in production');
}
