import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { ConfigService } from '@nestjs/config';
import { AfroMessageService } from './messaging/afro-message.service';
import { TelegramGatewayService } from './messaging/telegram-gateway.service';
import { JwtModule } from '@nestjs/jwt';
@Module({
  imports: [
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: async (config: ConfigService) => ({
        secret: config.get<string>('JWT_ACCESS_SECRET'),
        signOptions: { expiresIn: config.get<string>('JWT_ACCESS_EXPIRE', '15m') },
      }),
    }),],
  controllers: [AuthController],
  providers: [AuthService, AfroMessageService, TelegramGatewayService, ],
})
export class AuthModule {}
