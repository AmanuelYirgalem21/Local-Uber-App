import { Controller, Body, Patch, UseGuards, Request, Delete, Get, Query, Post, Param, NotFoundException,  UseInterceptors, UploadedFiles } from '@nestjs/common';
import { ZodValidationPipe } from 'src/common/pipes/zod-validation.pipe';
import { z } from 'zod';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { StatusGuard } from 'src/common/guards/status.guard';
import { Status } from 'src/common/decorators/status.decorator';
import { MessagePattern, EventPattern, Payload } from '@nestjs/microservices';
import { FileUploadInterceptor } from 'src/common/interceptors/file-upload.interceptor';
import { AdministratorService } from './administrator.service';
import { ApiTags, ApiOperation, ApiBody, ApiResponse, ApiQuery, ApiParam, ApiConsumes } from '@nestjs/swagger';
import { ApiSuccessResponse } from 'src/common/swagger/decorators/api-success-response.decorator';
import { ApiErrorResponse } from 'src/common/swagger/decorators/api-error-response.decorator';
import { AdminAdminsResponseDto, AdminProfileDto, RestoreAdminResponseDto, MyProfileResponseDto } from './responses/administrators-response';
import { AdminAdminsQueryDto, UpdateAdminDto, CreateAdminDto, UpdateMyProfileDto } from './schemas/administrator-profile-schema';
import { adminAdminsQuerySchema, adminIdParamSchema, updateAdminBodySchema, createAdminBodySchema, updateMyProfileBodySchema } from './schemas/administrator-profile-schema';










@Controller('administrator')
export class AdministratorController {
    constructor ( private readonly administratorService:AdministratorService){}

// @Get()
// async getAdmins(
//   @Query('search') search?: string,
//   @Query('type') type?: string, // all | super | general
//   @Query('status') status?: string, // all | active | pending | deleted
//   @Query('page') page = '1',
//   @Query('limit') limit = '10',
// ) {
//   return this.administratorService.getAdmins({
//     search,
//     type,
//     status,
//     page: Number(page),
//     limit: Number(limit),
//   });
// }



@Get()
@UseGuards(JwtAuthGuard)
@ApiOperation({
  summary: 'Admin: List all administrators',
  description: 'Super admins only. Manage team members, permissions, and audit access.',
})
@ApiQuery({ name: 'search', required: false, type: String, example: 'Abebe' })
@ApiQuery({
  name: 'type',
  required: false,
  enum: ['all', 'super', 'general'],
  default: 'all',
})
@ApiQuery({
  name: 'status',
  required: false,
  enum: ['all', 'active', 'pending', 'deleted'],
  default: 'all',
})
@ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
@ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })

@ApiSuccessResponse('Administrators fetched successfully', AdminAdminsResponseDto)

@ApiErrorResponse(400, 'Invalid query parameters')
@ApiErrorResponse(401, 'Unauthorized')
@ApiErrorResponse(403, 'Forbidden - Super admin only')

async getAdmins(
  @Query(new ZodValidationPipe(adminAdminsQuerySchema))
  query: AdminAdminsQueryDto,
) {
  return this.administratorService.getAdmins(query);
}






// @Get(':id')
// async getAdminById(@Param('id') id: string) {
//   return this.administratorService.getAdminById(id);
// }


@Get(':id')
@UseGuards(JwtAuthGuard)
@ApiOperation({
  summary: 'Admin: Get admin profile by ID',
  description: 'Super admins only. View full details of any administrator.',
})
@ApiParam({
  name: 'id',
  type: String,
  example: 'adm_3fa85f64-5717-4562-b3fc-2c963f66afa6',
  description: 'Admin ID (adm_ prefixed UUID)',
})

@ApiSuccessResponse('Admin profile retrieved successfully', AdminProfileDto)

@ApiErrorResponse(400, 'Invalid admin ID format')
@ApiErrorResponse(401, 'Unauthorized')
@ApiErrorResponse(403, 'Forbidden - Super admin only')
@ApiErrorResponse(404, 'Admin not found')

async getAdminById(
  @Param(new ZodValidationPipe(adminIdParamSchema))
  params: { id: string },
) {
  return this.administratorService.getAdminById(params.id);
}




// @Patch(':id')
// async updateAdmin(
//   @Param('id') id: string,
//   @Body() body: any,
// ) {
//   return this.administratorService.updateAdmin(id, body);
// }



