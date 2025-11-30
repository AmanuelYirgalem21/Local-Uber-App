import { Injectable,Inject, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { z } from 'zod';
import { BadRequestException } from '@nestjs/common';
import { firstValueFrom } from 'rxjs';
import { ConfigService } from '@nestjs/config';
import { AwsCsvService } from 'src/common/utilities/aws-csv.service';
import { AwsUploadService } from 'src/common/utilities/aws-upload.service';
import { ClientProxy } from '@nestjs/microservices';
import * as bcrypt from 'bcrypt';



@Injectable()
export class CodesService {
    constructor(
        private readonly prisma: PrismaService,
        private readonly awsCsvService: AwsCsvService,
        private readonly awsUpload: AwsUploadService,
        private readonly configService: ConfigService
    ){}


async getActivationCodes(params: { status?: string; page?: number; limit?: number }) {
    const { status, page = 1, limit = 10 } = params;

    const validStatuses = ['active', 'used', 'expired'];
    if (status && !validStatuses.includes(status)) {
      throw new BadRequestException(`Invalid status. Must be one of: ${validStatuses.join(', ')}`);
    }

    const offset = (page - 1) * limit;

    const where: any = {};
    if (status) where.status = status;

    const [codes, total] = await Promise.all([
      this.prisma.activationCodes.findMany({
        where,
        include: {
          driver: {
            select: { fullName: true, phoneNumber: true },
          },
        },
        skip: offset,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.activationCodes.count({ where }),
    ]);

    return {
      total,
      page,
      totalPages: Math.ceil(total / limit),
      codes: codes.map((c) => ({
        id: c.id,
        status: c.status,
        name: c.driver.fullName,
        phoneNumber: c.driver.phoneNumber,
        code: c.code,
        channel: c.channel,
        createdAt: c.createdAt,
        expiresAt: c.expiresAt,
      })),
    };
  }




  async exportActivationCodes(params: {
  status?: string;
  startDate?: string;
  endDate?: string;
}) {
  const { status, startDate, endDate } = params;

  const where: any = {};
  if (status && ['active', 'expired', 'used'].includes(status)) {
    where.status = status;
  }

  if (startDate && endDate) {
    where.createdAt = { gte: new Date(startDate), lte: new Date(endDate) };
  } else if (startDate) {
    where.createdAt = { gte: new Date(startDate) };
  } else if (endDate) {
    where.createdAt = { lte: new Date(endDate) };
  }

  const codes = await this.prisma.activationCodes.findMany({
    where,
    include: { driver: { select: { fullName: true, phoneNumber: true } } },
    orderBy: { createdAt: 'desc' },
  });

  if (!codes.length) throw new Error('No activation codes found for the given filters.');

  // CSV headers
  const headers = [
    { id: 'status', title: 'Status' },
    { id: 'name', title: 'Driver Name' },
    { id: 'phoneNumber', title: 'Phone Number' },
    { id: 'code', title: 'Code' },
    { id: 'createdAt', title: 'Issued At' },
    { id: 'expiresAt', title: 'Expires At' },
  ];

  // Prepare rows
  const rows = codes.map((c) => ({
    status: c.status,
    name: c.driver.fullName,
    phoneNumber: c.driver.phoneNumber,
    code: c.code,
    createdAt: c.createdAt,
    expiresAt: c.expiresAt,
  }));

  const fileUrl = await this.awsCsvService.uploadCsv(headers, rows, 'activation-codes');

  return { url: fileUrl };
}



async reactivateCode(code: string) {
  if (!code) {
    throw new BadRequestException('Code is required.');
  }

  // Find the activation code
  const activationCode = await this.prisma.activationCodes.findFirst({
    where: { code },
  });

  if (!activationCode) {
    throw new NotFoundException('Activation code not found.');
  }

  if (activationCode.status !== 'expired') {
    throw new BadRequestException('Only expired codes can be reactivated.');
  }

  // Reactivate the code
  const updated = await this.prisma.activationCodes.update({
    where: { id: activationCode.id },
    data: { status: 'active' },
  });

  return {
    ok: true,
    message: 'Activation code reactivated successfully.',
    code: updated.code,
    expiresAt: updated.expiresAt,
  };
}








async getVerificationCodes(params: {
  phoneNumber?: string;
  page?: number;
  limit?: number;
}) {
  const { phoneNumber, page = 1, limit = 10 } = params;

  const offset = (page - 1) * limit;

  const where: any = {};
  if (phoneNumber) {
    where.phoneNumber = { contains: phoneNumber };
  }

  const [codes, total] = await Promise.all([
    this.prisma.verificationCodes.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: offset,
      take: limit,
    }),
    this.prisma.verificationCodes.count({ where }),
  ]);

  return {
    total,
    page,
    totalPages: Math.ceil(total / limit),
    codes: codes.map((c) => ({
      id: c.id,
      phoneNumber: c.phoneNumber,
      code: c.code,
      issuedBy: c.issuedBy,
      expiresAt: c.expiresAt,
      createdAt: c.createdAt,
    })),
  };
}











async generateVerificationCode(phoneNumber: string) {
  // Generate 4-digit numeric code
  const code = Math.floor(1000 + Math.random() * 9000).toString();

  // Hash the code
  const salt = await bcrypt.genSalt(10);
  const hashedCode = await bcrypt.hash(code, salt);

  const ttlSeconds = 5 * 60; // 5 minutes validity
  const expiresAt = new Date(Date.now() + ttlSeconds * 1000);

  let verificationId: string;

  const existingRecord = await this.prisma.verificationCodes.findUnique({
    where: { phoneNumber },
  });

  if (existingRecord) {
    // Update existing record
    const updated = await this.prisma.verificationCodes.update({
      where: { phoneNumber },
      data: { code: hashedCode, expiresAt, issuedBy: 'admin' },
    });
    verificationId = updated.id;
  } else {
    // Create new record
    const created = await this.prisma.verificationCodes.create({
      data: { phoneNumber, code: hashedCode, expiresAt, issuedBy: 'admin' },
    });
    verificationId = created.id;
  }

  // Optionally, you can integrate sending the code via SMS or Telegram here

  return {
    ok: true,
    message: 'Verification code generated successfully.',
    code,            // RETURNING the plain code
    expiresAt,
    id: verificationId,
  };
}

}
