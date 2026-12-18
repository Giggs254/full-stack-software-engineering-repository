import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  Patch,
  UseGuards,
} from '@nestjs/common';

import { CommunitiesService } from './communities.service';
import { CreateCommunityDto } from './dto/create-community.dto';
import { CommunityDocument } from './schemas/community.schema';
import { ParseObjectIdPipe } from '../../common/pipes/parse-object-id.pipe';
import { CurrentUser } from '../../auth/decorators/current-user.decorator';
import { Public } from '../../auth/decorators/public.decorator';
import { UpdateCommunityDto } from './dto/update-community.dto';
import { CommunityRoles } from './decorators/community-roles.decorator';
import { CommunityRolesGuard } from './guards/community-roles.guard';
import { MembershipRole } from './schemas/membership.schema';

interface AuthenticatedUser {
  userId: string;
  email: string;
}

@Controller('api/communities')
export class CommunitiesController {
  constructor(
    private readonly communitiesService: CommunitiesService,
  ) {}

  @Public()
  @Get()
  findAll(
    @Query('search') search?: string,
  ): Promise<CommunityDocument[]> {
    return this.communitiesService.findAll(search);
  }

  @Public()
  @Get(':id')
  findOne(
    @Param('id', ParseObjectIdPipe) id: string,
  ): Promise<CommunityDocument> {
    return this.communitiesService.findOne(id);
  }

  @Post()
  create(
    @Body() data: CreateCommunityDto,
    @CurrentUser() user: AuthenticatedUser,
  ): Promise<CommunityDocument> {
    return this.communitiesService.create(data, user.userId);
  }

  @Post(':id/members')
  addMember(
    @Param('id', ParseObjectIdPipe) id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.communitiesService.addMember(id, user.userId);
  }

    @Patch(':id')
  @UseGuards(CommunityRolesGuard)
  @CommunityRoles(MembershipRole.ADMIN)
  update(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() data: UpdateCommunityDto,
  ): Promise<CommunityDocument> {
    return this.communitiesService.update(id, data);
  }
}
