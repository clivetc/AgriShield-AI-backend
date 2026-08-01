import { UnauthorizedException } from '@nestjs/common';
import type { ExecutionContext } from '@nestjs/common';
import type { JwtService } from '@nestjs/jwt';
import type { AppEnvironment } from '../../config/environment';
import { JwtAuthGuard } from './jwt-auth.guard';

function contextWithAuth(authorization?: string): ExecutionContext {
  return {
    switchToHttp: () => ({ getRequest: () => ({ headers: { authorization } }) })
  } as unknown as ExecutionContext;
}

const environment = {
  jwtSecret: 'test-only-secret-that-is-longer-than-32-characters',
  jwtAlgorithm: 'HS256'
} as AppEnvironment;

describe('JwtAuthGuard', () => {
  it('rejects a request without an Authorization header', async () => {
    const guard = new JwtAuthGuard({ verifyAsync: jest.fn() } as unknown as JwtService, environment);
    await expect(guard.canActivate(contextWithAuth(undefined))).rejects.toBeInstanceOf(
      UnauthorizedException
    );
  });

  it('rejects a non-Bearer scheme', async () => {
    const guard = new JwtAuthGuard({ verifyAsync: jest.fn() } as unknown as JwtService, environment);
    await expect(guard.canActivate(contextWithAuth('Basic abc'))).rejects.toBeInstanceOf(
      UnauthorizedException
    );
  });

  it('accepts a valid Bearer token with a subject', async () => {
    const verifyAsync = jest.fn().mockResolvedValue({ sub: 'farmer@agrishield.app', exp: 9_999_999_999 });
    const guard = new JwtAuthGuard({ verifyAsync } as unknown as JwtService, environment);

    await expect(guard.canActivate(contextWithAuth('Bearer good.token.here'))).resolves.toBe(true);
    expect(verifyAsync).toHaveBeenCalledWith('good.token.here', {
      secret: environment.jwtSecret,
      algorithms: [environment.jwtAlgorithm]
    });
  });

  it('rejects an invalid/expired token', async () => {
    const verifyAsync = jest.fn().mockRejectedValue(new Error('expired'));
    const guard = new JwtAuthGuard({ verifyAsync } as unknown as JwtService, environment);
    await expect(guard.canActivate(contextWithAuth('Bearer bad.token'))).rejects.toBeInstanceOf(
      UnauthorizedException
    );
  });

  it('rejects a token missing a subject', async () => {
    const verifyAsync = jest.fn().mockResolvedValue({ exp: 9_999_999_999 });
    const guard = new JwtAuthGuard({ verifyAsync } as unknown as JwtService, environment);
    await expect(guard.canActivate(contextWithAuth('Bearer no.sub'))).rejects.toBeInstanceOf(
      UnauthorizedException
    );
  });
});
