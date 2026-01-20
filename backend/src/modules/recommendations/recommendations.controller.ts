import { Controller, Get, Post, Body, Query, Param, Req, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { RecommendationsService } from './recommendations.service';
import { OptionalJwtAuthGuard } from '../../common/guards/optional-jwt-auth.guard';
import { TrackActivityDto } from './dto/track-activity.dto';

@ApiTags('Recommendations')
@Controller('recommendations')
export class RecommendationsController {
  constructor(private readonly recommendationsService: RecommendationsService) { }

  @Get('personalized')
  @UseGuards(OptionalJwtAuthGuard)
  @ApiOperation({ summary: 'Get personalized recommendations' })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async getPersonalized(@Req() req: any, @Query('limit') limit?: string) {
    return this.recommendationsService.getPersonalizedRecommendations(
      req.user?.id,
      this.extractSessionId(req),
      limit ? parseInt(limit) : 10,
    );
  }

  @Get('similar/:masterId')
  @ApiOperation({ summary: 'Get similar masters' })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async getSimilar(@Param('masterId') masterId: string, @Query('limit') limit?: string) {
    return this.recommendationsService.getSimilarMasters(masterId, limit ? parseInt(limit) : 5);
  }

  @Get('recently-viewed')
  @UseGuards(OptionalJwtAuthGuard)
  @ApiOperation({ summary: 'Get recently viewed masters' })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async getRecentlyViewed(@Req() req: any, @Query('limit') limit?: string) {
    return this.recommendationsService.getRecentlyViewed(
      req.user?.id,
      this.extractSessionId(req),
      limit ? parseInt(limit) : 10,
    );
  }

  @Post('track')
  @UseGuards(OptionalJwtAuthGuard)
  @ApiOperation({ summary: 'Track user activity' })
  async trackActivity(@Body() dto: TrackActivityDto, @Req() req: any) {
    const ipAddress = req.ip || req.headers['x-forwarded-for'] || req.connection?.remoteAddress;
    const userAgent = req.headers['user-agent'];

    await this.recommendationsService.trackActivity({
      ...dto,
      userId: req.user?.id,
      sessionId: this.extractSessionId(req),
      ipAddress,
      userAgent,
    });

    return { success: true };
  }

  private extractSessionId(req: any): string | undefined {
    return req.sessionID || req.headers['x-session-id'];
  }
}
