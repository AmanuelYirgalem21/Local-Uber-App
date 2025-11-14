import { Module } from '@nestjs/common';
import { FeedbacksService } from './feedbacks.service';
import { FeedbacksController } from './feedbacks.controller';
import { AwsCsvService } from 'src/common/utilities/aws-csv.service';
import { AwsUploadService } from 'src/common/utilities/aws-upload.service';

@Module({
  providers: [FeedbacksService, AwsCsvService, AwsUploadService ],
  controllers: [FeedbacksController]
})
export class FeedbacksModule {}
