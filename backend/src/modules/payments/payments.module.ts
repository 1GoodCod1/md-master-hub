import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PaymentsService } from './payments.service';
import { PaymentsController } from './payments.controller';
import { PrismaModule } from '../../shared/database/prisma.module';
import { MastersModule } from '../masters/masters.module';
import { TariffsModule } from '../tariffs/tariffs.module';

// Новые специализированные сервисы
import { PaymentsStripeService } from './services/payments-stripe.service';
import { PaymentsWebhookService } from './services/payments-webhook.service';
import { PaymentsQueryService } from './services/payments-query.service';
import { PaymentsUpgradeService } from './services/payments-upgrade.service';

@Module({
  imports: [
    ConfigModule,
    PrismaModule,
    MastersModule,
    TariffsModule,
  ],
  controllers: [PaymentsController],
  providers: [
    PaymentsService,
    PaymentsStripeService,
    PaymentsWebhookService,
    PaymentsQueryService,
    PaymentsUpgradeService,
  ],
  exports: [PaymentsService],
})
export class PaymentsModule { }