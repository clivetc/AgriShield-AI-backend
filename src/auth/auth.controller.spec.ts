import type { Response } from 'express';
import type { ProxyResponse } from '../fastapi/fastapi-proxy.service';
import { AuthController } from './auth.controller';

interface MockProxy {
  postJson: jest.Mock;
  postForm: jest.Mock;
}

function createResponse(): Response {
  return { status: jest.fn().mockReturnThis() } as unknown as Response;
}

function proxied<T>(data: T, statusCode = 200): ProxyResponse<T> {
  return { statusCode, data };
}

describe('AuthController', () => {
  let proxy: MockProxy;
  let controller: AuthController;

  beforeEach(() => {
    proxy = { postJson: jest.fn(), postForm: jest.fn() };
    controller = new AuthController(proxy as never);
  });

  it('proxies register as JSON to /auth/register', async () => {
    const body = { email: 'farmer@agrishield.app', password: 'FarmerMvp2026' };
    proxy.postJson.mockResolvedValue(proxied({ id: 'u1', email: body.email }, 201));
    const response = createResponse();

    const result = await controller.register(body as never, response);

    expect(proxy.postJson).toHaveBeenCalledWith('/auth/register', body);
    expect(response.status).toHaveBeenCalledWith(201);
    expect(result).toEqual({ id: 'u1', email: body.email });
  });

  it('converts login to form-encoded username/password for /auth/login', async () => {
    proxy.postForm.mockResolvedValue(
      proxied({ access_token: 'a', refresh_token: 'r', token_type: 'bearer' })
    );
    const response = createResponse();

    await controller.login(
      { username: 'farmer@agrishield.app', password: 'FarmerMvp2026' } as never,
      response
    );

    expect(proxy.postForm).toHaveBeenCalledTimes(1);
    const [path, form] = proxy.postForm.mock.calls[0] as [string, URLSearchParams];
    expect(path).toBe('/auth/login');
    expect(form.get('username')).toBe('farmer@agrishield.app');
    expect(form.get('password')).toBe('FarmerMvp2026');
  });

  it('proxies refresh as JSON to /auth/refresh', async () => {
    const body = { refresh_token: 'refresh-abc' };
    proxy.postJson.mockResolvedValue(
      proxied({ access_token: 'a2', refresh_token: 'r2', token_type: 'bearer' })
    );
    const response = createResponse();

    const result = await controller.refresh(body as never, response);

    expect(proxy.postJson).toHaveBeenCalledWith('/auth/refresh', body);
    expect(result.access_token).toBe('a2');
    expect(result.refresh_token).toBe('r2');
  });
});
