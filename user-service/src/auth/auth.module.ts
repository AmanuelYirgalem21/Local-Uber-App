import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { ConfigService } from '@nestjs/config';
import { AfroMessageService } from './messaging/afro-message.service';
import { TelegramGatewayService } from './messaging/telegram-gateway.service';
import { JwtModule, JwtModuleOptions } from '@nestjs/jwt';
import { z } from 'zod';

// Define Zod schema for environment variables
const envSchema = z.object({
  JWT_ACCESS_SECRET: z.string().min(1, 'JWT_ACCESS_SECRET is required'),
  JWT_REFRESH_EXPIRE: z
    .string()
    .transform((val) => parseInt(val, 10)) // Convert to number
    .refine((val) => !isNaN(val) && val > 0, 'JWT_REFRESH_EXPIRE must be a positive number')
});

@Module({
  imports: [
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: async (config: ConfigService): Promise<JwtModuleOptions> => {
        const env = envSchema.parse({
          JWT_ACCESS_SECRET: config.get<string>('JWT_ACCESS_SECRET'),
          JWT_REFRESH_EXPIRE: config.get<string>('JWT_REFRESH_EXPIRE'),
        });

        return {
          secret: env.JWT_ACCESS_SECRET,
          signOptions: { expiresIn: `${env.JWT_REFRESH_EXPIRE}m` || '15m' },
        };
      },
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, AfroMessageService, TelegramGatewayService],
})
export class AuthModule {}