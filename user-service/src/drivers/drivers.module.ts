import { Module } from '@nestjs/common';
import { DriversController } from './drivers.controller';
import { DriversService } from './drivers.service';
import { AwsCsvService } from 'src/common/utilities/aws-csv.service';
import { AwsUploadService } from 'src/common/utilities/aws-upload.service';

@Module({
  imports: [],
  controllers: [DriversController],
  providers: [DriversService, AwsCsvService, AwsUploadService]
})
export class DriversModule {}
