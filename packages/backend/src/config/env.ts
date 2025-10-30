import 'dotenv/config';
import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.string().optional(),
  GENESYS_CLIENT_ID: z.string().min(1),
  GENESYS_CLIENT_SECRET: z.string().min(1),
  GENESYS_REGION: z.string().min(1),
  GENESYS_API_BASE: z.string().url().optional(),
  OPENAI_API_KEY: z.string().min(1),
  ENCRYPTION_KEY: z.string().min(1).default('dev-mode-not-secure'),
  JWT_SECRET: z.string().min(1).default('dev-secret'),
  ALLOW_DEV_SEED: z.string().optional()
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('Invalid environment variables', parsed.error.flatten().fieldErrors);
  throw new Error('Failed to parse environment variables');
}

export const env = {
  ...parsed.data,
  port: Number(parsed.data.PORT ?? 4000),
  allowDevSeed: parsed.data.ALLOW_DEV_SEED === 'true'
};

export type Env = typeof env;
