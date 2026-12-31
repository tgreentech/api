import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse } from '@nestjs/swagger';

const greeting = { message: 'Hello TGT!' } as const;

@Controller()
export class AppController {
  @Get()
  @ApiOkResponse({ description: 'Saudação da API', example: greeting })
  getGreeting() {
    return greeting;
  }
}
