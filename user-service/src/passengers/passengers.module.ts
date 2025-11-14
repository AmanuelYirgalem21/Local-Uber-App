import { Module } from '@nestjs/common';
import { PassengersService } from './passengers.service';
import { PassengersController } from './passengers.controller';
import { AwsCsvService } from 'src/common/utilities/aws-csv.service';
import { AwsUploadService } from 'src/common/utilities/aws-upload.service';

@Module({
  providers: [PassengersService, AwsCsvService, AwsUploadService],
  controllers: [PassengersController]
})
export class PassengersModule {}
