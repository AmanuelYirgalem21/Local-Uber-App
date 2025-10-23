import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { AfroMessageService } from './messaging/afro-message.service';
import { TelegramGatewayService } from './messaging/telegram-gateway.service';


@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private afroService: AfroMessageService,
    private telegramService: TelegramGatewayService,
  ) {}


async sendUserRequestedCode(phoneNumber: string) {

    try {
      const telegramResult = await this.telegramService.sendVerificationCode(phoneNumber);
      return {
        ok: true,
        message: 'Sent through Telegram',
      };
    } catch (telegramErr: any) {
      try {
        const smsResult = await this.afroService.sendVerficationCode( phoneNumber,);
        return {
          ok: true,
          message: 'Sent through SMS',
        };
      } catch (smsErr: any) {
        return {
          ok: false,
          message: 'Error sending verification code. Please try again.',
        };
      }
    }



}

async generateAdminRequestedCode(phoneNumber: string){}


async verifyCode(id:number, code:string){}
}
