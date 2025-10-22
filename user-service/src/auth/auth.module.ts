import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { AfroMessageService } from './afro-message.service';

@Module({
  controllers: [AuthController],
  providers: [AuthService, AfroMessageService],
})
export class AuthModule {}
