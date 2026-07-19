import type { Response } from 'express';
import type { ProxyResponse } from '../../fastapi/fastapi-proxy.service';

export function sendProxyResponse<T>(response: Response, proxied: ProxyResponse<T>): T {
  response.status(proxied.statusCode);
  return proxied.data;
}
