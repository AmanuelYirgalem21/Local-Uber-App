import { AppUpdateService } from './app-update.service';
import { Controller, Body, Patch, UseGuards, Request, Delete, Get, Query, Post, Param, NotFoundException,  UseInterceptors, UploadedFiles } from '@nestjs/common';
import { ZodValidationPipe } from 'src/common/pipes/zod-validation.pipe';
import { z } from 'zod';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { StatusGuard } from 'src/common/guards/status.guard';
import { Status } from 'src/common/decorators/status.decorator';
import { MessagePattern, EventPattern, Payload } from '@nestjs/microservices';
import { FileUploadInterceptor } from 'src/common/interceptors/file-upload.interceptor';

@Controller('app-update')
export class AppUpdateController {
    constructor(private readonly appUpdateService: AppUpdateService ){}


@Get()
  async getAppUpdates(
    @Query('search') search?: string,
    @Query('type') type?: string, // e.g. all | major | minor | patch | major,minor
    @Query('page') page = '1',
    @Query('limit') limit = '10',
  ) {
    return this.appUpdateService.getAppUpdates({
      search,
      type,
      page: Number(page),
      limit: Number(limit),
    });
  }


  @Get('export')
  async exportAppUpdates(
    @Query('type') type?: string, // all | major | minor | patch | major,minor
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return this.appUpdateService.exportAppUpdatesToCsv({ type, startDate, endDate });
  }


@Get(':id')
async getAppUpdateById(@Param('id') id: string) {
  return this.appUpdateService.getAppUpdateById(id);
}

@Delete(':id')
@UseGuards(JwtAuthGuard)
async deleteAppUpdate(@Param('id') id: string) {
  return this.appUpdateService.deleteAppUpdate(id);
}


@Post()
@UseGuards(JwtAuthGuard)
async createAppUpdate(@Body() body: any) {
  return this.appUpdateService.createAppUpdate(body);
}


@Patch(':id')
@UseGuards(JwtAuthGuard)
async updateAppUpdate(@Param('id') id: string, @Body() body: any) {
  return this.appUpdateService.updateAppUpdate(id, body);
}



}
