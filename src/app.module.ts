import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module';
import { ApplicationConfigModule } from './config/config.module';
import { FastApiModule } from './fastapi/fastapi.module';
import { HealthModule } from './health/health.module';
import { PricingModule } from './pricing/pricing.module';
import { ScansModule } from './scans/scans.module';
import { WeatherModule } from './weather/weather.module';

@Module({
  imports: [
    ApplicationConfigModule,
    FastApiModule,
    AuthModule,
    HealthModule,
    ScansModule,
    PricingModule,
    WeatherModule,
  ],
})
export class AppModule {}
