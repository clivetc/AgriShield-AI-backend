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
import type { ScanDiagnosisResponse, ScanUploadResponse } from '../common/types/fastapi-contracts.type';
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
    @Headers('authorization') authorization: string | undefined,
    @Res({ passthrough: true }) response: Response,
  ): Promise<ScanUploadResponse> {
    if (!photo) {
      throw new BadRequestException({ detail: 'photo is required.' });
    }
    if (cropHint !== undefined && typeof cropHint !== 'string') {
      throw new BadRequestException({ detail: 'crop_hint must be a string.' });
    }

    const proxied = await this.fastApiProxy.postScan<ScanUploadResponse>({
      buffer: photo.buffer,
      originalName: photo.originalname,
      mimeType: photo.mimetype,
      cropHint,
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
    const proxied = await this.fastApiProxy.get<ScanDiagnosisResponse>(`/scans/${encodeURIComponent(id)}`, {
      authorization,
    });
    return sendProxyResponse(response, proxied);
  }
}
