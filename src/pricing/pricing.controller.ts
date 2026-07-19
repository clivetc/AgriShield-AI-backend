import { Controller, Get, Headers, Param, Res, UseGuards } from '@nestjs/common';
import type { Response } from 'express';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { sendProxyResponse } from '../common/http/proxy-response';
import type { MarketPriceResponse } from '../common/types/fastapi-contracts.type';
import { FastApiProxyService } from '../fastapi/fastapi-proxy.service';

@Controller('pricing')
@UseGuards(JwtAuthGuard)
export class PricingController {
  public constructor(private readonly fastApiProxy: FastApiProxyService) {}

  @Get(':crop')
  public async getPricing(
    @Param('crop') crop: string,
    @Headers('authorization') authorization: string | undefined,
    @Res({ passthrough: true }) response: Response,
  ): Promise<MarketPriceResponse> {
    const proxied = await this.fastApiProxy.get<MarketPriceResponse>(
      `/pricing/${encodeURIComponent(crop)}`,
      { authorization },
    );
    return sendProxyResponse(response, proxied);
  }
}
