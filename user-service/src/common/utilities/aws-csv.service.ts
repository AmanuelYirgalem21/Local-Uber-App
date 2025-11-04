import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import * as csvWriter from 'csv-writer';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class AwsCsvService {
  private s3: S3Client;

  constructor(private readonly config: ConfigService) {
    const region = this.config.get('AWS_BUCKET_REGION');
    const accessKeyId = this.config.get('AWS_ACCESS_KEY');
    const secretAccessKey = this.config.get('AWS_SECRET_KEY');
    const bucketName = this.config.get('AWS_BUCKET_NAME');

    if (!region || !accessKeyId || !secretAccessKey || !bucketName) {
      throw new Error('AWS credentials or bucket name are missing in .env');
    }

    this.s3 = new S3Client({
      region,
      credentials: { accessKeyId, secretAccessKey },
    });
  }

  async uploadCsv(
    headers: { id: string; title: string }[],
    records: any[],
    folder = 'exports',
  ): Promise<string> {
    if (!records.length) throw new Error('No records to export.');

    const createCsvStringifier = csvWriter.createObjectCsvStringifier;
    const csv = createCsvStringifier({ header: headers });
    const csvContent = csv.getHeaderString() + csv.stringifyRecords(records);

    const fileKey = `${folder}/${uuidv4()}.csv`;

    await this.s3.send(
      new PutObjectCommand({
        Bucket: this.config.get('AWS_BUCKET_NAME')!,
        Key: fileKey,
        Body: csvContent,
        ContentType: 'text/csv',
      }),
    );

    const fileUrl = `https://${this.config.get('AWS_BUCKET_NAME')}.s3.${this.config.get(
      'AWS_BUCKET_REGION',
    )}.amazonaws.com/${fileKey}`;

    return fileUrl;
  }
}
