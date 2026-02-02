import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  Query,
  UseGuards,
  Req,
  BadRequestException,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { LeadsService } from './leads.service';
import { CreateLeadDto } from './dto/create-lead.dto';
import { UpdateLeadStatusDto } from './dto/update-lead-status.dto';
import { SubscribeToAvailabilityDto } from './dto/subscribe-to-availability.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@ApiTags('Leads')
@Controller('leads')
export class LeadsController {
  constructor(private readonly leadsService: LeadsService) { }

  @Post()
  @Throttle({ default: { limit: 3, ttl: 60000 } })
  @ApiOperation({
    summary: 'Create new lead',
    description: 'Only authorized clients can create leads. Authentication and CLIENT role required.'
  })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('CLIENT')
  @ApiBearerAuth()
  @ApiResponse({ status: 201, description: 'Lead created successfully' })
  @ApiResponse({ status: 400, description: 'Spam protection triggered' })
  async create(@Body() createLeadDto: CreateLeadDto, @Req() req: any) {
    const authUser = req.user;
    const ipAddress = req.ip || req.headers['x-forwarded-for'] || req.connection?.remoteAddress;
    return this.leadsService.create(createLeadDto, authUser, ipAddress);
  }

  @Get('stats')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('MASTER', 'ADMIN')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get lead statistics' })
  async getStats(@Req() req: any) {
    return this.leadsService.getStats(req.user);
  }

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('MASTER', 'ADMIN', 'CLIENT')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get leads for authenticated user (master or client)' })
  @ApiQuery({ name: 'status', required: false })
  async findAll(
    @Req() req: any,
    @Query('status') status?: string,
  ) {
    return this.leadsService.findAll(req.user, status);
  }

  @Patch(':id/status')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('MASTER', 'ADMIN')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update lead status' })
  async updateStatus(
    @Param('id') id: string,
    @Body() updateDto: UpdateLeadStatusDto,
    @Req() req: any,
  ) {
    return this.leadsService.updateStatus(id, req.user, updateDto);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('MASTER', 'ADMIN')
  @ApiBearerAuth()
  async findOne(@Param('id') idOrEncoded: string, @Req() req: any) {
    return this.leadsService.findOne(idOrEncoded, req.user);
  }

  @Get('active-to-master/:masterId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('CLIENT')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Check if client has an active lead to a specific master' })
  @ApiResponse({ status: 200, description: 'Returns active lead info or null' })
  async getActiveLeadToMaster(@Param('masterId') masterId: string, @Req() req: any) {
    return this.leadsService.getActiveLeadToMaster(req.user.id, masterId);
  }

  @Post('subscribe-availability')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('CLIENT')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Subscribe to master availability notifications' })
  @ApiResponse({ status: 201, description: 'Subscribed successfully' })
  async subscribeToAvailability(@Body() dto: SubscribeToAvailabilityDto, @Req() req: any) {
    return this.leadsService.subscribeToAvailability(req.user.id, dto.masterId);
  }

  @Post('unsubscribe-availability/:masterId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('CLIENT')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Unsubscribe from master availability notifications' })
  async unsubscribeFromAvailability(@Param('masterId') masterId: string, @Req() req: any) {
    return this.leadsService.unsubscribeFromAvailability(req.user.id, masterId);
  }
}