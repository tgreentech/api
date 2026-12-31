import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse } from '@nestjs/swagger';

const healthy = { status: 'ok' } as const;

@Controller('health')
export class HealthController {
  @Get()
  @ApiOkResponse({
    description: 'A aplicação está respondendo',
    example: healthy,
  })
  check() {
    return healthy;
  }
}
