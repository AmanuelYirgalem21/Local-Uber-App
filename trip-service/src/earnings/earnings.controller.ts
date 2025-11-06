import { Controller, Body, Patch, UseGuards, Request, Delete, Get, Post, Query , Param} from '@nestjs/common';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { StatusGuard } from 'src/common/guards/status.guard';
import { Status } from 'src/common/decorators/status.decorator';
import { EarningsService } from './earnings.service';


@Controller('earnings')
export class EarningsController {
    constructor(private readonly earningsService: EarningsService){}

  @Get()
  @UseGuards(JwtAuthGuard, StatusGuard)
  @Status('active')
  async getEarnings(
    @Request() request,
    @Query('type') type: 'today' | 'weekly' | 'monthly' | 'annual' | 'custom',
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return this.earningsService.getEarnings(request.user.id, type, startDate, endDate);
  }


  @Get('driver-earnings/:driverId')
  async getDriverEarnings(
  @Param('driverId') driverId: string,
) {
  return this.earningsService.getDriverEarnings(driverId);
}

}
