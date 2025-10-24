import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { AfroMessageService } from './messaging/afro-message.service';
import { TelegramGatewayService } from './messaging/telegram-gateway.service';
import * as bcrypt from "bcrypt";



@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private afroService: AfroMessageService,
    private telegramService: TelegramGatewayService,
  ) {}
  
  private async hashCode(plain: string) {
    const salt = await bcrypt.genSalt(10);
    return bcrypt.hash(plain, salt);
  }


async sendUserRequestedCode(phoneNumber: string, ttlMinutes = 3) {
  const existing = await this.prisma.verificationCodes.findFirst({
    where: {
      phoneNumber,
      expiresAt: { gt: new Date() },
    },
  });
  
  if (existing) {
    const remainingSeconds = Math.ceil(
      (existing.expiresAt.getTime() - Date.now()) / 1000,
    );
    return {
      ok: false,
      message: `A code has already been sent. Please wait ${remainingSeconds} seconds before requesting another.`,
    };
  }

  const ttl = ttlMinutes * 60 ;
  const code = Math.floor(1000 + Math.random() * 9000).toString();
  const codeHash = await this.hashCode(code);
  const expiresAt = new Date(Date.now() + (ttl * 1000));
  
  const record = await this.prisma.verificationCodes.upsert({
    where: {
      phoneNumber, 
    },
    update: {
      code: codeHash,
      expiresAt,
      createdAt: new Date(),
      issuedBy: 'self',
    },
    create: {
      phoneNumber,
      code: codeHash,
      issuedBy: 'self',
      expiresAt,
    },
  });
  try {
    const telegramResult = await this.telegramService.sendVerificationCode(phoneNumber, code, ttl);
    return {
      ok: true,
      message: 'Sent through Telegram',
    };
  } catch (telegramErr: any) {
    console.log(telegramErr);
    try {
      const smsResult = await this.afroService.sendVerficationCode( phoneNumber, code);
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


async verifyCode(phoneNumber: string, code: string) {
  const record = await this.prisma.verificationCodes.findUnique({
    where: { phoneNumber },
  });


  if (!record) {
    return { ok: false, message: 'No valid verification code found for this number.' };
  }
  
  const isValid = await bcrypt.compare(code, record.code);
  if (!isValid) {
    return { ok: false, message: 'Invalid verification code.' };
  }

  await this.prisma.verificationCodes.delete({
    where: { id: record.id },
  });
  return { ok: true, message: 'Phone number verified successfully.' };
}
}
