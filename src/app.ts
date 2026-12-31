import type { LoggerService } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import {
  FastifyAdapter,
  type NestFastifyApplication,
} from '@nestjs/platform-fastify';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import packageInfo from '../package.json' with { type: 'json' };
import { AppModule } from './app.module.js';

interface AppOptions {
  logger: LoggerService | false;
  swaggerEnabled: boolean;
}

export async function createApp({ logger, swaggerEnabled }: AppOptions) {
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter(),
    { logger, abortOnError: false },
  );

  if (swaggerEnabled) {
    const config = new DocumentBuilder()
      .setTitle('TGT Green Tech API')
      .setVersion(packageInfo.version)
      .build();
    SwaggerModule.setup(
      'docs',
      app,
      () => SwaggerModule.createDocument(app, config),
      {
        raw: ['json'],
      },
    );
  }

  return app;
}
