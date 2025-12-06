import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, ExtractJwt } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from 'src/prisma/prisma.service';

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

  async validate(payload: any) {
    console.log(payload);
    const driver = await this.prisma.driverCopy.findUnique({
      where: { id: payload.driverId },
    });

    if (!driver) {
      throw new UnauthorizedException('Driver not found');
    }

    console.log(driver);
    return {
      ...driver,
      deviceId: payload.deviceId,
  };

  }
}
