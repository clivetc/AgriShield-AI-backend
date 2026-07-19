import { Global, Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_ENVIRONMENT, createEnvironment } from './environment';

@Global()
@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true })],
  providers: [
    {
      provide: APP_ENVIRONMENT,
      inject: [ConfigService],
      useFactory: createEnvironment,
    },
  ],
  exports: [APP_ENVIRONMENT],
})
export class ApplicationConfigModule {}
