import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import compression from 'compression';
import helmet from 'helmet';
import { WinstonModule } from 'nest-winston';
import { AppModule } from './app.module';
import { winstonConfig } from './config/winston.config';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';
import { TimeoutInterceptor } from './common/interceptors/timeout.interceptor';

function getCorsOrigins(): string | string[] {
  const isProd = process.env.NODE_ENV === 'production';
  if (isProd) {
    const origins = (process.env.FRONTEND_URL || '').split(',').map((s) => s.trim()).filter(Boolean);
    if (origins.length === 0) {
      console.error('[FATAL] FRONTEND_URL is required in production. Set env FRONTEND_URL=https://your-domain.com');
      process.exit(1);
    }
    return origins.length === 1 ? origins[0] : origins;
  }
  const list = [process.env.FRONTEND_URL, 'http://localhost:3000'].filter(Boolean) as string[];
  return list.length ? list : 'http://localhost:3000';
}

function validateProductionSecrets(config: ConfigService): void {
  if (process.env.NODE_ENV !== 'production') return;
  const access = config.get<string>('jwt.accessSecret', '');
  const refresh = config.get<string>('jwt.refreshSecret', '');
  const enc = config.get<string>('idEncryption.secret', '');
  const bad =
    !access ||
    access.includes('change-me') ||
    !refresh ||
    refresh.includes('change-me') ||
    !enc ||
    enc === 'mm-secret-2024';
  if (bad) {
    console.error(
      '[FATAL] In production set secure values: JWT_ACCESS_SECRET, JWT_REFRESH_SECRET, ID_ENCRYPTION_SECRET. Do not use defaults.',
    );
    process.exit(1);
  }
}

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    logger: false, // Временно отключаем логгер при создании, чтобы избежать дублей
    bufferLogs: true,
    rawBody: true,
    cors: {
      origin: getCorsOrigins(),
      credentials: false,
    },
  });

  // Подключаем Winston принудительно как единственный логгер
  const nestLogger = WinstonModule.createLogger(winstonConfig);
  app.useLogger(nestLogger);

  const configService = app.get(ConfigService);
  validateProductionSecrets(configService);

  const isProd = process.env.NODE_ENV === 'production';
  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'"],
          styleSrc: ["'self'"], // Убрали 'unsafe-inline' для лучшей безопасности
          imgSrc: ["'self'", "data:", "https:"],
          connectSrc: ["'self'", "https://api.stripe.com", "wss:", "ws:"],
          frameSrc: ["https://js.stripe.com", "https://hooks.stripe.com"],
          fontSrc: ["'self'"],
          objectSrc: ["'none'"],
          baseUri: ["'self'"],
          formAction: ["'self'"],
          frameAncestors: ["'self'"],
          upgradeInsecureRequests: isProd ? [] : null, // В prod автоматически обновлять http на https
        },
      },
      strictTransportSecurity: isProd ? { maxAge: 31536000, includeSubDomains: true, preload: true } : false,
      referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
    }),
  );
  app.use(compression());

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  app.useGlobalFilters(new HttpExceptionFilter());
  app.useGlobalInterceptors(new TransformInterceptor());
  app.useGlobalInterceptors(new TimeoutInterceptor(10000));

  // Swagger 
  const config = new DocumentBuilder()
    .setTitle('MoldMasters API')
    .setDescription('Marketplace for masters in Moldova')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  if (process.env.NODE_ENV !== 'production') {
    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('docs', app, document);
  }

  const port = configService.get<number>('port', 4000);
  await app.listen(port);

  const logger = new Logger('Bootstrap');
  logger.log(`Приложение запущено на: http://localhost:${port}`);
  if (process.env.NODE_ENV !== 'production') {
    logger.log(`Swagger документация: http://localhost:${port}/docs`);
  }
  const shutdown = () => {
    app.close().then(() => process.exit(0)).catch(() => process.exit(1));
  };
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

bootstrap();