import { Injectable,Inject, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { z } from 'zod';
import { BadRequestException } from '@nestjs/common';
import { firstValueFrom } from 'rxjs';
import { ConfigService } from '@nestjs/config';
import { AwsCsvService } from 'src/common/utilities/aws-csv.service';
import { AwsUploadService } from 'src/common/utilities/aws-upload.service';
import { ClientProxy } from '@nestjs/microservices';

@Injectable()
export class FeedbacksService {
           constructor (        
                private readonly prisma: PrismaService,
                private readonly awsCsvService: AwsCsvService,
                private readonly awsUpload: AwsUploadService,
                private readonly configService: ConfigService ){}


async getFeedbacks(params: {
  search?: string;
  status?: string;
  page?: number;
  limit?: number;
}) {
  const { search, status, page = 1, limit = 10 } = params;
  const offset = (page - 1) * limit;

  const validStatuses = ['handled', 'ongoing', 'unread'];

  const where: any = {};

  if (status && status !== 'all') {
    if (!validStatuses.includes(status)) {
      throw new BadRequestException(`Invalid status. Must be one of: ${validStatuses.join(', ')}`);
    }
    where.status = status;
  }

  if (search) {
    where.driver = {
      OR: [
        { fullName: { contains: search, mode: 'insensitive' } },
        { phoneNumber: { contains: search, mode: 'insensitive' } },
      ],
    };
  }

  const [feedbacks, total] = await Promise.all([
    this.prisma.feedback.findMany({
      where,
      include: {
        driver: {
          select: {
            fullName: true,
            phoneNumber: true,
          },
        },
      },
      skip: offset,
      take: limit,
      orderBy: { createdAt: 'desc' },
    }),
    this.prisma.feedback.count({ where }),
  ]);

  return {
    total,
    page,
    totalPages: Math.ceil(total / limit),
    feedbacks: feedbacks.map(fb => ({
      phoneNumber: fb.driver.phoneNumber,
      fullName: fb.driver.fullName,
      feedback: fb.feedback,
      status: fb.status,
      createdAt: fb.createdAt,
    })),
  };
}








async exportFeedbacksToCsv(params: { status?: string; startDate?: string; endDate?: string }) {
  const { status, startDate, endDate } = params;

  const validStatuses = ['handled', 'ongoing', 'unread'];
  const where: any = {};

  if (status && status !== 'all') {
    if (!validStatuses.includes(status)) {
      throw new BadRequestException(`Invalid status. Must be one of: ${validStatuses.join(', ')}`);
    }
    where.status = status;
  }

  if (startDate || endDate) {
    where.createdAt = {};
    if (startDate) where.createdAt.gte = new Date(startDate);
    if (endDate) where.createdAt.lte = new Date(endDate);
  }

  const feedbacks = await this.prisma.feedback.findMany({
    where,
    include: {
      driver: {
        select: { fullName: true, phoneNumber: true },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  if (!feedbacks.length) throw new Error('No feedback records found.');

  const headers = [
    { id: 'phoneNumber', title: 'Phone Number' },
    { id: 'fullName', title: 'Full Name' },
    { id: 'feedback', title: 'Feedback' },
    { id: 'status', title: 'Status' },
    { id: 'createdAt', title: 'Created At' },
  ];

  const records = feedbacks.map(fb => ({
    phoneNumber: fb.driver.phoneNumber,
    fullName: fb.driver.fullName,
    feedback: fb.feedback,
    status: fb.status,
    createdAt: fb.createdAt.toISOString(),
  }));

  // Upload CSV to S3 (assume awsCsvService.uploadCsv exists)
  const fileUrl = await this.awsCsvService.uploadCsv(headers, records, 'feedback-reports');

  return { url: fileUrl };
}








async getFeedbackById(id: string) {
  const feedback = await this.prisma.feedback.findUnique({
    where: { id },
    include: {
      driver: {
        select: { fullName: true, phoneNumber: true },
      },
    },
  });

  if (!feedback) {
    throw new NotFoundException('Feedback not found');
  }

  return {
    id: feedback.id,
    phoneNumber: feedback.driver.phoneNumber,
    fullName: feedback.driver.fullName,
    feedback: feedback.feedback,
    status: feedback.status,
    createdAt: feedback.createdAt,
  };
}



async updateFeedbackStatus(id: string, status: any) {
  // Optional: validate status if you want
  const validStatuses = ['handled', 'ongoing', 'unread'];
  if (!validStatuses.includes(status)) {
    throw new BadRequestException(
      `Invalid status. Must be one of: ${validStatuses.join(', ')}`,
    );
  }

  const feedback = await this.prisma.feedback.update({
    where: { id },
    data: { status },
    include: {
      driver: {
        select: { fullName: true, phoneNumber: true },
      },
    },
  });

  return {
    id: feedback.id,
    phoneNumber: feedback.driver.phoneNumber,
    fullName: feedback.driver.fullName,
    feedback: feedback.feedback,
    status: feedback.status,
    createdAt: feedback.createdAt,
  };
}




async deleteFeedback(id: string) {
  const feedback = await this.prisma.feedback.findUnique({
    where: { id },
  });

  if (!feedback) {
    throw new NotFoundException('Feedback not found.');
  }

  await this.prisma.feedback.delete({
    where: { id },
  });

  return { ok: true, message: 'Feedback deleted successfully.' };
}





}
