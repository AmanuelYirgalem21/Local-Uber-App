import jwt from 'jsonwebtoken';
import { ConfigService } from '@nestjs/config';
import { Injectable } from '@nestjs/common';

export interface AccessTokenPayload {
  driverId: string;
  deviceId: string;
}

@Injectable()
export class JwtUtils {
  constructor(private config: ConfigService) {}

  generateAccessToken(payload: AccessTokenPayload): string {
    const secret = this.config.get<string>('JWT_ACCESS_SECRET');
    const expiresIn = this.config.get<string>('JWT_ACCESS_EXPIRE', '15m');

    return jwt.sign(payload, secret, { expiresIn });
  }
  
  generateRefreshToken(payload: AccessTokenPayload): string {
    const secret = this.config.get<string>('JWT_REFRESH_SECRET');
    const expiresIn = this.config.get<string>('JWT_REFRESH_EXPIRE', '7d');
    return jwt.sign(payload, secret, { expiresIn });
}


  verifyAccessToken(token: string): AccessTokenPayload | null {
    try {
      const secret = this.config.get<string>('JWT_ACCESS_SECRET');
      return jwt.verify(token, secret) as AccessTokenPayload;
    } catch (err) {
      return null;
    }
  }
  
  verifyRefreshToken(token: string): AccessTokenPayload | null {
    try {
        console.log(token);
        const secret = this.config.get<string>('JWT_REFRESH_SECRET');
        return jwt.verify(token, secret) as AccessTokenPayload;
    } catch {
        return null;
    }
}
}
