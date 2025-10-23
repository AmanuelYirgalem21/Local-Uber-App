import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { AfroMessageService } from './messaging/afro-message.service';
import { TelegramGatewayService } from './messaging/telegram-gateway.service';

@Module({
  controllers: [AuthController],
  providers: [AuthService, AfroMessageService, TelegramGatewayService],
})
export class AuthModule {}
