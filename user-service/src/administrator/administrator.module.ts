import { Module } from '@nestjs/common';
import { AdministratorService } from './administrator.service';
import { AdministratorController } from './administrator.controller';
import { AwsCsvService } from 'src/common/utilities/aws-csv.service';
import { AwsUploadService } from 'src/common/utilities/aws-upload.service';
import { EmailService } from './email.service';

@Module({
  providers: [AdministratorService, AwsCsvService, AwsUploadService, EmailService],
  controllers: [AdministratorController]
})
export class AdministratorModule {}
