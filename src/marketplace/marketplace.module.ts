import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { FastApiModule } from '../fastapi/fastapi.module';
import { MarketplaceController } from './marketplace.controller';

@Module({
  imports: [AuthModule, FastApiModule],
  controllers: [MarketplaceController],
})
export class MarketplaceModule {}
