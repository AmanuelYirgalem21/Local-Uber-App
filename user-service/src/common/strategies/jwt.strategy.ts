// import { Injectable, UnauthorizedException } from '@nestjs/common';
// import { PassportStrategy } from '@nestjs/passport';
// import { Strategy, ExtractJwt } from 'passport-jwt';
// import { ConfigService } from '@nestjs/config';
// import { PrismaService } from 'src/prisma/prisma.service';

// @Injectable()
// export class JwtStrategy extends PassportStrategy(Strategy) {
//   constructor(
//     private readonly config: ConfigService,
//     private readonly prisma: PrismaService,
//   ) {
//     super({
//       jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
//       ignoreExpiration: false,
//       secretOrKey: config.get<string>('JWT_ACCESS_SECRET')!,
//     });
//   }

//   async validate(payload: any) {
//     const driver = await this.prisma.driverInfo.findUnique({
//       where: { id: payload.driverId },
//     });

//     if (!driver) {
//       throw new UnauthorizedException('Driver not found');
//     }

//     return {
//       ...driver,
//       deviceId: payload.deviceId,
//   };

//   }
// }


// src/auth/jwt.strategy.ts
// import { Injectable, UnauthorizedException } from '@nestjs/common';
// import { PassportStrategy } from '@nestjs/passport';
// import { ExtractJwt, Strategy } from 'passport-jwt';
// import { ConfigService } from '@nestjs/config';
// import { PrismaService } from 'src/prisma/prisma.service';

// @Injectable()
// export class JwtStrategy extends PassportStrategy(Strategy) {
//   constructor(
//     private config: ConfigService,
//     private prisma: PrismaService,
//   ) {
//     super({
//       jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
//       ignoreExpiration: false,
//       secretOrKey: config.get<string>('JWT_ACCESS_SECRET')!,
//     });
//   }

// async validate(payload: { sub: string; userType: 'driver' | 'admin'; deviceId: string }) {
//   const { sub, userType, deviceId } = payload;

//   if (!sub || !userType || !deviceId) {
//     throw new UnauthorizedException('Invalid token');
//   }

//   const validRefresh = await this.prisma.refreshToken.findFirst({
//     where: {
//       [(userType === 'driver' ? 'driverId' : 'adminId')]: sub,
//       deviceId,
//       revoked: false,
//       expiresAt: { gt: new Date() },
//     },
//   });

//   if (!validRefresh) {
//     throw new UnauthorizedException('Invalid or revoked session');
//   }

//   const user = userType === 'driver'
//     ? await this.prisma.driverInfo.findUnique({ where: { id: sub } })
//     : await this.prisma.adminProfile.findUnique({ where: { id: sub } });

//   if (!user) throw new UnauthorizedException('User not found');

//   // FINAL CLEAN RETURN — no TS errors
//   const { id: _dbId, ...userWithoutId } = user;

//   return {
//     id: sub,           // ← source of truth = JWT sub
//     userType,
//     deviceId,
//     ...userWithoutId,  // ← safe spread
//   };
// }
// }


import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from 'src/prisma/prisma.service';
import { DriverInfo } from '@prisma/client';
import { AdminProfile } from '@prisma/client';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private readonly config: ConfigService,
    private readonly prisma: PrismaService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: config.get<string>('JWT_ACCESS_SECRET')!,
    });
  }

  async validate(payload: {
    sub: string;
    userType: 'driver' | 'admin';
    deviceId: string;
  }) {
    const { sub, userType, deviceId } = payload;

    if (!sub || !userType || !deviceId) {
      throw new UnauthorizedException('Invalid token payload');
    }

    // Map relation & ID field dynamically
    const relation = userType === 'driver' ? 'driver' : 'admin';
    const idField = userType === 'driver' ? 'driverId' : 'adminId';

    // Fetch session for device + non-revoked token
    const session = await this.prisma.refreshToken.findFirst({
      where: {
        [idField]: sub,
        deviceId,
        revoked: false,
        expiresAt: { gt: new Date() },
      },
      include: {
        [relation]: true,
      },
    });

    if (!session || !session[relation]) {
      throw new UnauthorizedException('Invalid or revoked session');
    }

    const rawUser = session[relation];

    // Type guard + business rules
    let safeUser: any;
    if (userType === 'driver') {
      const driver = rawUser as DriverInfo;
      if (driver.status === 'deleted') {
        throw new UnauthorizedException('Driver account deleted');
      }
      safeUser = { ...driver };
    } else {
      const admin = rawUser as AdminProfile;
      if (admin.status !== 'active') {
        throw new UnauthorizedException('Admin account not active');
      }
      const { password, ...rest } = admin;
      safeUser = rest;
    }

    // Return user object with JWT-sub id + device + type
    return {
      ...safeUser,
      userType,
      deviceId,
    };
  }
}

