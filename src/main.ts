import 'reflect-metadata';
import { ConsoleLogger } from '@nestjs/common';
import { config } from 'dotenv';
import { createApp } from './app.js';
import { getServerConfig } from './server.config.js';

const logger = new ConsoleLogger('Bootstrap', { json: true });

async function bootstrap() {
  const { error } = config({ quiet: true });
  if (error && error.code !== 'ENOENT') {
    throw error;
  }

  const { host, port, swaggerEnabled } = getServerConfig(process.env);
  const app = await createApp({ logger, swaggerEnabled });
  app.enableShutdownHooks(['SIGINT', 'SIGTERM'], { useProcessExit: true });

  try {
    await app.listen(port, host);
    logger.log('API TGT iniciada', {
      adapter: app.getHttpAdapter().getType(),
      host,
      port,
      swaggerEnabled,
    });
  } catch (error) {
    await app.close();
    throw error;
  }
}

bootstrap().catch((error: unknown) => {
  logger.error(
    'Falha ao iniciar a API TGT',
    error instanceof Error ? error.stack : String(error),
  );
  process.exitCode = 1;
});
