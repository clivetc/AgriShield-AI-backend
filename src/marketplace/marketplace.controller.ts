import { Body, Controller, Get, Headers, Post, Query, Res, UseGuards } from '@nestjs/common';
import type { Response } from 'express';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { sendProxyResponse } from '../common/http/proxy-response';
import type {
  ListingResponse,
  QuoteRequestResponse,
} from '../common/types/fastapi-contracts.type';
import { FastApiProxyService } from '../fastapi/fastapi-proxy.service';
import { CreateListingDto } from './dto/create-listing.dto';
import { CreateQuoteRequestDto } from './dto/create-quote-request.dto';

@Controller('marketplace')
@UseGuards(JwtAuthGuard)
export class MarketplaceController {
  public constructor(private readonly fastApiProxy: FastApiProxyService) {}

  @Post('listings')
  public async createListing(
    @Body() body: CreateListingDto,
    @Headers('authorization') authorization: string | undefined,
    @Res({ passthrough: true }) response: Response,
  ): Promise<ListingResponse> {
    const proxied = await this.fastApiProxy.postJson<ListingResponse>(
      '/marketplace/listings',
      body,
      { authorization },
    );
    return sendProxyResponse(response, proxied);
  }

  @Get('listings')
  public async listListings(
    @Headers('authorization') authorization: string | undefined,
    @Res({ passthrough: true }) response: Response,
    @Query('mine') mine?: string,
  ): Promise<ListingResponse[]> {
    const proxied = await this.fastApiProxy.get<ListingResponse[]>('/marketplace/listings', {
      authorization,
      params: mine === 'true' ? { mine: 'true' } : undefined,
    });
    return sendProxyResponse(response, proxied);
  }

  @Post('quote-requests')
  public async createQuoteRequest(
    @Body() body: CreateQuoteRequestDto,
    @Headers('authorization') authorization: string | undefined,
    @Res({ passthrough: true }) response: Response,
  ): Promise<QuoteRequestResponse> {
    const proxied = await this.fastApiProxy.postJson<QuoteRequestResponse>(
      '/marketplace/quote-requests',
      body,
      { authorization },
    );
    return sendProxyResponse(response, proxied);
  }

  @Get('quote-requests')
  public async listQuoteRequests(
    @Headers('authorization') authorization: string | undefined,
    @Res({ passthrough: true }) response: Response,
  ): Promise<QuoteRequestResponse[]> {
    const proxied = await this.fastApiProxy.get<QuoteRequestResponse[]>(
      '/marketplace/quote-requests',
      { authorization },
    );
    return sendProxyResponse(response, proxied);
  }
}
