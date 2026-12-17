import 'reflect-metadata';
import { existsSync } from 'node:fs';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module.js';
import { listenHost, protect } from './config.js';

if (existsSync('.env')) process.loadEnvFile('.env');

async function bootstrap(): Promise<void> {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-class-instance-assignment -- Nest's options type is a class
  const app = await NestFactory.create<NestExpressApplication>(AppModule, { bodyParser: false });
  protect(app);
  await app.listen(Number(process.env.PORT ?? 3000), listenHost(process.env));
}

void bootstrap();
