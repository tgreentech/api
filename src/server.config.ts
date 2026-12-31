export function getServerConfig(env: NodeJS.ProcessEnv) {
  const host = (env.HOST ?? '0.0.0.0').trim();
  const rawPort = env.PORT ?? '3333';
  const port = Number(rawPort);
  const swagger = env.SWAGGER_ENABLED ?? 'false';

  if (!host) {
    throw new Error('HOST não pode ser vazio.');
  }
  if (!/^\d+$/.test(rawPort) || port < 1 || port > 65535) {
    throw new Error('PORT deve ser um inteiro entre 1 e 65535.');
  }
  if (swagger !== 'true' && swagger !== 'false') {
    throw new Error('SWAGGER_ENABLED deve ser true ou false.');
  }

  return { host, port, swaggerEnabled: swagger === 'true' };
}
