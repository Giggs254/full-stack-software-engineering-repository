import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { CommunitiesController } from './communities.controller';
import { CommunitiesService } from './communities.service';
import { CommunityRolesGuard } from './guards/community-roles.guard';
import { UsersModule } from '../users/users.module';

import {
  Community,
  CommunitySchema,
} from './schemas/community.schema';

import {
  Membership,
  MembershipSchema,
} from './schemas/membership.schema';

@Module({
  imports: [
    UsersModule,
    MongooseModule.forFeature([
      { name: Community.name, schema: CommunitySchema },
      { name: Membership.name, schema: MembershipSchema },
    ]),
  ],
  controllers: [CommunitiesController],
  providers: [CommunitiesService, CommunityRolesGuard],
  exports: [CommunitiesService],
})
export class CommunitiesModule {}
