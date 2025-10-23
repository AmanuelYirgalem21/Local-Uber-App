import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import * as bcrypt from "bcrypt";
import { AfroMessageService } from './afro-message.service';


@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private afroService: AfroMessageService,
  ) {}

private async hashCode(plain: string) {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(plain, salt);
}

async generateUserRequestedCode(phoneNumber: string, ttlMinutes = 1) {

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

  const code = Math.floor(1000 + Math.random() * 9000).toString();
  const codeHash = await this.hashCode(code);
  const expiresAt = new Date(Date.now() + ttlMinutes * 60 * 1000);

  const record = await this.prisma.verificationCodes.create({
    data: {
      phoneNumber,
      code: codeHash,
      issuedBy: "self",
      expiresAt,
    },
  });
  
    const smsResult = await this.afroService.sendSms(phoneNumber, `Your Mach-Taxi Meter verification code is: ${code}`);

  if (!smsResult.ok) {
    await this.prisma.verificationCodes.delete({
      where: { id: record.id },
    });

    return {
      ok: false,
      message: 'Error sending SMS. Please try again.',
    };
  }

  return {
    ok: true,
    id: record.id,
  };
}

async generateAdminRequestedCode(phoneNumber: string){}


async verifyCode(id:number, code:string){}
}
