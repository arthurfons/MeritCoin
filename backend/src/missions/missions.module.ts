import { Module } from '@nestjs/common';
import { WalletsModule } from '../wallets/wallets.module';
import { MissionsController } from './missions.controller';
import { MissionsService } from './missions.service';

@Module({
  imports: [WalletsModule],
  controllers: [MissionsController],
  providers: [MissionsService],
})
export class MissionsModule {}
