
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';

import { Community, CommunityDocument } from './schemas/community.schema';
import {
  Membership,
  MembershipDocument,
  MembershipRole,
} from './schemas/membership.schema';

import { CreateCommunityDto } from './dto/create-community.dto';
import { CreateMembershipDto } from './dto/create-membership.dto';
import { UsersService } from '../users/users.service';

@Injectable()
export class CommunitiesService {
  constructor(
    @InjectModel(Community.name)
    private readonly communityModel: Model<CommunityDocument>,

    @InjectModel(Membership.name)
    private readonly membershipModel: Model<MembershipDocument>,

    private readonly usersService: UsersService,
  ) {}

  async findAll(search?: string): Promise<CommunityDocument[]> {
    if (!search) {
      return this.communityModel.find().exec();
    }

    return this.communityModel
      .find({ $text: { $search: search } })
      .exec();
  }

  async findOne(id: string): Promise<CommunityDocument> {
    const community = await this.communityModel.findById(id).exec();

    if (!community) {
      throw new NotFoundException(`Community with ID ${id} not found`);
    }

    return community;
  }

  async create(data: CreateCommunityDto): Promise<CommunityDocument> {
    await this.usersService.findOne(data.userId);

    const slug = data.name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    const community = new this.communityModel({
      name: data.name,
      description: data.description,
      type: data.type,
      slug,
      createdBy: new Types.ObjectId(data.userId),
    });

    await community.save();

    await this.membershipModel.create({
      userId: new Types.ObjectId(data.userId),
      communityId: community._id,
      role: MembershipRole.ADMIN,
    });

    return community;
  }

  async addMember(
    communityId: string,
    data: CreateMembershipDto,
  ): Promise<MembershipDocument> {
    const community = await this.communityModel
      .findById(communityId)
      .exec();

    if (!community) {
      throw new NotFoundException(
        `Community with ID ${communityId} not found`,
      );
    }

    await this.usersService.findOne(data.userId);

    return this.membershipModel.create({
      userId: new Types.ObjectId(data.userId),
      communityId: community._id,
      role: MembershipRole.MEMBER,
    });
  }
}
