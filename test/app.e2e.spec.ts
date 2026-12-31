import { afterAll, beforeAll, describe, expect, it } from '@jest/globals';
import { NestFactory } from '@nestjs/core';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { createApp } from '../src/create-app.js';

describe('API TGT', () => {
  let app: NestFastifyApplication;

  beforeAll(async () => {
    app = await createApp(NestFactory, {
      logger: false,
      swaggerEnabled: false,
    });
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('usa o adaptador Fastify', () => {
    expect(app.getHttpAdapter().getType()).toBe('fastify');
  });

  it.each([
    ['/', { message: 'Hello TGT!' }],
    ['/health', { status: 'ok' }],
  ] as const)('GET %s retorna o JSON esperado', async (url, body) => {
    const response = await app.inject({ method: 'GET', url });

    expect(response.statusCode).toBe(200);
    expect(response.headers['content-type']).toMatch(/^application\/json/);
    expect(response.json<unknown>()).toEqual(body);
  });

  it.each(['/docs', '/docs-json'])(
    'GET %s fica desativado por padrão',
    async (url) => {
      const response = await app.inject({ method: 'GET', url });
      expect(response.statusCode).toBe(404);
    },
  );
});

it('documenta as duas rotas quando o Swagger está ativo', async () => {
  const app = await createApp(NestFactory, {
    logger: false,
    swaggerEnabled: true,
  });
  try {
    await app.init();
    const response = await app.inject('/docs-json');

    expect(response.statusCode).toBe(200);
    expect(response.json<unknown>()).toMatchObject({
      paths: {
        '/': { get: { responses: { '200': {} } } },
        '/health': { get: { responses: { '200': {} } } },
      },
    });
  } finally {
    await app.close();
  }
});
