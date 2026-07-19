import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { FastApiModule } from '../fastapi/fastapi.module';
import { ScansController } from './scans.controller';

@Module({
  imports: [AuthModule, FastApiModule],
  controllers: [ScansController],
})
export class ScansModule {}
