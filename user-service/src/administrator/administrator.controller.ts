import { Controller, Body, Patch, UseGuards, Request, Delete, Get, Query, Post, Param, NotFoundException,  UseInterceptors, UploadedFiles } from '@nestjs/common';
import { ZodValidationPipe } from 'src/common/pipes/zod-validation.pipe';
import { z } from 'zod';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { StatusGuard } from 'src/common/guards/status.guard';
import { Status } from 'src/common/decorators/status.decorator';
import { MessagePattern, EventPattern, Payload } from '@nestjs/microservices';
import { FileUploadInterceptor } from 'src/common/interceptors/file-upload.interceptor';
import { AdministratorService } from './administrator.service';

@Controller('administrator')
export class AdministratorController {
    constructor ( private readonly administratorService:AdministratorService){}

@Get()
async getAdmins(
  @Query('search') search?: string,
  @Query('type') type?: string, // all | super | general
  @Query('status') status?: string, // all | active | pending | deleted
  @Query('page') page = '1',
  @Query('limit') limit = '10',
) {
  return this.administratorService.getAdmins({
    search,
    type,
    status,
    page: Number(page),
    limit: Number(limit),
  });
}


@Get(':id')
async getAdminById(@Param('id') id: string) {
  return this.administratorService.getAdminById(id);
}

@Patch(':id')
async updateAdmin(
  @Param('id') id: string,
  @Body() body: any,
) {
  return this.administratorService.updateAdmin(id, body);
}


@Post()
async createAdmin(@Body() body: any) {
  return this.administratorService.createAdmin(body);
}


@Patch('/:id')
async restoreAdmin(@Param('id') id: string) {
  return this.administratorService.restoreAdmin(id);
}



@Patch('profile')
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileUploadInterceptor(['photo']))
  async updateProfile(
    @Request() req,
    @Body() body: any,
    @UploadedFiles() files?: { photo?: Express.Multer.File[] },
  ) {
    const adminId = req.user.id; // Extracted from JWT
    return this.administratorService.updateProfile(adminId, body, files);
  }
}
