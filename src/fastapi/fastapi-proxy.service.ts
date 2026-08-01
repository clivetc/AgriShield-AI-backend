import { HttpService } from '@nestjs/axios';
import { BadGatewayException, HttpException, Inject, Injectable } from '@nestjs/common';
import axios, { type AxiosRequestConfig } from 'axios';
import FormData from 'form-data';
import { firstValueFrom } from 'rxjs';
import { APP_ENVIRONMENT, AppEnvironment } from '../config/environment';
import { isFastApiError } from '../common/types/fastapi-error.type';

export interface ProxyResponse<T> {
  statusCode: number;
  data: T;
}

interface ScanUploadInput {
  buffer: Buffer;
  originalName: string;
  mimeType: string;
  cropHint?: string;
  latitude?: string;
  longitude?: string;
  authorization?: string;
}

@Injectable()
export class FastApiProxyService {
  public constructor(
    private readonly httpService: HttpService,
    @Inject(APP_ENVIRONMENT) private readonly environment: AppEnvironment,
  ) {}

  public async get<T>(
    path: string,
    options?: { authorization?: string; params?: Record<string, string> },
  ): Promise<ProxyResponse<T>> {
    return this.request<T>({
      method: 'GET',
      url: path,
      headers: this.authorizationHeaders(options?.authorization),
      params: options?.params,
    });
  }

  public async postJson<T>(
    path: string,
    body: object,
    options?: { authorization?: string },
  ): Promise<ProxyResponse<T>> {
    return this.request<T>({
      method: 'POST',
      url: path,
      data: body,
      headers: {
        'Content-Type': 'application/json',
        ...this.authorizationHeaders(options?.authorization),
      },
    });
  }

  public async postForm<T>(path: string, form: URLSearchParams): Promise<ProxyResponse<T>> {
    return this.request<T>({
      method: 'POST',
      url: path,
      data: form.toString(),
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    });
  }

  public async postScan<T>(input: ScanUploadInput): Promise<ProxyResponse<T>> {
    const form = new FormData();
    form.append('photo', input.buffer, {
      filename: input.originalName,
      contentType: input.mimeType,
    });
    if (input.cropHint?.trim()) {
      form.append('crop_hint', input.cropHint.trim());
    }
    if (input.latitude !== undefined) {
      form.append('latitude', input.latitude);
    }
    if (input.longitude !== undefined) {
      form.append('longitude', input.longitude);
    }

    return this.request<T>({
      method: 'POST',
      url: '/scans',
      data: form,
      headers: {
        ...form.getHeaders(),
        ...this.authorizationHeaders(input.authorization),
      },
    });
  }

  private async request<T>(config: AxiosRequestConfig): Promise<ProxyResponse<T>> {
    try {
      const response = await firstValueFrom(
        this.httpService.request<T>({
          ...config,
          baseURL: this.environment.fastApiBaseUrl,
          validateStatus: () => true,
        }),
      );
      if (response.status >= 400) {
        throw new HttpException(this.toHttpResponse(response.data), response.status);
      }

      return { statusCode: response.status, data: response.data };
    } catch (error: unknown) {
      if (error instanceof HttpException) {
        throw error;
      }
      if (axios.isAxiosError(error) && error.response) {
        throw new HttpException(this.toHttpResponse(error.response.data), error.response.status);
      }
      throw new BadGatewayException({ detail: 'FastAPI service is unavailable.' });
    }
  }

  private toHttpResponse(value: unknown): object | string {
    if (typeof value === 'string' || isFastApiError(value)) {
      return value;
    }
    if (typeof value === 'object' && value !== null) {
      return value;
    }
    return { detail: 'FastAPI returned an invalid error response.' };
  }

  private authorizationHeaders(authorization?: string): Record<string, string> {
    return authorization ? { authorization } : {};
  }
}
