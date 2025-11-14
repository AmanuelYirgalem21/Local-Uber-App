import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { ConfigService } from '@nestjs/config';
import { AfroMessageService } from './messaging/afro-message.service';
import { TelegramGatewayService } from './messaging/telegram-gateway.service';
import { EmailService } from './messaging/email.service';
import { JwtModule, JwtModuleOptions } from '@nestjs/jwt';
import { AwsCsvService } from 'src/common/utilities/aws-csv.service';
import { AwsUploadService } from 'src/common/utilities/aws-upload.service';
import { z } from 'zod';


@Module({
  imports: [
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const secret = configService.get<string>('JWT_ACCESS_SECRET');
        const expireMinutes = parseInt(configService.get<string>('JWT_ACCESS_EXPIRE') || '10');
        const signOptions = { expiresIn: expireMinutes * 60 }; 
        
        console.log('JWT secret:', secret);
        console.log('signOptions:', signOptions);
        
        return {
          secret,
          signOptions,
        };
},
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, AfroMessageService, TelegramGatewayService, EmailService, AwsCsvService, AwsUploadService],
  exports: [],

})
export class AuthModule {}



  // controllers: [AuthController],
  // providers: [AuthService, AfroMessageService, TelegramGatewayService, JwtStrategy],
  // exports: [AuthService, JwtModule],
