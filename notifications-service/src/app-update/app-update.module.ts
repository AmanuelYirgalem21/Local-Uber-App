import { Module } from '@nestjs/common';
import { AppUpdateService } from './app-update.service';
import { AppUpdateController } from './app-update.controller';
import { AwsCsvService } from 'src/common/utilities/aws-csv.service';
import { AwsUploadService } from 'src/common/utilities/aws-upload.service';

@Module({
  providers: [AppUpdateService, AwsCsvService, AwsUploadService],
  controllers: [AppUpdateController],

})
export class AppUpdateModule {}
