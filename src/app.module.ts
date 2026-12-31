import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { HealthModule } from './modules/health/health.module.js';

@Module({
  imports: [HealthModule],
  controllers: [AppController],
})
export class AppModule {}
