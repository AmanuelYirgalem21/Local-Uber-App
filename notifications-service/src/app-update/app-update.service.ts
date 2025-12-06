import { Injectable,Inject, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { z } from 'zod';
import { BadRequestException } from '@nestjs/common';
import { firstValueFrom } from 'rxjs';
import { ConfigService } from '@nestjs/config';
import { AwsCsvService } from 'src/common/utilities/aws-csv.service';
import { AwsUploadService } from 'src/common/utilities/aws-upload.service';
import { ClientProxy } from '@nestjs/microservices';
import { FirebaseService } from 'src/common/utilities/firebase.service';

@Injectable()
export class AppUpdateService {
    constructor (        
        private readonly prisma: PrismaService,
        private readonly awsCsvService: AwsCsvService,
        private readonly awsUpload: AwsUploadService,
        private readonly configService: ConfigService ){}


  // async getAppUpdates(params: {
  //   search?: string;
  //   type?: string;
  //   page: number;
  //   limit: number;
  // }) {
  //   const { search, type, page, limit } = params;

  //   const where: any = {};

  //   // 🔍 Filter by version search
  //   if (search) {
  //     where.version = { contains: search, mode: 'insensitive' };
  //   }

  //   // 🎯 Filter by type (supports multiple types or "all")
  //   if (type && type !== 'all') {
  //     const types = Array.isArray(type)
  //       ? type
  //       : type.split(',').map((t) => t.trim());
  //     where.type = { in: types };
  //   }

  //   // 📄 Pagination
  //   const skip = (page - 1) * limit;

  //   const [data, total] = await Promise.all([
  //     this.prisma.appNotification.findMany({
  //       where,
  //       select: {
  //         type: true,
  //         version: true,
  //         title: true,
  //         createdAt: true,
  //       },
  //       orderBy: { createdAt: 'desc' },
  //       skip,
  //       take: limit,
  //     }),
  //     this.prisma.appNotification.count({ where }),
  //   ]);

  //   return {
  //     ok: true,
  //     total,
  //     page,
  //     limit,
  //     totalPages: Math.ceil(total / limit),
  //     data,
  //   };
  // }

async getAppUpdates(params: {
  search?: string;
  type?: string;
  page: number;
  limit: number;
}) {
  const { search, type, page, limit } = params;

  const where: any = {};

  // 🔍 Filter by version search
  if (search) {
    where.version = { contains: search, mode: 'insensitive' };
  }

  // 🎯 Filter by type (supports multiple types or "all")
  if (type && type !== 'all') {
    const types = Array.isArray(type)
      ? type
      : type.split(',').map((t) => t.trim());
    where.type = { in: types };
  }

  // Fetch all updates ordered by createdAt descending
  const allUpdates = await this.prisma.appNotification.findMany({
    where,
    select: {
      version: true, // only include version
    },
    orderBy: { createdAt: 'desc' },
  });

  // Keep only the latest + previous version
  const data = allUpdates.slice(0, 2);

  const total = allUpdates.length;

  return {
    ok: true,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
    data,
  };
}


  // async exportAppUpdatesToCsv(params: { type?: string; startDate?: string; endDate?: string }) {
  //   const { type, startDate, endDate } = params;

  //   const validTypes = ['major', 'minor', 'patch', 'all'];
  //   const selectedTypes =
  //     type && type !== 'all' ? type.split(',').map((t) => t.trim()) : [];

  //   if (
  //     type &&
  //     !selectedTypes.every((t) => validTypes.includes(t)) &&
  //     type !== 'all'
  //   ) {
  //     throw new BadRequestException(
  //       `Invalid type. Must be one of: ${validTypes.join(', ')}`,
  //     );
  //   }

  //   // 🔍 Build WHERE clause dynamically
  //   const whereClauses: string[] = [];

  //   if (selectedTypes.length) {
  //     const formattedTypes = selectedTypes.map((t) => `'${t}'`).join(',');
  //     whereClauses.push(`a."type" IN (${formattedTypes})`);
  //   }

  //   if (startDate && endDate) {
  //     whereClauses.push(`a."createdAt" BETWEEN '${startDate}' AND '${endDate}'`);
  //   } else if (startDate) {
  //     whereClauses.push(`a."createdAt" >= '${startDate}'`);
  //   } else if (endDate) {
  //     whereClauses.push(`a."createdAt" <= '${endDate}'`);
  //   }

  //   const whereClause = whereClauses.length
  //     ? `WHERE ${whereClauses.join(' AND ')}`
  //     : '';

  //   // 🧠 Query from AppNotification table
  //   const updates = await this.prisma.$queryRawUnsafe(`
  //       SELECT
  //           a."type",
  //           a."version",
  //           a."title",
  //           a."createdAt"
  //   FROM "AppNotification" a
  //   ${whereClause}
  //   ORDER BY a."createdAt" ASC;
  //   `);


  //   if (!updates.length) {
  //     throw new NotFoundException('No app updates found for the given filters.');
  //   }

  //   // 🗂️ Define CSV headers
  //   const headers = [
  //     { id: 'type', title: 'Type' },
  //     { id: 'version', title: 'Version' },
  //     { id: 'title', title: 'Title' },
  //     { id: 'createdAt', title: 'Created At' },
  //   ];

  //   // ☁️ Upload CSV to S3
  //   const fileUrl = await this.awsCsvService.uploadCsv(
  //     headers,
  //     updates.map((u) => ({
  //       ...u,
  //       createdAt: new Date(u.createdAt).toISOString().replace('T', ' ').slice(0, 19),
  //     })),
  //     'app-update-reports',
  //   );

  //   return { url: fileUrl };
  // }


async exportAppUpdatesToCsv(params: { type?: string; startDate?: string; endDate?: string }) {
  const { type, startDate, endDate } = params;

  const validTypes = ['major', 'minor', 'patch', 'all'];
  const selectedTypes =
    type && type !== 'all' ? type.split(',').map((t) => t.trim()) : [];

  if (
    type &&
    !selectedTypes.every((t) => validTypes.includes(t)) &&
    type !== 'all'
  ) {
    throw new BadRequestException(
      `Invalid type. Must be one of: ${validTypes.join(', ')}`,
    );
  }

  // 🔍 Build WHERE clause dynamically
  const whereClauses: string[] = [];

  if (selectedTypes.length) {
    const formattedTypes = selectedTypes.map((t) => `'${t}'`).join(',');
    whereClauses.push(`a."type" IN (${formattedTypes})`);
  }

  if (startDate && endDate) {
    whereClauses.push(`a."createdAt" BETWEEN '${startDate}' AND '${endDate}'`);
  } else if (startDate) {
    whereClauses.push(`a."createdAt" >= '${startDate}'`);
  } else if (endDate) {
    whereClauses.push(`a."createdAt" <= '${endDate}'`);
  }

  const whereClause = whereClauses.length
    ? `WHERE ${whereClauses.join(' AND ')}`
    : '';

  // ✅ Cast result inline without creating a separate type
  const updates = (await this.prisma.$queryRawUnsafe(`
      SELECT
          a."type",
          a."version",
          a."title",
          a."createdAt"
      FROM "AppNotification" a
      ${whereClause}
      ORDER BY a."createdAt" ASC;
  `)) as { type: string; version: string; title: string; createdAt: string }[];

  if (!updates.length) {
    throw new NotFoundException('No app updates found for the given filters.');
  }

  // CSV headers
  const headers = [
    { id: 'type', title: 'Type' },
    { id: 'version', title: 'Version' },
    { id: 'title', title: 'Title' },
    { id: 'createdAt', title: 'Created At' },
  ];

  // Format createdAt to readable strings
  const formattedData = updates.map((u) => ({
    ...u,
    createdAt: new Date(u.createdAt).toISOString().replace('T', ' ').slice(0, 19),
  }));

  // Upload to S3
  const fileUrl = await this.awsCsvService.uploadCsv(
    headers,
    formattedData,
    'app-update-reports',
  );

  return { url: fileUrl };
}


//   async exportAppUpdatesToCsv(params: { type?: string; startDate?: string; endDate?: string }) {
//   const { type, startDate, endDate } = params;

//   const validTypes = ['major', 'minor', 'patch', 'all'];
//   const selectedTypes =
//     type && type !== 'all' ? type.split(',').map((t) => t.trim()) : [];

//   if (
//     type &&
//     !selectedTypes.every((t) => validTypes.includes(t)) &&
//     type !== 'all'
//   ) {
//     throw new BadRequestException(
//       `Invalid type. Must be one of: ${validTypes.join(', ')}`,
//     );
//   }

//   // 🔍 Build WHERE clause dynamically
//   const whereClauses: string[] = [];

//   if (selectedTypes.length) {
//     const formattedTypes = selectedTypes.map((t) => `'${t}'`).join(',');
//     whereClauses.push(`a."type" IN (${formattedTypes})`);
//   }

//   if (startDate && endDate) {
//     whereClauses.push(`a."createdAt" BETWEEN '${startDate}' AND '${endDate}'`);
//   } else if (startDate) {
//     whereClauses.push(`a."createdAt" >= '${startDate}'`);
//   } else if (endDate) {
//     whereClauses.push(`a."createdAt" <= '${endDate}'`);
//   }

//   const whereClause = whereClauses.length
//     ? `WHERE ${whereClauses.join(' AND ')}`
//     : '';

//   // Run query — using <any> to avoid TS "unknown" error
//   const updates = await this.prisma.$queryRawUnsafe<any>(`
//       SELECT
//           a."type",
//           a."version",
//           a."title",
//           a."createdAt"
//       FROM "AppNotification" a
//       ${whereClause}
//       ORDER BY a."createdAt" ASC;
//   `);

//   if (!updates.length) {
//     throw new NotFoundException('No app updates found for the given filters.');
//   }

//   // CSV headers
//   const headers = [
//     { id: 'type', title: 'Type' },
//     { id: 'version', title: 'Version' },
//     { id: 'title', title: 'Title' },
//     { id: 'createdAt', title: 'Created At' },
//   ];

//   // Format createdAt to readable strings
//   const formattedData = updates.map((u) => ({
//     ...u,
//     createdAt: new Date(u.createdAt).toISOString().replace('T', ' ').slice(0, 19),
//   }));

//   // Upload to S3
//   const fileUrl = await this.awsCsvService.uploadCsv(
//     headers,
//     formattedData,
//     'app-update-reports',
//   );

//   return { url: fileUrl };
// }




//   async getAppUpdateById(id: string) {
//   const update = await this.prisma.appNotification.findUnique({
//     where: { id },
//     select: {
//       id: true,
//       type: true,
//       version: true,
//       title: true,
//       androidUrl: true,
//       iosUrl: true,
//       createdAt: true,
//       updatedAt: true,
//     },
//   });

//   if (!update) {
//     throw new NotFoundException(`App update with ID ${id} not found.`);
//   }

//   return {
//     ok: true,
//     data: update,
//   };
// }


// async getAppUpdateById(id: string) {
//   // Fetch the update by ID first
//   const update = await this.prisma.appNotification.findUnique({
//     where: { id },
//     select: { version: true, createdAt: true },
//   });

//   if (!update) {
//     throw new NotFoundException(`App update with ID ${id} not found.`);
//   }

//   // Fetch the previous version (created before this update)
//   const previousUpdate = await this.prisma.appNotification.findFirst({
//     where: {
//       createdAt: { lt: update.createdAt },
//     },
//     select: { version: true },
//     orderBy: { createdAt: 'desc' },
//   });

//   const data = [update];
//   if (previousUpdate) data.push(previousUpdate);

//   return {
//     ok: true,
//     data,
//   };
// }


async getAppUpdateById(id: string) {
  // Fetch the update by ID first
  const update = await this.prisma.appNotification.findUnique({
    where: { id },
    select: { version: true, createdAt: true },
  });

  if (!update) {
    throw new NotFoundException(`App update with ID ${id} not found.`);
  }

  // Fetch the previous version (must match return structure)
  const previousUpdate = await this.prisma.appNotification.findFirst({
    where: {
      createdAt: { lt: update.createdAt },
    },
    select: { version: true, createdAt: true }, // ✅ FIX: added createdAt
    orderBy: { createdAt: 'desc' },
  });

  const data = [update];
  if (previousUpdate) data.push(previousUpdate);

  return {
    ok: true,
    data,
  };
}



async deleteAppUpdate(id: string) {
  // Check if the update exists
  const existing = await this.prisma.appNotification.findUnique({
    where: { id },
  });

  if (!existing) {
    throw new NotFoundException(`App update with ID ${id} not found.`);
  }

  // Delete the record
  await this.prisma.appNotification.delete({
    where: { id },
  });

  return {
    ok: true,
    message: `App update with ID ${id} has been deleted.`,
  };
}

// async createAppUpdate(body: any) {
//   const { type, version, title, androidUrl, iosUrl } = body;

//   // Validate required fields
//   if (!type || !version || !title) {
//     throw new BadRequestException('type, version, and title are required.');
//   }

//   const validTypes = ['patch', 'minor', 'major'];
//   if (!validTypes.includes(type)) {
//     throw new BadRequestException(`Invalid type. Must be one of: ${validTypes.join(', ')}`);
//   }

//   const newUpdate = await this.prisma.appNotification.create({
//     data: {
//       type,
//       version,
//       title,
//       androidUrl: androidUrl || null,
//       iosUrl: iosUrl || null,
//     },
//     select: {
//       id: true,
//       type: true,
//       version: true,
//       title: true,
//       androidUrl: true,
//       iosUrl: true,
//       createdAt: true,
//       updatedAt: true,
//     },
//   });

//   return {
//     ok: true,
//     message: 'App update created successfully',
//     appUpdate: newUpdate,
//   };
// }

async createAppUpdate(body: any) {
  const { type, version, title, androidUrl, iosUrl } = body;

  // Validate required fields
  if (!type || !version || !title) {
    throw new BadRequestException('type, version, and title are required.');
  }

  const validTypes = ['patch', 'minor', 'major'];
  if (!validTypes.includes(type)) {
    throw new BadRequestException(`Invalid type. Must be one of: ${validTypes.join(', ')}`);
  }

  // Create app update record
  const newUpdate = await this.prisma.appNotification.create({
    data: {
      type,
      version,
      title,
      androidUrl: androidUrl || null,
      iosUrl: iosUrl || null,
    },
    select: {
      id: true,
      type: true,
      version: true,
      title: true,
      androidUrl: true,
      iosUrl: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  // Prepare data payload for the app
  const dataPayload: Record<string, string> = {
    type,
    version,
    androidUrl: androidUrl || '',
    iosUrl: iosUrl || '',
    screen: 'app-update', // optional: tell app to navigate
  };

  try {
    // Send notification to topic 'all-users'
    await FirebaseService.sendToTopic(
      'all-users',
      `New App Update: v${version}`,
      title,
      dataPayload
    );
  } catch (error) {
    console.error('Failed to send push notification', error);
    // optionally continue without failing the API
  }

  return {
    ok: true,
    message: 'App update created and notification sent successfully',
    appUpdate: newUpdate,
  };
}


async updateAppUpdate(id: string, body: any) {
  const { type, version, title, androidUrl, iosUrl } = body;

  // Find existing app update
  const existing = await this.prisma.appNotification.findUnique({ where: { id } });
  if (!existing) {
    throw new NotFoundException('App update not found');
  }

  // Validate type if provided
  if (type) {
    const validTypes = ['patch', 'minor', 'major'];
    if (!validTypes.includes(type)) {
      throw new BadRequestException(`Invalid type. Must be one of: ${validTypes.join(', ')}`);
    }
  }

  const updated = await this.prisma.appNotification.update({
    where: { id },
    data: {
      type: type ?? existing.type,
      version: version ?? existing.version,
      title: title ?? existing.title,
      androidUrl: androidUrl ?? existing.androidUrl,
      iosUrl: iosUrl ?? existing.iosUrl,
    },
    select: {
      id: true,
      type: true,
      version: true,
      title: true,
      androidUrl: true,
      iosUrl: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  return {
    ok: true,
    message: 'App update updated successfully',
    appUpdate: updated,
  };
}



}
