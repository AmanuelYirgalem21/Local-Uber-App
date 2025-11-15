import { Injectable, Inject, NotFoundException, UnauthorizedException, BadRequestException, InternalServerErrorException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { AfroMessageService } from './messaging/afro-message.service';
import { TelegramGatewayService } from './messaging/telegram-gateway.service';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { v4 as uuidv4} from 'uuid';
import * as bcrypt from "bcrypt";
import { ClientProxy } from '@nestjs/microservices';
import { EmailService } from './messaging/email.service';




@Injectable()
export class AuthService {
  constructor(
    @Inject('TRIP_SERVICE') private tripClient: ClientProxy,
    private prisma: PrismaService,
    private afroService: AfroMessageService,
    private telegramService: TelegramGatewayService,
    private jwtService: JwtService,
    private config: ConfigService,
    private emailService: EmailService
  ) {}





  
  private async hashCode(plain: string) {
    const salt = await bcrypt.genSalt(10);
    return bcrypt.hash(plain, salt);
  }





async generateAndStoreRefreshToken(
  userId: string,                   
  deviceId: string,
  userType: 'driver' | 'admin',
) {
  // Check if a token already exists for this user + device
  const existing = await this.prisma.refreshToken.findFirst({
    where: {
      deviceId,
      OR: [
        { driverId: userId },
        { adminId: userId },
      ],
    },
  });

  if (existing?.revoked) {
    throw new ForbiddenException('You are not allowed to log in from this device.');
  }

  const refreshToken = uuidv4();
  const refreshTokenHash = await this.hashCode(refreshToken);

  const expiresInDays = parseInt(this.config.get<string>('JWT_REFRESH_EXPIRE') || '7');
  const expiresAt = new Date(Date.now() + expiresInDays * 24 * 60 * 60 * 1000);

  // Upsert token record
  if (userType === 'driver') {
    await this.prisma.refreshToken.upsert({
      where: { driverId_deviceId: { driverId: userId, deviceId } },
      update: {
        token: refreshTokenHash,
        expiresAt,
        userType,
      },
      create: {
        driverId: userId,
        deviceId,
        token: refreshTokenHash,
        expiresAt,
        userType,
      },
    });
  } else if (userType === 'admin') {
    await this.prisma.refreshToken.upsert({
      where: { adminId_deviceId: { adminId: userId, deviceId } },
      update: {
        token: refreshTokenHash,
        expiresAt,
        userType,
      },
      create: {
        adminId: userId,
        deviceId,
        token: refreshTokenHash,
        expiresAt,
        userType,
      },
    });
  }

  return refreshToken;
}











async sendOTPCode(phoneNumber: string, ttlMinutes = 3) {
  const existing = await this.prisma.verificationCodes.findUnique({
    where: { phoneNumber },
  });
  
  if (existing) {
    const remaining = 60 - Math.floor((Date.now() - existing.createdAt.getTime()) / 1000);
    if (remaining > 0)
      throw new BadRequestException(`Please wait ${remaining} seconds before requesting another code.`);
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
    return { message: 'Sent through Telegram' };

  } catch (telegramErr: any) {
    try {
      const smsResult = await this.afroService.sendVerficationCode( phoneNumber, code);
      return { message: 'Sent through SMS' };
    } catch (smsErr: any) {
      throw new InternalServerErrorException( 'Error sending verification code. Please try again.');

    }
}

}










async generateAdminRequestedCode(phoneNumber: string){}









async verifyOTPCode(phoneNumber: string, code: string, deviceId: string) {
  const record = await this.prisma.verificationCodes.findUnique({
    where: { phoneNumber },
  });

  if (!record) {
    throw new NotFoundException('No valid verification code found for this number.');
  }

  const isValid = await bcrypt.compare(code, record.code);
  if (!isValid) {
    throw new UnauthorizedException('Invalid verification code.');
  }

  await this.prisma.verificationCodes.delete({
    where: { id: record.id },
  });

  let driver = await this.prisma.driverInfo.findUnique({
    where: { phoneNumber },
    include: { penalties: true },
  });

  if (!driver) {
    driver = await this.prisma.driverInfo.create({
      data: {
        phoneNumber,
        status: 'initialized',
      },
      include: { penalties: true },
    });
  }

  const existingDevice = await this.prisma.driverDevice.findUnique({
    where: {
      driverId_deviceId: { driverId: driver.id, deviceId },
    },
  });

  if (!existingDevice) {
    await this.prisma.driverDevice.create({
      data: {
        driverId: driver.id,
        deviceId,
        state: 'offline',
      },
    });
  }

  const accessToken = await this.jwtService.signAsync({
    driverId: driver.id,
    deviceId,
    userType: 'driver',
  });

  const refreshToken = await this.generateAndStoreRefreshToken(
    driver.id,
    deviceId,
    'driver',
  );


  let penaltyResponse: any = null;

  if (
    driver.penalties &&
    (driver.status === 'suspended' || driver.status === 'terminated')
  ) {
    penaltyResponse = {
      title: driver.penalties.title,
      type: driver.penalties.type,
      description: driver.penalties.description,
      startAt: driver.penalties.startAt,
      endAt: driver.penalties.endAt ?? null, 
    };
  }

  return {
    message: 'Phone verified successfully.',
    data: {
      driver: {
        id: driver.id,
        status: driver.status,
        ...(driver.rejectionReason && { rejectionReason: driver.rejectionReason }),
        ...(penaltyResponse && { penalty: penaltyResponse }),
      },
      accessToken,
      refreshToken,
    },
  };
}



// async refreshAccessToken(userId: string, deviceId: string, refreshToken: string) {
  
//   const tokenRecord = await this.prisma.refreshToken.findFirst({
//     where: {
//       deviceId,
//       OR: [
//         { driverId: userId },
//         { adminId: userId },
//       ],
//     },
//   });


//   if (!tokenRecord) throw new NotFoundException('Refresh token not found');

//   const isValid = await bcrypt.compare(refreshToken, tokenRecord.token);
//   if (!isValid) throw new UnauthorizedException('Invalid refresh token');

    
//   if (tokenRecord.revoked)
//     throw new ForbiddenException('You are not allowed to log in from this device.');
  
//   if (tokenRecord.expiresAt < new Date())
//     throw new UnauthorizedException('Refresh token has expired. Please log in again.');

//   const newAccessToken = await this.jwtService.signAsync({
//     userId,
//     deviceId,
//     userType: tokenRecord.userType, // driver or admin
//   });

//   const newRefreshToken = await this.generateAndStoreRefreshToken(
//     userId,
//     deviceId,
//     tokenRecord.userType,   
//   );
    
//   return {
//     message: 'Access token refreshed successfully',
//     data: {
//       userId,
//       accessToken: newAccessToken,
//       refreshToken: newRefreshToken,
//     },
//   };
// }




async refreshAccessToken(refreshToken: string, deviceId: string) {

  const payload = await this.jwtService.verifyAsync<{ userId: string; userType: 'driver' | 'admin' }>(
    refreshToken,
    { secret: this.config.get('JWT_REFRESH_SECRET') },
  );

  const { userId, userType } = payload;

  const tokenRecord = await this.prisma.refreshToken.findFirst({
    where: {
      deviceId,
      revoked: false,
      OR: [
        { driverId: userType === 'driver' ? userId : undefined },
        { adminId: userType === 'admin' ? userId : undefined },
      ],
    },
  });

  if (!tokenRecord || tokenRecord.expiresAt < new Date()) {
    throw new UnauthorizedException('Invalid refresh token');
  }

  // 3️⃣ Validate token hash
  const isValid = await bcrypt.compare(refreshToken, tokenRecord.token);
  if (!isValid) {
    throw new UnauthorizedException('Invalid refresh token');
  }

  // 4️⃣ Revoke/delete old token
  await this.prisma.refreshToken.delete({ where: { id: tokenRecord.id } });

  // 5️⃣ Generate new tokens
  const newAccessToken = await this.jwtService.signAsync({
    userId,
    userType,
  });

  const newRefreshToken = await this.generateAndStoreRefreshToken(
    userId,
    deviceId,
    userType,
  );

  // 6️⃣ Return response
  return {
    message: 'Access token refreshed successfully',
    data: {
      userId,
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
    },
  };
}











// async generateActivationCode(driverId: string) {
  
//   const driver = await this.prisma.driverInfo.findFirst({
//     where: {
//       id: driverId,
//       status: 'completed',
//     },
//   });

  
//   if (!driver) {
//     throw new Error('Driver not found');
//   }
  
//   const updatedDriver = await this.prisma.driverInfo.update({
//   where: { id: driverId },
//   data: { 
//     status: 'approved',
//     approvedAt: new Date(), 
//   },
// });
//   const { phoneNumber } = driver;
  
//   console.log(phoneNumber); 
  
  
//   let ttlSeconds = 30* 24 * 60 * 60; 
//   const code = Math.floor(10000000 + Math.random() * 90000000).toString();
//   const expiresAt = new Date(Date.now() + ttlSeconds  * 1000);
  
//   const existingActiveOrUsed = await this.prisma.activationCodes.findFirst({
//     where: {
//       driverId,
//       status: { in: ['active', 'used'] },
//     },
//   });

// let activationRecordId: string;

// if (existingActiveOrUsed?.status === 'active') {
//   const updated = await this.prisma.activationCodes.update({
//     where: { id: existingActiveOrUsed.id },
//     data: { code, expiresAt },
//   });
  
//   activationRecordId = updated.id;

// } else if (existingActiveOrUsed?.status === 'used') {
//   throw new Error('You cannot create a code for a user who is already active.');
// } else {
//   const created = await this.prisma.activationCodes.create({
//     data: { driverId, code, expiresAt },
//   });
//   activationRecordId = created.id;

// }


//     try {
//     const telegramResult = await this.telegramService.sendVerificationCode(phoneNumber, code, ttlSeconds = 300);
//     await this.prisma.activationCodes.update({
//       where: { id: activationRecordId },
//       data: { channel: 'telegram' },
//     });

//     return {
//       ok: true,
//       message: 'Sent through Telegram',
//     };
//   } catch (telegramErr: any) {
//     console.log(telegramErr);
//     try {
//       const smsResult = await this.afroService.sendVerficationCode( phoneNumber, code);
//       await this.prisma.activationCodes.update({
//         where: { id: activationRecordId },
//         data: { channel: 'sms' },
//       });

//       return {
//         ok: true,
//         message: 'Sent through SMS',
//       };
//     } catch (smsErr: any) {
//       await this.prisma.activationCodes.delete({
//         where: { id: activationRecordId },
//       });

//       await this.prisma.driverInfo.update({
//         where: { id: driverId },
//         data: { status: 'completed' },
//   });
      
//       return { ok: false, message: 'Error sending verification code. Please try again.' };
//     }
// }


// }


async approveDriverAndSendCode(driverId: string) {
  // 1️⃣ Check if driver exists and is completed
  const driver = await this.prisma.driverInfo.findFirst({
    where: {
      id: driverId,
      status: 'completed',
    },
  });

  if (!driver) {
    throw new NotFoundException('Driver not found or already approved/rejected.');
  }

  // 2️⃣ Update driver status to approved
  await this.prisma.driverInfo.update({
    where: { id: driverId },
    data: { 
      status: 'approved',
      approvedAt: new Date(),
      rejectionReason: null, // clear previous rejection if any
    },
  });

  const { phoneNumber } = driver;

  // 3️⃣ Generate activation code
  const ttlSeconds = 30 * 24 * 60 * 60; // 30 days
  const code = Math.floor(10000000 + Math.random() * 90000000).toString();
  const expiresAt = new Date(Date.now() + ttlSeconds * 1000);

  // 4️⃣ Check for existing codes
  const existing = await this.prisma.activationCodes.findFirst({
    where: {
      driverId,
      status: { in: ['active', 'used'] },
    },
  });

  let activationRecord;

  if (existing?.status === 'active') {
    activationRecord = await this.prisma.activationCodes.update({
      where: { id: existing.id },
      data: { code, expiresAt },
    });
  } else if (existing?.status === 'used') {
    throw new BadRequestException('Driver already has an active code.');
  } else {
    activationRecord = await this.prisma.activationCodes.create({
      data: { driverId, code, expiresAt },
    });
  }

  // 5️⃣ Send via Telegram/SMS
  let method: 'telegram' | 'sms' = 'telegram';
  try {
    await this.telegramService.sendVerificationCode(phoneNumber, code, 300);
  } catch (telegramErr) {
    try {
      await this.afroService.sendVerficationCode(phoneNumber, code);
      method = 'sms';
    } catch (smsErr) {
      // rollback activation code and driver status
      await this.prisma.activationCodes.delete({ where: { id: activationRecord.id } });
      await this.prisma.driverInfo.update({
        where: { id: driverId },
        data: { status: 'completed' },
      });
      throw new InternalServerErrorException('Failed to send activation code via Telegram and SMS.');
    }
  }

  // 6️⃣ Update channel used
  await this.prisma.activationCodes.update({
    where: { id: activationRecord.id },
    data: { channel: method },
  });

  // 7️⃣ Return activation info
  return {
    ok: true,
    message: `Activation code sent via ${method}`,
    activationCode: code,
    expiresAt,
    driverId,
    phoneNumber,
    status: 'approved',
  };
}








async rejectDriverRequest(driverId: string, rejectionReason: string) {
  // Find the driver with status 'completed' (pending approval)
  const driver = await this.prisma.driverInfo.findFirst({
    where: { id: driverId, status: 'completed' },
  });

  if (!driver) {
    throw new NotFoundException('Driver not found or already processed.');
  }

  // Update driver status to 'rejected' and store reason
  const updatedDriver = await this.prisma.driverInfo.update({
    where: { id: driverId },
    data: {
      status: 'rejected',
      rejectionReason,
    },
  });

  return {
    ok: true,
    message: 'Driver request rejected successfully.',
    driverId: updatedDriver.id,
    status: updatedDriver.status,
    rejectionReason: updatedDriver.rejectionReason,
  };
}






async activate (driverInfo:any, code:string){


  const existingActive = await this.prisma.activationCodes.findFirst({
    where: {
      driverId : driverInfo.id,
      expiresAt: { gt: new Date() }, 
      status: 'active',               
  },
});

  if (!existingActive) {
    return { ok: false, message: 'No valid activation code found for this user.' };
  }
  
  if (existingActive.code !== code) {
    return { ok: false, message: 'Invalid activation code.' };
  }
  
  await this.prisma.activationCodes.update({
    where: { id: existingActive.id },
    data: { status: 'used' },
  });
  
  const driver = await this.prisma.driverInfo.update({
    where: { id: driverInfo.id },
    data: { status: 'active' },
  });
  
  const driverDevice = await this.prisma.driverDevice.findUnique({
    where: {
      driverId_deviceId: {
        driverId: driverInfo.id,
        deviceId: driverInfo.deviceId,
      },
    },
  });

  if (!driverDevice) {
  throw new Error('Driver device not found');
}
  
  const payload = {
    driverId: driverInfo.id,
    deviceId: driverDevice.deviceId,
    fullName: driverInfo.fullName,
    phoneNumber: driverInfo.phoneNumber,
    photo: driverInfo.photo,
    status: driver.status,
    state: driverDevice?.state,
  };
  
  this.tripClient.emit('driver.activated', payload);
  
  return driver;  
}











async adminLogin(email: string, password: string, deviceId: string) {
    const admin = await this.prisma.adminProfile.findUnique({ where: { email } });
    if (!admin) throw new NotFoundException('Admin not found.');

    if (!admin.password) {
    throw new UnauthorizedException('Password not set for this admin.');
}

    const isMatch = await bcrypt.compare(password, admin.password);
    if (!isMatch) throw new UnauthorizedException('Invalid credentials.');

    if (admin.status !== 'active') {
      throw new UnauthorizedException('Account is not active.');
    }

  const accessToken = await this.jwtService.signAsync({ adminId: admin.id, deviceId });
  const refreshToken = await this.generateAndStoreRefreshToken(admin.id, deviceId, 'admin');

    return {
      ok: true,
      message: 'Login successful.',
      admin: {
        id: admin.id,
        fullName: admin.fullName,
        email: admin.email,
        type: admin.type,
      },
      accessToken,
      refreshToken,
    };
  }
  
  









  async adminForgotPassword(email: string) {
    const admin = await this.prisma.adminProfile.findUnique({ where: { email } });
    if (!admin) throw new NotFoundException('Admin not found.');
  
    const token = uuidv4();
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000); 
    
    await this.prisma.adminPasswordResetToken.upsert({
      where: { adminId: admin.id },
      update: { token, expiresAt },
      create: { adminId: admin.id, token, expiresAt },
    });
    
    try {
      const resetUrl = `https://your-frontend/reset-password?token=${token}`;
      await this.emailService.sendEmail({
        email: admin.email,
        subject: 'Password Reset Request',
        html: `<p>Click <a href="${resetUrl}">here</a> to reset your password.</p>
             <p>This link will expire in 15 minutes.</p>`,
      });
      } catch (error) {
        throw new BadRequestException('Failed to send password reset email.');
    }

    return { ok: true, message: 'Password reset link sent to email.' };
  }
  
  
  
  
  


  
  
  
  async adminResetPassword(token: string, newPassword: string) {
    const record = await this.prisma.adminPasswordResetToken.findUnique({
      where: { token },
      include: { admin: true },
    });
    
    if (!record) throw new BadRequestException('Invalid token.');
    if (record.expiresAt < new Date()) {
      throw new BadRequestException('Reset token expired.');
    }
    

    const isFirstTime = !record.admin.verifiedAt;

    const hashedPassword = await this.hashCode(newPassword);
    await this.prisma.adminProfile.update({
      where: { id: record.adminId },
      data: {
        password: hashedPassword,
        status: 'active',
      ...(isFirstTime ? { verifiedAt: new Date() } : {}),
      },
    });

    await this.prisma.adminPasswordResetToken.delete({ where: { token } });

    return { ok: true, message: 'Password reset successful.' };
  }









}
