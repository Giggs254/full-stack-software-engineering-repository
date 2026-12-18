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
import { UsersService } from '../users/users.service';
import { UpdateCommunityDto } from './dto/update-community.dto';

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

  async create(
    data: CreateCommunityDto,
    userId: string,
  ): Promise<CommunityDocument> {
    await this.usersService.findOne(userId);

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
      createdBy: new Types.ObjectId(userId),
    });

    await community.save();

    await this.membershipModel.create({
      userId: new Types.ObjectId(userId),
      communityId: community._id,
      role: MembershipRole.ADMIN,
    });

    return community;
  }

  async addMember(
    communityId: string,
    userId: string,
  ): Promise<MembershipDocument> {
    const community = await this.communityModel
      .findById(communityId)
      .exec();

    if (!community) {
      throw new NotFoundException(
        `Community with ID ${communityId} not found`,
      );
    }

    await this.usersService.findOne(userId);

    return this.membershipModel.create({
      userId: new Types.ObjectId(userId),
      communityId: community._id,
      role: MembershipRole.MEMBER,
    });
  }

    async update(
    id: string,
    data: UpdateCommunityDto,
  ): Promise<CommunityDocument> {
    const community = await this.communityModel.findById(id).exec();

    if (!community) {
      throw new NotFoundException(`Community with ID ${id} not found`);
    }

    if (data.name !== undefined) {
      community.name = data.name;

      community.slug = data.name
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
    }

    if (data.description !== undefined) {
      community.description = data.description;
    }

    if (data.type !== undefined) {
      community.type = data.type;
    }

    return community.save();
  }
}
