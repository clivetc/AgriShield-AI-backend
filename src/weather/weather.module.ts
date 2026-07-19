import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { FastApiModule } from '../fastapi/fastapi.module';
import { WeatherController } from './weather.controller';

@Module({
  imports: [AuthModule, FastApiModule],
  controllers: [WeatherController],
})
export class WeatherModule {}
