import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Req,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import type { RequestWithUser } from '../../common/decorators/get-user.decorator';
import { ReviewsService } from './reviews.service';
import { CreateReviewDto } from './dto/create-review.dto';
import { UpdateReviewStatusDto } from './dto/update-review-status.dto';
import { CreateReviewReplyDto } from './dto/create-review-reply.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { ReviewStatus } from '@prisma/client';

@ApiTags('Reviews')
@Controller('reviews')
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) { }

  @Get('can-create/:masterId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('CLIENT')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Check if client can create a review' })
  async canCreate(
    @Param('masterId') masterId: string,
    @Req() req: RequestWithUser,
  ) {
    return this.reviewsService.canCreateReview(masterId, req.user.id);
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('CLIENT')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create new review' })
  async create(
    @Body() createReviewDto: CreateReviewDto,
    @Req() req: RequestWithUser,
  ) {
    return this.reviewsService.create(createReviewDto, req.user.id, req.user);
  }

  @Get('master/:masterId')
  @ApiOperation({ summary: 'Get reviews for master' })
  @ApiQuery({ name: 'status', required: false, enum: ReviewStatus })
  async findAllForMaster(
    @Param('masterId') masterId: string,
    @Query('status') status?: string,
  ) {
    return this.reviewsService.findAllForMaster(masterId, status);
  }

  @Get('stats/:masterId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('MASTER', 'ADMIN')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get review statistics' })
  async getStats(
    @Param('masterId') masterId: string,
    @Req() req: RequestWithUser,
  ) {
    const resolvedMasterId =
      req.user.role === 'ADMIN' ? masterId : req.user.masterProfile?.id;
    if (!resolvedMasterId)
      throw new ForbiddenException('Master profile not found');
    return this.reviewsService.getStats(resolvedMasterId);
  }

  @Put(':id/status')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update review status (admin only)' })
  async updateStatus(
    @Param('id') id: string,
    @Body() updateDto: UpdateReviewStatusDto,
    @Req() req: RequestWithUser,
  ) {
    const statusEnum = updateDto.status.toUpperCase() as ReviewStatus;
    if (!Object.values(ReviewStatus).includes(statusEnum)) {
      throw new BadRequestException(`Invalid status: ${updateDto.status}`);
    }

    return this.reviewsService.updateReviewStatus(id, statusEnum, req.user.id);
  }

  @Get('my-reviews')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('MASTER')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get reviews for authenticated master' })
  async getMyReviews(@Req() req: RequestWithUser) {
    const masterId = req.user.masterProfile?.id;
    if (!masterId) throw new BadRequestException('Master profile not found');
    return this.reviewsService.findAllForMaster(masterId, ReviewStatus.VISIBLE);
  }

  // ============================================
  // REVIEW REPLIES (Master replies to reviews)
  // ============================================

  @Post(':id/reply')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('MASTER')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Reply to a review (master only)' })
  async replyToReview(
    @Param('id') id: string,
    @Body() dto: CreateReviewReplyDto,
    @Req() req: RequestWithUser,
  ) {
    const masterId = req.user.masterProfile?.id;
    if (!masterId) throw new BadRequestException('Master profile not found');
    return this.reviewsService.replyToReview(id, masterId, dto.content);
  }

  @Delete(':id/reply')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('MASTER')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete reply to a review' })
  async deleteReply(
    @Param('id') id: string,
    @Req() req: RequestWithUser,
  ) {
    const masterId = req.user.masterProfile?.id;
    if (!masterId) throw new BadRequestException('Master profile not found');
    return this.reviewsService.deleteReply(id, masterId);
  }

  // ============================================
  // REVIEW VOTES (Helpful review voting)
  // ============================================

  @Post(':id/vote')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('CLIENT')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Vote a review as helpful' })
  async voteHelpful(
    @Param('id') id: string,
    @Req() req: RequestWithUser,
  ) {
    return this.reviewsService.voteHelpful(id, req.user.id);
  }

  @Delete(':id/vote')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('CLIENT')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Remove helpful vote' })
  async removeVote(
    @Param('id') id: string,
    @Req() req: RequestWithUser,
  ) {
    return this.reviewsService.removeVote(id, req.user.id);
  }
}
