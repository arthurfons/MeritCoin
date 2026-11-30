import { Module } from '@nestjs/common';
import { SemesterCreditService } from './semester-credit.service';
import { WalletLedgerService } from './wallet-ledger.service';
import { WalletsController } from './wallets.controller';
import { WalletsService } from './wallets.service';

@Module({
  controllers: [WalletsController],
  providers: [WalletsService, SemesterCreditService, WalletLedgerService],
  exports: [WalletsService, SemesterCreditService, WalletLedgerService],
})
export class WalletsModule {}
