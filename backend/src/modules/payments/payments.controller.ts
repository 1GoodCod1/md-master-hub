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
import { GetUser } from '../../common/decorators/get-user.decorator';
import type { JwtUser } from '../../common/interfaces/jwt-user.interface';
import type {
  RequestWithOptionalUser,
  RequestWithUser,
} from '../../common/decorators/get-user.decorator';

@ApiTags('Payments')
@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Post('create-checkout')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('MASTER')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create Stripe checkout session for tariff' })
  async createCheckout(
    @Body() createPaymentDto: CreatePaymentDto,
    @GetUser() user: JwtUser,
  ) {
    return this.paymentsService.createCheckoutSession(
      createPaymentDto,
      user.id,
    );
  }

  @Post('create-mia-checkout')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('MASTER')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create MIA QR payment for tariff' })
  async createMiaCheckout(
    @Body() createPaymentDto: CreatePaymentDto,
    @GetUser() user: JwtUser,
  ) {
    return this.paymentsService.createMiaCheckout(createPaymentDto, user.id);
  }

  @Post('mia-callback')
  @ApiOperation({ summary: 'MIA payment callback (webhook)' })
  async miaCallback(@Body() body: { orderId?: string }) {
    const orderId = body?.orderId;
    if (!orderId) throw new BadRequestException('orderId required');
    return this.paymentsService.handleMiaCallback(orderId);
  }

  @Post('mia-sandbox-simulate')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('MASTER')
  @ApiBearerAuth()
  @ApiOperation({
    summary:
      'Sandbox: simulate MIA payment (only when MIA_SANDBOX=true). Call after create-mia-checkout.',
  })
  async miaSandboxSimulate(
    @Body() body: { paymentId: string },
    @GetUser() user: JwtUser,
  ) {
    if (!body?.paymentId) throw new BadRequestException('paymentId required');
    return this.paymentsService.simulateMiaSandboxPayment(
      body.paymentId,
      user.id,
    );
  }

  @Post('create-pin-checkout')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('MASTER')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create Stripe checkout session for pin' })
  async createPinCheckout(
    @Body() createPinDto: CreatePinPaymentDto,
    @GetUser() user: JwtUser,
  ) {
    return this.paymentsService.createPinCheckoutSession(createPinDto, user.id);
  }

  @Post('webhook')
  @ApiOperation({ summary: 'Stripe webhook endpoint' })
  @ApiHeader({ name: 'stripe-signature', required: true })
  async handleWebhook(
    @Headers('stripe-signature') signature: string,
    @Req() req: RequestWithUser & { rawBody?: Buffer },
  ) {
    const raw = req.rawBody;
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
  async getPaymentsForMaster(
    @Param('masterId') masterId: string,
    @GetUser() user: JwtUser,
  ) {
    return this.paymentsService.getPaymentsForMaster(masterId, user);
  }

  @Get('stats/:masterId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('MASTER', 'ADMIN')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get payment statistics' })
  async getPaymentStats(
    @Param('masterId') masterId: string,
    @GetUser() user: JwtUser,
  ) {
    return this.paymentsService.getPaymentStats(masterId, user);
  }

  @Get('my-payments')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('MASTER')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get payments for authenticated master' })
  async getMyPayments(@GetUser() user: JwtUser) {
    const masterId = user.masterProfile?.id;
    if (!masterId) throw new BadRequestException('Master profile not found');
    return this.paymentsService.getPaymentsForMaster(masterId, user);
  }

  @Post('confirm-pending-upgrade')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('MASTER')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Confirm pending upgrade' })
  async confirmPendingUpgrade(@GetUser() user: JwtUser) {
    return this.paymentsService.confirmPendingUpgrade(user.id);
  }

  @Post('cancel-pending-upgrade')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('MASTER')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Cancel pending upgrade' })
  async cancelPendingUpgrade(@GetUser() user: JwtUser) {
    return this.paymentsService.cancelPendingUpgrade(user.id);
  }

  @Post('cancel-tariff-at-period-end')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('MASTER')
  @ApiBearerAuth()
  @ApiOperation({
    summary:
      'Cancel subscription at period end (stays active until tariffExpiresAt)',
  })
  async cancelTariffAtPeriodEnd(@GetUser() user: JwtUser) {
    return this.paymentsService.cancelTariffAtPeriodEnd(user.id);
  }

  @Post('create-extra-photos-checkout')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('MASTER')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create checkout session for extra photos' })
  async createExtraPhotosCheckout(
    @Body() dto: CreateExtraPhotosPaymentDto,
    @GetUser() user: JwtUser,
  ) {
    return this.paymentsService.createExtraPhotosCheckout(dto, user.id);
  }

  @Post('create-premium-lead-checkout')
  @UseGuards(OptionalJwtAuthGuard)
  @ApiOperation({ summary: 'Create checkout session for premium lead' })
  async createPremiumLeadCheckout(
    @Body() dto: CreatePremiumLeadPaymentDto,
    @Req() req: RequestWithOptionalUser,
  ) {
    return this.paymentsService.createPremiumLeadCheckout(dto, req.user?.id);
  }

  @Get('check-premium-lead-payment/:sessionId')
  @ApiOperation({ summary: 'Check premium lead payment status' })
  async checkPremiumLeadPayment(@Param('sessionId') sessionId: string) {
    return this.paymentsService.checkPremiumLeadPayment(sessionId);
  }
}
