import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { FastApiModule } from '../fastapi/fastapi.module';
import { PricingController } from './pricing.controller';

@Module({
  imports: [AuthModule, FastApiModule],
  controllers: [PricingController],
})
export class PricingModule {}
