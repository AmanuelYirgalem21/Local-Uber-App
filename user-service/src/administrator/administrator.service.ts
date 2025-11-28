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
import { EmailService } from './email.service';
import { v4 as uuidv4} from 'uuid';


@Injectable()
export class AdministratorService {
        constructor (        
            private readonly prisma: PrismaService,
            private readonly awsCsvService: AwsCsvService,
            private readonly awsUpload: AwsUploadService,
            private readonly configService: ConfigService,
            private emailService: EmailService
           ){}


async getAdmins(params: {
  search?: string;
  type?: string;
  status?: string;
  page?: number;
  limit?: number;
}) {
  const { search, type, status, page = 1, limit = 10 } = params;
  const offset = (page - 1) * limit;

  const where: any = {};

  // ✅ Filter by status
  if (status && status !== 'all') {
    if (!['pending', 'active', 'deleted'].includes(status)) {
      throw new BadRequestException('Invalid status filter');
    }
    where.status = status;
  } else {
    where.status = { in: ['pending', 'active'] }; // default
  }

  // ✅ Filter by type
  if (type && type !== 'all') {
    if (!['super', 'general'].includes(type)) {
      throw new BadRequestException('Invalid type filter');
    }
    where.type = type;
  }

  // ✅ Search by name, phone, or email
  if (search) {
    where.OR = [
      { fullName: { contains: search, mode: 'insensitive' } },
      { phoneNumber: { contains: search, mode: 'insensitive' } },
      { email: { contains: search, mode: 'insensitive' } },
    ];
  }

  // ✅ Select different fields depending on status
  const selectFields: any = {
    id: true,
    phoneNumber: true,
    fullName: true,
    type: true,
    email: true,
    status: true,
    createdAt: true,
  };

  // if showing deleted admins, include deletedAt
  if (status === 'deleted') {
    selectFields.deletedAt = true;
  }

  // ✅ Fetch data
  const [admins, total] = await Promise.all([
    this.prisma.adminProfile.findMany({
      where,
      select: selectFields,
      skip: offset,
      take: limit,
      orderBy: { createdAt: 'desc' },
    }),
    this.prisma.adminProfile.count({ where }),
  ]);

  return {
    total,
    page,
    totalPages: Math.ceil(total / limit),
    admins,
  };
}



async getAdminById(id: string) {
  const admin = await this.prisma.adminProfile.findUnique({
    where: { id },
    select: {
      id: true,
      phoneNumber: true,
      fullName: true,
      photo: true,
      type: true,
      email: true,
      status: true,
      verifiedAt: true,
      deletedAt: true,
      createdAt: true,
    },
  });

  if (!admin) {
    throw new NotFoundException('Admin not found');
  }

  return admin;
}


async updateAdmin(id: string, body: any) {
  const { fullName, email, phoneNumber, type, status } = body;

  const existingAdmin = await this.prisma.adminProfile.findUnique({
    where: { id },
  });

  if (!existingAdmin) {
    throw new NotFoundException('Admin not found');
  }

  const updateData: any = {
    ...(fullName && { fullName }),
    ...(email && { email }),
    ...(phoneNumber && { phoneNumber }),
    ...(type && { type }),
    ...(status && { status }),
  };

  // If status is being set to deleted → add deletedAt timestamp
  if (status === 'deleted') {
    updateData.deletedAt = new Date();
  }

  return this.prisma.adminProfile.update({
    where: { id },
    data: updateData,
    select: {
      id: true,
      fullName: true,
      email: true,
      phoneNumber: true,
      type: true,
      status: true,
      createdAt: true,
      deletedAt: true,
    },
  });
}





// async createAdmin(body: any) {
//   const { type, fullName, email, phoneNumber } = body;

//   // Validate required fields
//   if (!type || !fullName || !email || !phoneNumber) {
//     throw new BadRequestException('Missing required fields');
//   }

//   // Check if email or phone number already exists
//   const existing = await this.prisma.adminProfile.findFirst({
//     where: {
//       OR: [{ email }, { phoneNumber }],
//     },
//   });

//   if (existing) {
//     throw new BadRequestException('Admin with this email or phone number already exists');
//   }

//   // Create the new admin (status is pending by default)
//   const newAdmin = await this.prisma.adminProfile.create({
//     data: {
//       type,
//       fullName,
//       email,
//       phoneNumber,
//       status: 'pending',
//       createdAt: new Date(),
//     },
//     select: {
//       id: true,
//       type: true,
//       fullName: true,
//       email: true,
//       phoneNumber: true,
//       status: true,
//       createdAt: true,
//     },
//   });

//   return newAdmin;
// }


