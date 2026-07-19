import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { FastApiProxyService } from './fastapi-proxy.service';

@Module({
  imports: [
    HttpModule.register({
      timeout: 15_000,
      maxRedirects: 0,
    }),
  ],
  providers: [FastApiProxyService],
  exports: [FastApiProxyService],
})
export class FastApiModule {}
