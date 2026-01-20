import { Controller, Post, Body, Get, UseGuards, Req } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { PhoneVerificationService } from './phone-verification.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { VerifyCodeDto } from './dto/verify-code.dto';

@ApiTags('Phone Verification')
@Controller('phone-verification')
export class PhoneVerificationController {
  constructor(private readonly phoneVerificationService: PhoneVerificationService) {}

  @Post('send-code')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Send verification code to user phone' })
  @ApiResponse({ status: 200, description: 'Verification code sent successfully' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  async sendCode(@Req() req: any) {
    return this.phoneVerificationService.sendVerificationCode(req.user.id);
  }

  @Post('verify')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Verify phone with code' })
  @ApiResponse({ status: 200, description: 'Phone verified successfully' })
  @ApiResponse({ status: 400, description: 'Invalid code' })
  async verify(@Req() req: any, @Body() dto: VerifyCodeDto) {
    return this.phoneVerificationService.verifyCode(req.user.id, dto.code);
  }

  @Get('status')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get phone verification status' })
  @ApiResponse({ status: 200, description: 'Verification status retrieved' })
  async getStatus(@Req() req: any) {
    return this.phoneVerificationService.getVerificationStatus(req.user.id);
  }
}
