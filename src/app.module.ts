import { Module } from '@nestjs/common';
import { ThrottlerModule } from '@nestjs/throttler';
import { AuthModule } from './auth/auth.module';
import { ApplicationConfigModule } from './config/config.module';
import { FastApiModule } from './fastapi/fastapi.module';
import { HealthModule } from './health/health.module';
import { MarketplaceModule } from './marketplace/marketplace.module';
import { PricingModule } from './pricing/pricing.module';
import { ScansModule } from './scans/scans.module';
import { WeatherModule } from './weather/weather.module';

@Module({
  imports: [
    ApplicationConfigModule,
    // Default rate limit: 60 requests/minute per client. Auth routes tighten this further.
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 60 }]),
    FastApiModule,
    AuthModule,
    HealthModule,
    ScansModule,
    PricingModule,
    WeatherModule,
    MarketplaceModule,
  ],
})
export class AppModule {}
