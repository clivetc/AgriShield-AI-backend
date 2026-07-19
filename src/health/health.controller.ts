import { Controller, Get, Res } from '@nestjs/common';
import type { Response } from 'express';
import { sendProxyResponse } from '../common/http/proxy-response';
import { FastApiProxyService } from '../fastapi/fastapi-proxy.service';

@Controller()
export class HealthController {
  public constructor(private readonly fastApiProxy: FastApiProxyService) {}

  @Get('health')
  public async health(@Res({ passthrough: true }) response: Response): Promise<Record<string, string>> {
    const proxied = await this.fastApiProxy.get<Record<string, string>>('/health');
    return sendProxyResponse(response, proxied);
  }
}