 async createAdmin(body: any) {
    const { type, fullName, email, phoneNumber } = body;

    // Validate required fields
    if (!type || !fullName || !email || !phoneNumber) {
      throw new BadRequestException('Missing required fields');
    }

    // Check if email or phone number already exists
    const existing = await this.prisma.adminProfile.findFirst({
      where: { OR: [{ email }, { phoneNumber }] },
    });

    if (existing) {
      throw new BadRequestException('Admin with this email or phone number already exists');
    }

    // Create the new admin (status is pending)
    const newAdmin = await this.prisma.adminProfile.create({
      data: {
        type,
        fullName,
        email,
        phoneNumber,
        status: 'pending',
        createdAt: new Date(),
      },
      select: {
        id: true,
        type: true,
        fullName: true,
        email: true,
        phoneNumber: true,
        status: true,
        createdAt: true,
      },
    });

    // Generate a token for setting password
    const token = uuidv4();

    // Send "Set New Password" email
    try {
      const setPasswordUrl = `https://your-frontend/reset-password?token=${token}`;
      await this.emailService.sendEmail({
        email: newAdmin.email,
        subject: 'Set Your Admin Password',
        html: `<p>Hi ${fullName},</p>
               <p>Your admin account has been created. Click <a href="${setPasswordUrl}">here</a> to set your password.</p>
               <p>This link will expire in 15 minutes.</p>`,
      });
    } catch (error) {
      throw new BadRequestException('Failed to send password setup email.');
    }

    return newAdmin;
  }




  

async restoreAdmin(id: string) {
  const admin = await this.prisma.adminProfile.findUnique({ where: { id } });

  if (!admin) {
    throw new NotFoundException('Admin not found');
  }

  if (admin.status !== 'deleted') {
    throw new BadRequestException('Only deleted admins can be restored');
  }

  // Determine previous status based on verifiedAt
  const restoredStatus = admin.verifiedAt ? 'active' : 'pending';

  const restoredAdmin = await this.prisma.adminProfile.update({
    where: { id },
    data: {
      status: restoredStatus,
      deletedAt: null,
    },
    select: {
      id: true,
      fullName: true,
      phoneNumber: true,
      email: true,
      type: true,
      status: true,
      verifiedAt: true,
      deletedAt: true,
      createdAt: true,
    },
  });

  return {
    message: `Admin restored successfully as ${restoredStatus}`,
    admin: restoredAdmin,
  };
}


async updateProfile(
    adminId: string,
    data: {
      fullName?: string;
      email?: string;
      phoneNumber?: string;
      oldPassword?: string;
      newPassword?: string;
      confirmPassword?: string;
    },
    files?: { photo?: Express.Multer.File[] },
  ) {
    const admin = await this.prisma.adminProfile.findUnique({ where: { id: adminId } });
    if (!admin) throw new NotFoundException('Admin not found');

    const updateData: any = {};

    // Handle profile photo
    if (files?.photo?.[0]) {
      const photoUrl = await this.awsUpload.uploadFile(files.photo[0].path, 'admin-photos');
      updateData.photo = photoUrl;
    }

    // Update basic fields if provided
    if (data.fullName) updateData.fullName = data.fullName;
    if (data.email) updateData.email = data.email;
    if (data.phoneNumber) updateData.phoneNumber = data.phoneNumber;

    // Handle password change
    if (data.oldPassword || data.newPassword || data.confirmPassword) {
      if (!data.oldPassword || !data.newPassword || !data.confirmPassword) {
        throw new BadRequestException('All password fields are required');
      }

      if (data.newPassword !== data.confirmPassword) {
        throw new BadRequestException('New password and confirm password do not match');
      }

      if (!admin.password) {
        throw new BadRequestException('No existing password set for this admin');
      }

      const isMatch = await bcrypt.compare(data.oldPassword, admin.password);
      if (!isMatch) throw new BadRequestException('Old password is incorrect');

      const salt = await bcrypt.genSalt(10);
      const hashed = await bcrypt.hash(data.newPassword, salt);
      updateData.password = hashed;
    }

    // Update the admin in DB
    const updatedAdmin = await this.prisma.adminProfile.update({
      where: { id: adminId },
      data: updateData,
      select: {
        id: true,
        fullName: true,
        email: true,
        phoneNumber: true,
        photo: true,
        status: true,
        type: true,
        createdAt: true,
      },
    });

    return updatedAdmin;
  }



}
