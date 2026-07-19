import { Controller, Get, Headers, Query, Res, UseGuards } from '@nestjs/common';
import type { Response } from 'express';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { sendProxyResponse } from '../common/http/proxy-response';
import type { WeatherResponse } from '../common/types/fastapi-contracts.type';
import { FastApiProxyService } from '../fastapi/fastapi-proxy.service';

@Controller('weather')
@UseGuards(JwtAuthGuard)
export class WeatherController {
  public constructor(private readonly fastApiProxy: FastApiProxyService) {}

  @Get()
  public async getWeather(
    @Query('location') location: string | undefined,
    @Headers('authorization') authorization: string | undefined,
    @Res({ passthrough: true }) response: Response,
  ): Promise<WeatherResponse> {
    const params = location === undefined ? undefined : { location };
    const proxied = await this.fastApiProxy.get<WeatherResponse>('/weather', {
      authorization,
      params,
    });
    return sendProxyResponse(response, proxied);
  }
}
