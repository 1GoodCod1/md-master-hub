import {
  Controller,
  Get,
  Post,
  Put,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Req,
  ParseIntPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { MastersService } from './masters.service';
import { UpdateMasterDto } from './dto/update-master.dto';
import { SearchMastersDto } from './dto/search-masters.dto';
import { SetMasterAvatarDto } from './dto/set-avatar.dto';
import { CreatePinDto } from './dto/create-pin.dto';
import { UpdateOnlineStatusDto } from './dto/update-online-status.dto';
import { UpdateAvailabilityStatusDto } from './dto/update-availability-status.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { OptionalJwtAuthGuard } from '../../common/guards/optional-jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@ApiTags('Masters')
@Controller('masters')
export class MastersController {
  constructor(
    private readonly mastersService: MastersService,
  ) { }

  @Get()
  @ApiOperation({ summary: 'Search masters with filters' })
  async findAll(@Query() searchDto: SearchMastersDto) {
    return this.mastersService.findAll(searchDto);
  }

  @Get('filters')
  @ApiOperation({ summary: 'Get available search filters' })
  async getFilters() {
    return this.mastersService.getSearchFilters();
  }

  @Get('popular')
  @ApiOperation({ summary: 'Get popular masters' })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async getPopularMasters(@Query('limit', new ParseIntPipe({ optional: true })) limit = 10) {
    return this.mastersService.getPopularMasters(limit);
  }

  @Get(':slug/photos')
  @ApiOperation({ summary: 'Get master photos (public, max 15)' })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async getMasterPhotos(
    @Param('slug') slugOrId: string,
    @Query('limit', new ParseIntPipe({ optional: true })) limit = 15,
  ) {
    return this.mastersService.getMasterPhotos(slugOrId, limit);
  }

  @Get('new')
  @ApiOperation({ summary: 'Get new masters' })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async getNewMasters(@Query('limit', new ParseIntPipe({ optional: true })) limit = 10) {
    return this.mastersService.getNewMasters(limit);
  }

  @Get('landing-stats')
  @ApiOperation({ summary: 'Get landing page stats (public)' })
  async getLandingStats() {
    return this.mastersService.getLandingStats();
  }

  @Get('profile/me')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('MASTER', 'ADMIN')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get master profile (authenticated)' })
  async getProfile(@Req() req: any) {
    return this.mastersService.getProfile(req.user.id);
  }

  @Put('profile/me')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('MASTER', 'ADMIN')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update master profile' })
  async updateProfile(
    @Req() req: any,
    @Body() updateDto: UpdateMasterDto,
  ) {
    return this.mastersService.updateProfile(req.user.id, updateDto);
  }

  @Patch('avatar/me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Set current user master avatar by fileId' })
  async setAvatar(@Body() dto: SetMasterAvatarDto, @Req() req: any) {
    return this.mastersService.setMyAvatar(req.user.id, dto.fileId);
  }

  @Get('photos/me')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('MASTER', 'ADMIN')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get my photos' })
  async getMyPhotos(@Req() req: any) {
    return this.mastersService.getMyPhotos(req.user.id);
  }

  @Delete('photos/:fileId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('MASTER', 'ADMIN')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get by my photo by id' })
  async removeMyPhoto(@Param('fileId') fileId: string, @Req() req: any) {
    return this.mastersService.removeMyPhoto(req.user.id, fileId);
  }

  @Get('tariff/me')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('MASTER', 'ADMIN')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get current tariff info' })
  async getTariff(@Req() req: any) {
    return this.mastersService.getTariff(req.user.id);
  }

  @Get('stats/me')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('MASTER', 'ADMIN')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get master statistics' })
  async getStats(@Req() req: any) {
    return this.mastersService.getStats(req.user.id);
  }

  @Patch('online-status/me')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('MASTER', 'ADMIN')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update master online status' })
  async updateOnlineStatus(@Req() req: any, @Body() dto: UpdateOnlineStatusDto) {
    return this.mastersService.updateOnlineStatus(req.user.id, dto.isOnline);
  }

  @Patch('availability-status/me')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('MASTER', 'ADMIN')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update master availability status and max leads' })
  async updateAvailabilityStatus(@Req() req: any, @Body() dto: UpdateAvailabilityStatusDto) {
    return this.mastersService.updateAvailabilityStatus(req.user.id, dto);
  }

  @Get('availability-status/me')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('MASTER', 'ADMIN')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get master availability status' })
  async getAvailabilityStatus(@Req() req: any) {
    return this.mastersService.getAvailabilityStatus(req.user.id);
  }

  @Get(':slug')
  @UseGuards(OptionalJwtAuthGuard)
  @ApiOperation({ summary: 'Get master by slug or ID' })
  async findOne(@Param('slug') slugOrId: string, @Req() req: any) {
    return this.mastersService.findOne(slugOrId, req, true);
  }

  // Pins endpoints
  @Get('pins/me')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('MASTER', 'ADMIN')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get my active pins' })
  async getMyPins(@Req() req: any) {
    return this.mastersService.getMyPins(req.user.id);
  }

  @Get('pins/me/stats')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('MASTER', 'ADMIN')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get pin statistics' })
  async getPinStats(@Req() req: any) {
    return this.mastersService.getPinStats(req.user.id);
  }

  @Post('pins')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('MASTER', 'ADMIN')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a pin (after payment)' })
  async createPin(@Req() req: any, @Body() createPinDto: CreatePinDto) {
    return this.mastersService.createPin(req.user.id, createPinDto);
  }

  @Delete('pins/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('MASTER', 'ADMIN')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete a pin' })
  async deletePin(@Req() req: any, @Param('id') pinId: string) {
    return this.mastersService.deletePin(req.user.id, pinId);
  }
}