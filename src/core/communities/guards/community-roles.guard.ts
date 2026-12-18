import {
  BadRequestException,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Reflector } from '@nestjs/core';
import { Model, Types } from 'mongoose';

import {
  Membership,
  MembershipDocument,
} from '../schemas/membership.schema';

import { COMMUNITY_ROLES_KEY } from '../decorators/community-roles.decorator';

@Injectable()
export class CommunityRolesGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,

    @InjectModel(Membership.name)
    private readonly membershipModel: Model<MembershipDocument>,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(
      COMMUNITY_ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest();

    const user = request.user as { userId: string } | undefined;

    if (!user?.userId) {
      throw new UnauthorizedException('You must sign in');
    }

    const communityId = request.params.id;

    if (!communityId || !/^[a-f\d]{24}$/i.test(communityId)) {
      throw new BadRequestException('Invalid MongoDB ObjectId');
    }

    const membership = await this.membershipModel.findOne({
      userId: new Types.ObjectId(user.userId),
      communityId: new Types.ObjectId(communityId),
      role: { $in: requiredRoles },
    }).exec();

    if (!membership) {
      throw new ForbiddenException(
        'You do not have permission to perform this action',
      );
    }

    return true;
  }
}
