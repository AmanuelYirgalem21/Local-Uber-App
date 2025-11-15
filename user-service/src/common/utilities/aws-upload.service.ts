import { Injectable, InternalServerErrorException  } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { v4 as uuidv4 } from 'uuid';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class AwsUploadService {
  private s3: S3Client;

  constructor(private readonly config: ConfigService) {
    const region = this.config.get<string>('AWS_BUCKET_REGION');
    const accessKeyId = this.config.get<string>('AWS_ACCESS_KEY');
    const secretAccessKey = this.config.get<string>('AWS_SECRET_KEY');
    const bucketName = this.config.get<string>('AWS_BUCKET_NAME');
    
    
    if (!region || !accessKeyId || !secretAccessKey || !bucketName) {
      throw new InternalServerErrorException( 'AWS credentials or bucket name are missing in .env',);}

    this.s3 = new S3Client({
      region,
      credentials: { accessKeyId, secretAccessKey },
    });
  }

  async uploadFile(localFilePath: string, folder: string): Promise<string> {
    const fileStream = fs.createReadStream(localFilePath);
    const fileKey = `${folder}/${uuidv4()}${path.extname(localFilePath)}`;

    await this.s3.send(
      new PutObjectCommand({
        Bucket: this.config.get<string>('AWS_BUCKET_NAME')!,
        Key: fileKey,
        Body: fileStream,
      }),
    );

    fs.unlinkSync(localFilePath); // remove temp file

    return `https://${this.config.get('AWS_BUCKET_NAME')}.s3.${this.config.get<string>(
      'AWS_BUCKET_REGION',
    )}.amazonaws.com/${fileKey}`;
  }
}
