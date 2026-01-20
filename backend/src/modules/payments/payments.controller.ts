import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  UseGuards,
  Req,
  Headers,
  BadRequestException,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiHeader,
} from '@nestjs/swagger';
import { PaymentsService } from './payments.service';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { CreatePinPaymentDto } from './dto/create-pin-payment.dto';
import { CreateExtraPhotosPaymentDto } from './dto/create-extra-photos-payment.dto';
import { CreatePremiumLeadPaymentDto } from './dto/create-premium-lead-payment.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { OptionalJwtAuthGuard } from '../../common/guards/optional-jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@ApiTags('Payments')
@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) { }

  @Post('create-checkout')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('MASTER')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create Stripe checkout session for tariff' })
  async createCheckout(@Body() createPaymentDto: CreatePaymentDto, @Req() req: any) {
    return this.paymentsService.createCheckoutSession(createPaymentDto, req.user.id);
  }

  @Post('create-pin-checkout')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('MASTER')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create Stripe checkout session for pin' })
  async createPinCheckout(@Body() createPinDto: CreatePinPaymentDto, @Req() req: any) {
    return this.paymentsService.createPinCheckoutSession(createPinDto, req.user.id);
  }

  @Post('webhook')
  @ApiOperation({ summary: 'Stripe webhook endpoint' })
  @ApiHeader({ name: 'stripe-signature', required: true })
  async handleWebhook(@Headers('stripe-signature') signature: string, @Req() req: any) {
    const raw = (req as any).rawBody;
    if (!raw || !Buffer.isBuffer(raw)) {
      throw new BadRequestException('Webhook requires raw body');
    }
    return this.paymentsService.handleWebhook(raw, signature);
  }

  @Get('master/:masterId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('MASTER', 'ADMIN')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get payments for master' })
  async getPaymentsForMaster(@Param('masterId') masterId: string, @Req() req: any) {
    return this.paymentsService.getPaymentsForMaster(masterId, req.user);
  }

  @Get('stats/:masterId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('MASTER', 'ADMIN')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get payment statistics' })
  async getPaymentStats(@Param('masterId') masterId: string, @Req() req: any) {
    return this.paymentsService.getPaymentStats(masterId, req.user);
  }

  @Get('my-payments')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('MASTER')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get payments for authenticated master' })
  async getMyPayments(@Req() req: any) {
    const masterId = req.user.masterProfile?.id;
    if (!masterId) throw new BadRequestException('Master profile not found');
    return this.paymentsService.getPaymentsForMaster(masterId, req.user);
  }

  @Post('confirm-pending-upgrade')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('MASTER')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Confirm pending upgrade' })
  async confirmPendingUpgrade(@Req() req: any) {
    return this.paymentsService.confirmPendingUpgrade(req.user.id);
  }

  @Post('cancel-pending-upgrade')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('MASTER')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Cancel pending upgrade' })
  async cancelPendingUpgrade(@Req() req: any) {
    return this.paymentsService.cancelPendingUpgrade(req.user.id);
  }

  @Post('create-extra-photos-checkout')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('MASTER')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create checkout session for extra photos' })
  async createExtraPhotosCheckout(@Body() dto: CreateExtraPhotosPaymentDto, @Req() req: any) {
    return this.paymentsService.createExtraPhotosCheckout(dto, req.user.id);
  }

  @Post('create-premium-lead-checkout')
  @UseGuards(OptionalJwtAuthGuard)
  @ApiOperation({ summary: 'Create checkout session for premium lead' })
  async createPremiumLeadCheckout(@Body() dto: CreatePremiumLeadPaymentDto, @Req() req: any) {
    return this.paymentsService.createPremiumLeadCheckout(dto, req.user?.id);
  }

  @Get('check-premium-lead-payment/:sessionId')
  @ApiOperation({ summary: 'Check premium lead payment status' })
  async checkPremiumLeadPayment(@Param('sessionId') sessionId: string) {
    return this.paymentsService.checkPremiumLeadPayment(sessionId);
  }
}