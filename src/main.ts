import { NestFactory, Reflector } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import * as express from 'express';
import { join } from 'path';
import { mkdirSync } from 'fs';
import cookieParser = require('cookie-parser');
import helmet from 'helmet';
import { AppModule } from './app.module';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';
import { ApiResponseInterceptor } from './common/interceptors/api-response.interceptor';
import morgan from 'morgan'

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    logger: ['error', 'warn', 'log', 'debug'],
  });

  const configService = app.get(ConfigService);
  const logger = new Logger('Bootstrap');
  app.use(morgan('dev'));
  app.use(express.urlencoded({ extended: true }));
  app.use(express.json());
  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
  const uploadsDir = join(process.cwd(), 'uploads');
  mkdirSync(uploadsDir, { recursive: true });
  app.use('/uploads', express.static(uploadsDir, { maxAge: '30d', immutable: true, index: false }));
  app.use(cookieParser());
  const allowedOrigins = (configService.get<string>('CORS_ORIGINS') || '').split(',').map(v => v.trim()).filter(Boolean);
  app.enableCors({ origin: allowedOrigins.length ? allowedOrigins : (configService.get('NODE_ENV') === 'production' ? false : true), credentials: true });

  app.setGlobalPrefix('api/v1');

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
      forbidNonWhitelisted: true,
    }),
  );

  app.useGlobalFilters(new AllExceptionsFilter());
  app.useGlobalInterceptors(new ApiResponseInterceptor(app.get(Reflector)));

  const cookieName =
    configService.get<string>('COOKIE_NAME') || 'mk_access_token';

  const swaggerConfig = new DocumentBuilder()
    .setTitle('Mobin Khodro API')
    .setDescription('مستندات API سامانه فروش اقساطی خودرو مبین خودرو')
    .setVersion('2.0')
    .addBearerAuth()
    .addCookieAuth(cookieName)
    .addApiKey(
      { type: 'apiKey', name: 'x-api-key', in: 'header' },
      'external-api-key',
    )
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api/docs', app, document);

  const port = configService.get<number>('PORT') || 3000;
  const nodeEnv = configService.get<string>('NODE_ENV') || 'development';
  const jwtExpiresIn = configService.get<string>('JWT_EXPIRES_IN') || '1d';

  await app.listen(port);
  logger.log('====================================================');
  logger.log(`Server Status : RUNNING`);
  logger.log(`Environment   : ${nodeEnv}`);
  logger.log(`Server URL    : http://localhost:${port}/api/v1`);
  logger.log(`Swagger Docs  : http://localhost:${port}/api/docs`);
  logger.log(`JWT Expiry    : ${jwtExpiresIn} (Cookie: ${cookieName})`);
  logger.log(`Body Parser   : urlencoded + json`);
  logger.log('====================================================');
}

bootstrap();
