import { Module } from '@nestjs/common';
import { CodesService } from './codes.service';
import { CodesController } from './codes.controller';
import { AwsCsvService } from 'src/common/utilities/aws-csv.service';
import { AwsUploadService } from 'src/common/utilities/aws-upload.service';

@Module({
  providers: [CodesService, AwsCsvService, AwsUploadService],
  controllers: [CodesController]
})
export class CodesModule {}
