import 'reflect-metadata';
import { existsSync } from 'node:fs';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { listenHost, protect } from './config.js';
if (existsSync('.env'))
    process.loadEnvFile('.env');
async function bootstrap() {
    const app = await NestFactory.create(AppModule, { bodyParser: false });
    protect(app);
    await app.listen(Number(process.env.PORT ?? 3000), listenHost(process.env));
}
void bootstrap();
