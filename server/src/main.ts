import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { mkdirSync } from 'fs';
import { UPLOAD_DIR } from './admin/admin.controller';
import { AppModule } from './app.module';

async function bootstrap() {
  mkdirSync(UPLOAD_DIR, { recursive: true });
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET === 'change-me') {
    console.warn('WARNING: set JWT_SECRET in server/.env to a long random string before going live.');
  }
  const app = await NestFactory.create(AppModule);
  app.getHttpAdapter().getInstance().set('trust proxy', 1);
  if (process.env.CORS_ORIGIN) app.enableCors({ origin: process.env.CORS_ORIGIN.split(',') });
  const port = Number(process.env.PORT || 3000);
  await app.listen(port);
  console.log(`Portfolio running on http://localhost:${port}  (admin: /admin)`);
}
bootstrap();
