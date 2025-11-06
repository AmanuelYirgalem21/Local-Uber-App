import { Module } from '@nestjs/common';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { AwsCsvService } from 'src/common/utilities/aws-csv.service';
import { AwsUploadService } from 'src/common/utilities/aws-upload.service';
// import { AuthModule } from 'src/auth/auth.module';

@Module({
  imports: [],
  controllers: [UsersController],
  providers: [UsersService,AwsCsvService, AwsUploadService]
})
export class UsersModule {}
