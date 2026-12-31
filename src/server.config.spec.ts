import { describe, expect, it } from '@jest/globals';
import { getServerConfig } from './server.config.js';

describe('getServerConfig', () => {
  it('usa os padrões sem um arquivo .env', () => {
    expect(getServerConfig({})).toEqual({
      host: '0.0.0.0',
      port: 3333,
      swaggerEnabled: false,
    });
  });

  it('lê as configurações do ambiente', () => {
    const config = getServerConfig({
      HOST: '127.0.0.1',
      PORT: '8080',
      SWAGGER_ENABLED: 'true',
    });
    expect(config).toEqual({
      host: '127.0.0.1',
      port: 8080,
      swaggerEnabled: true,
    });
  });

  it.each(['', '0', '-1', '3.5', '3333x', '65536'])(
    'rejeita PORT="%s"',
    (PORT) => {
      expect(() => getServerConfig({ PORT })).toThrow('PORT');
    },
  );

  it('rejeita um host vazio', () => {
    expect(() => getServerConfig({ HOST: '  ' })).toThrow('HOST');
  });

  it('rejeita valores inválidos para o Swagger', () => {
    expect(() => getServerConfig({ SWAGGER_ENABLED: 'yes' })).toThrow(
      'SWAGGER_ENABLED',
    );
  });
});
