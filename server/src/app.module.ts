import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { ServeStaticModule } from '@nestjs/serve-static';
import { TypeOrmModule } from '@nestjs/typeorm';
import { existsSync } from 'fs';
import { join } from 'path';
import { AdminController, UPLOAD_DIR } from './admin/admin.controller';
import { AdminGuard, AuthController } from './auth/auth';
import { ENTITIES } from './entities';
import { PublicController } from './public/public.controller';

export const dbOptions = () => ({
  type: 'mysql' as const,
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  username: process.env.DB_USER || 'portfolio',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'portfolio',
  charset: 'utf8mb4',
  // Cloud databases such as TiDB Cloud require an encrypted connection.
  ssl: process.env.DB_SSL === 'true' ? { minVersion: 'TLSv1.2', rejectUnauthorized: true } : undefined,
  entities: ENTITIES,
  // Creates and updates the tables from the entities. Fine for a portfolio; turn off if you add migrations.
  synchronize: (process.env.DB_SYNC ?? 'true') === 'true',
});

const CLIENT_DIST = join(__dirname, '..', '..', 'client', 'dist');

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, envFilePath: [join(__dirname, '..', '.env')] }),
    TypeOrmModule.forRootAsync({ useFactory: dbOptions }),
    TypeOrmModule.forFeature(ENTITIES),
    JwtModule.registerAsync({
      useFactory: () => ({
        secret: process.env.JWT_SECRET || 'change-me',
        signOptions: { expiresIn: '7d' },
      }),
    }),
    ServeStaticModule.forRoot(
      { rootPath: UPLOAD_DIR, serveRoot: '/uploads', serveStaticOptions: { index: false } },
      ...(existsSync(CLIENT_DIST)
        ? [{ rootPath: CLIENT_DIST, exclude: ['/api/(.*)', '/uploads/(.*)'] }]
        : []),
    ),
  ],
  controllers: [AuthController, PublicController, AdminController],
  providers: [AdminGuard],
})
export class AppModule {}
