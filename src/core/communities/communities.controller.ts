
import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
} from '@nestjs/common';

import { CommunitiesService } from './communities.service';
import { CreateCommunityDto } from './dto/create-community.dto';
import { CommunityDocument } from './schemas/community.schema';
import { ParseObjectIdPipe } from '../../common/pipes/parse-object-id.pipe';
import { CreateMembershipDto } from './dto/create-membership.dto';

@Controller('api/communities')
export class CommunitiesController {
  constructor(
    private readonly communitiesService: CommunitiesService,
  ) {}

  @Get()
  findAll(
    @Query('search') search?: string,
  ): Promise<CommunityDocument[]> {
    return this.communitiesService.findAll(search);
  }

  @Get(':id')
  findOne(
    @Param('id', ParseObjectIdPipe) id: string,
  ): Promise<CommunityDocument> {
    return this.communitiesService.findOne(id);
  }

  @Post()
  create(
    @Body() data: CreateCommunityDto,
  ): Promise<CommunityDocument> {
    return this.communitiesService.create(data);
  }

  // POST /api/communities/:id/members
@Post(':id/members')
addMember(
  @Param('id', ParseObjectIdPipe) id: string,
  @Body() data: CreateMembershipDto,
) {
  return this.communitiesService.addMember(id, data);
}
}
