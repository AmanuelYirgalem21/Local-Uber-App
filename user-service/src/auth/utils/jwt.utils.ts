import jwt from 'jsonwebtoken';
import { ConfigService } from '@nestjs/config';
import { Injectable } from '@nestjs/common';
import { randomBytes } from 'crypto';


export interface AccessTokenPayload {
  driverId: string;
}

@Injectable()
export class JwtUtils {
  constructor(private config: ConfigService) {}

  generateAccessToken(payload: AccessTokenPayload): string {
    const secret = this.config.get<string>('JWT_ACCESS_SECRET');
    const expiresIn = this.config.get<string>('JWT_ACCESS_EXPIRE', '15m');

    return jwt.sign(payload, secret, { expiresIn });
  }
  
  generateRefreshToken(): string {
    return randomBytes(64).toString('hex');
}

  verifyAccessToken(token: string): AccessTokenPayload | null {
    try {
      const secret = this.config.get<string>('JWT_ACCESS_SECRET');
      return jwt.verify(token, secret) as AccessTokenPayload;
    } catch (err) {
      return null;
    }
  }
  
}