@Patch(':id')
@UseGuards(JwtAuthGuard)
@ApiOperation({
  summary: 'Admin: Update administrator profile',
  description: 'Super admins only. Update name, role, status, or soft-delete any admin.',
})
@ApiParam({
  name: 'id',
  type: String,
  example: 'adm_3fa85f64-5717-4562-b3fc-2c963f66afa6',
})

@ApiBody({ type: UpdateAdminDto })

@ApiSuccessResponse('Admin updated successfully', AdminProfileDto)

@ApiErrorResponse(400, 'Invalid admin ID format')
@ApiErrorResponse(400, 'At least one field must be provided')
@ApiErrorResponse(400, 'Invalid phone number format')
@ApiErrorResponse(401, 'Unauthorized')
@ApiErrorResponse(403, 'Forbidden - Super admin only')
@ApiErrorResponse(404, 'Admin not found')

async updateAdmin(
  @Param(new ZodValidationPipe(adminIdParamSchema)) params: { id: string },
  @Body(new ZodValidationPipe(updateAdminBodySchema)) body: UpdateAdminDto,
) {
  return this.administratorService.updateAdmin(params.id, body);
}


// @Post()
// async createAdmin(@Body() body: any) {
//   return this.administratorService.createAdmin(body);
// }



@Post()
@UseGuards(JwtAuthGuard)
@ApiOperation({
  summary: 'Admin: Create new administrator',
  description: 'Super admins only. Creates a pending admin and sends password setup link.',
})
@ApiBody({ type: CreateAdminDto })

@ApiSuccessResponse('Admin created successfully. Password setup email sent.', AdminProfileDto)

@ApiErrorResponse(400, 'Invalid phone number format')
@ApiErrorResponse(400, 'Admin with this email or phone already exists')
@ApiErrorResponse(400, 'Failed to send password setup email')
@ApiErrorResponse(401, 'Unauthorized')
@ApiErrorResponse(403, 'Forbidden - Super admin only')

async createAdmin(
  @Body(new ZodValidationPipe(createAdminBodySchema))
  body: CreateAdminDto,
) {
  return this.administratorService.createAdmin(body);
}




// @Patch('/:id')
// async restoreAdmin(@Param('id') id: string) {
//   return this.administratorService.restoreAdmin(id);
// }


@Patch(':id/restore')
@UseGuards(JwtAuthGuard)
@ApiOperation({ summary: 'Restore a deleted admin (Super admin only)' })
@ApiParam({
  name: 'id',
  example: 'adm_3fa85f64-5717-4562-b3fc-2c963f66afa6',
})
@ApiSuccessResponse('Admin restored', RestoreAdminResponseDto)
@ApiErrorResponse(400, 'Invalid admin ID format')
@ApiErrorResponse(400, 'Only deleted admins can be restored')
@ApiErrorResponse(404, 'Admin not found')

async restoreAdmin(
  @Param(new ZodValidationPipe(adminIdParamSchema))
  { id }: { id: string },
) {
  return this.administratorService.restoreAdmin(id);
}



// @Patch('profile')
//   @UseGuards(JwtAuthGuard)
//   @UseInterceptors(FileUploadInterceptor(['photo']))
//   async updateProfile(
//     @Request() req,
//     @Body() body: any,
//     @UploadedFiles() files?: { photo?: Express.Multer.File[] },
//   ) {
//     const adminId = req.user.id; // Extracted from JWT
//     return this.administratorService.updateProfile(adminId, body, files);
//   }




@Patch('profile')
@UseGuards(JwtAuthGuard)
@UseInterceptors(FileUploadInterceptor(['photo']))
@ApiOperation({ summary: 'Update my admin profile (photo + details + password)' })
@ApiConsumes('multipart/form-data')
@ApiBody({
  description: 'Update profile with optional photo and password change',
  type: UpdateMyProfileDto,
})
@ApiSuccessResponse('Profile updated successfully', MyProfileResponseDto)
@ApiErrorResponse(400, 'Validation failed / Old password incorrect / Passwords do not match')
@ApiErrorResponse(401, 'Unauthorized')
@ApiErrorResponse(413, 'File too large')
@ApiErrorResponse(415, 'Unsupported file type')
@ApiErrorResponse(500, 'Failed to upload file to S3')

async updateProfile(
  @Request() request,
  @Body(new ZodValidationPipe(updateMyProfileBodySchema))
  body: UpdateMyProfileDto,

  @UploadedFiles()
  files: { photo?: Express.Multer.File[] },
) {
  const adminId = request.user.id;
  return this.administratorService.updateProfile(adminId, body, files);
}
}
