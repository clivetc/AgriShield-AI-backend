import { ConfigService } from '@nestjs/config';

export const APP_ENVIRONMENT = Symbol('APP_ENVIRONMENT');

export interface AppEnvironment {
  port: number;
  fastApiBaseUrl: string;
  jwtSecret: string;
  jwtAlgorithm: 'HS256';
  corsOrigins: string[];
}

function getRequiredValue(config: ConfigService, key: string): string {
  const value = config.get<string>(key);
  if (!value?.trim()) {
    throw new Error(`${key} must be configured.`);
  }

  return value.trim();
}

export function createEnvironment(config: ConfigService): AppEnvironment {
  const fastApiBaseUrl = getRequiredValue(config, 'FASTAPI_BASE_URL').replace(/\/$/, '');
  try {
    new URL(fastApiBaseUrl);
  } catch (error: unknown) {
    throw new Error('FASTAPI_BASE_URL must be a valid HTTP(S) URL.', { cause: error });
  }

  const jwtSecret = getRequiredValue(config, 'JWT_SECRET');
  if (jwtSecret.length < 32) {
    throw new Error('JWT_SECRET must have at least 32 characters.');
  }

  const jwtAlgorithm = config.get<string>('JWT_ALGORITHM') ?? 'HS256';
  if (jwtAlgorithm !== 'HS256') {
    throw new Error('JWT_ALGORITHM must match the FastAPI HS256 configuration.');
  }

  const rawPort = config.get<string>('PORT') ?? '3000';
  const port = Number.parseInt(rawPort, 10);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT must be an integer between 1 and 65535.');
  }

  const corsOrigins = (config.get<string>('CORS_ORIGINS') ?? 'http://localhost:8081')
    .split(',')
    .map((origin) => origin.trim())
    .filter((origin) => origin.length > 0);

  return { port, fastApiBaseUrl, jwtSecret, jwtAlgorithm, corsOrigins };
}
