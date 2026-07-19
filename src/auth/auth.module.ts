import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { ApplicationConfigModule } from '../config/config.module';
import { APP_ENVIRONMENT, AppEnvironment } from '../config/environment';
import { FastApiModule } from '../fastapi/fastapi.module';
import { AuthController } from './auth.controller';
import { JwtAuthGuard } from './guards/jwt-auth.guard';

@Module({
  imports: [
    ApplicationConfigModule,
    FastApiModule,
    JwtModule.registerAsync({
      imports: [ApplicationConfigModule],
      inject: [APP_ENVIRONMENT],
      useFactory: (environment: AppEnvironment) => ({
        secret: environment.jwtSecret,
        signOptions: { algorithm: environment.jwtAlgorithm },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [JwtAuthGuard],
  exports: [JwtAuthGuard, JwtModule],
})
export class AuthModule {}
