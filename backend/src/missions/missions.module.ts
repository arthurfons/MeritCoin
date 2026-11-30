import { Module } from '@nestjs/common';
import { ActorContextService } from './actor-context.service';
import { MissionsController } from './missions.controller';
import { MissionsService } from './missions.service';

@Module({
  controllers: [MissionsController],
  providers: [MissionsService, ActorContextService],
})
export class MissionsModule {}
