import { Module } from '@nestjs/common';
import { FastApiModule } from '../fastapi/fastapi.module';
import { HealthController } from './health.controller';

@Module({
  imports: [FastApiModule],
  controllers: [HealthController],
})
export class HealthModule {}
