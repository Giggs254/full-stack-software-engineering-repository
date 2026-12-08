
import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
} from '@nestjs/common';

import { CommunitiesService } from './communities.service';
import { Community } from './community.interface';

@Controller('api/communities')
export class CommunitiesController {
  constructor(
    private readonly communitiesService: CommunitiesService,
  ) {}

  // GET /api/communities
  // Optional search: GET /api/communities?search=technology
  @Get()
  findAll(@Query('search') search?: string): Community[] {
    return this.communitiesService.findAll(search);
  }

  // GET /api/communities/:id
  @Get(':id')
  findOne(@Param('id') id: string): Community {
    return this.communitiesService.findOne(id);
  }

  // POST /api/communities
  @Post()
  create(
    @Body()
    data: {
      name: string;
      description: string;
      type: string;
    },
  ): Community {
    return this.communitiesService.create(data);
  }
}

