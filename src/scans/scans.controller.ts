import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Headers,
  Param,
  Post,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Response } from 'express';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { sendProxyResponse } from '../common/http/proxy-response';
import type {
  ScanDiagnosisResponse,
  ScanSummaryResponse,
  ScanUploadResponse,
} from '../common/types/fastapi-contracts.type';
import { FastApiProxyService } from '../fastapi/fastapi-proxy.service';

@Controller('scans')
@UseGuards(JwtAuthGuard)
export class ScansController {
  public constructor(private readonly fastApiProxy: FastApiProxyService) {}

  @Post()
  @UseInterceptors(FileInterceptor('photo'))
  public async createScan(
    @UploadedFile() photo: Express.Multer.File | undefined,
    @Body('crop_hint') cropHint: unknown,
    @Body('latitude') latitude: unknown,
    @Body('longitude') longitude: unknown,
    @Headers('authorization') authorization: string | undefined,
    @Res({ passthrough: true }) response: Response,
  ): Promise<ScanUploadResponse> {
    if (!photo) {
      throw new BadRequestException({ detail: 'photo is required.' });
    }
    if (cropHint !== undefined && typeof cropHint !== 'string') {
      throw new BadRequestException({ detail: 'crop_hint must be a string.' });
    }
    if (latitude !== undefined && typeof latitude !== 'string') {
      throw new BadRequestException({ detail: 'latitude must be a string.' });
    }
    if (longitude !== undefined && typeof longitude !== 'string') {
      throw new BadRequestException({ detail: 'longitude must be a string.' });
    }

    const proxied = await this.fastApiProxy.postScan<ScanUploadResponse>({
      buffer: photo.buffer,
      originalName: photo.originalname,
      mimeType: photo.mimetype,
      cropHint,
      latitude,
      longitude,
      authorization,
    });
    return sendProxyResponse(response, proxied);
  }

  @Get()
  public async listScans(
    @Headers('authorization') authorization: string | undefined,
    @Res({ passthrough: true }) response: Response,
  ): Promise<ScanSummaryResponse[]> {
    const proxied = await this.fastApiProxy.get<ScanSummaryResponse[]>('/scans', {
      authorization,
    });
    return sendProxyResponse(response, proxied);
  }

  @Get(':id')
  public async getScan(
    @Param('id') id: string,
    @Headers('authorization') authorization: string | undefined,
    @Res({ passthrough: true }) response: Response,
  ): Promise<ScanDiagnosisResponse> {
    const proxied = await this.fastApiProxy.get<ScanDiagnosisResponse>(
      `/scans/${encodeURIComponent(id)}`,
      {
        authorization,
      },
    );
    return sendProxyResponse(response, proxied);
  }
}
