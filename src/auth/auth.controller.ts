import { Body, Controller, Post, Res } from '@nestjs/common';
import { Throttle, ThrottlerGuard } from '@nestjs/throttler';
import { UseGuards } from '@nestjs/common';
import type { Response } from 'express';
import type { RegisterResponse, TokenResponse } from '../common/types/fastapi-contracts.type';
import { FastApiProxyService, ProxyResponse } from '../fastapi/fastapi-proxy.service';
import { LoginDto } from './dto/login.dto';
import { RefreshDto } from './dto/refresh.dto';
import { RegisterDto } from './dto/register.dto';

// Auth is a brute-force target: cap to 10 attempts/minute per client on top of the
// global limit.
@Controller('auth')
@UseGuards(ThrottlerGuard)
@Throttle({ default: { ttl: 60_000, limit: 10 } })
export class AuthController {
  public constructor(private readonly fastApiProxy: FastApiProxyService) {}

  @Post('register')
  public async register(
    @Body() body: RegisterDto,
    @Res({ passthrough: true }) response: Response,
  ): Promise<RegisterResponse> {
    const proxied = await this.fastApiProxy.postJson<RegisterResponse>('/auth/register', body);
    return this.send(response, proxied);
  }

  @Post('login')
  public async login(
    @Body() body: LoginDto,
    @Res({ passthrough: true }) response: Response,
  ): Promise<TokenResponse> {
    const form = new URLSearchParams();
    form.set('username', body.username);
    form.set('password', body.password);
    this.appendOptionalFormValue(form, 'scope', body.scope);
    this.appendOptionalFormValue(form, 'grant_type', body.grant_type);
    this.appendOptionalFormValue(form, 'client_id', body.client_id);
    this.appendOptionalFormValue(form, 'client_secret', body.client_secret);

    const proxied = await this.fastApiProxy.postForm<TokenResponse>('/auth/login', form);
    return this.send(response, proxied);
  }

  @Post('refresh')
  public async refresh(
    @Body() body: RefreshDto,
    @Res({ passthrough: true }) response: Response,
  ): Promise<TokenResponse> {
    const proxied = await this.fastApiProxy.postJson<TokenResponse>('/auth/refresh', body);
    return this.send(response, proxied);
  }

  private appendOptionalFormValue(form: URLSearchParams, key: string, value?: string): void {
    if (value !== undefined) {
      form.set(key, value);
    }
  }

  private send<T>(response: Response, proxied: ProxyResponse<T>): T {
    response.status(proxied.statusCode);
    return proxied.data;
  }
}
