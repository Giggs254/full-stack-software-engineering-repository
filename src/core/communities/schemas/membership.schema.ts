
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type MembershipDocument = HydratedDocument<Membership>;

export enum MembershipRole {
  ADMIN = 'admin',
  MEMBER = 'member',
}

@Schema({ timestamps: true })
export class Membership {
  @Prop({
    type: Types.ObjectId,
    ref: 'User',
    required: true,
  })
  userId: Types.ObjectId;

  @Prop({
    type: Types.ObjectId,
    ref: 'Community',
    required: true,
  })
  communityId: Types.ObjectId;

  @Prop({
    type: String,
    enum: MembershipRole,
    default: MembershipRole.MEMBER,
    required: true,
  })
  role: MembershipRole;
}

export const MembershipSchema =
  SchemaFactory.createForClass(Membership);

// Prevent the same user from joining the same community twice.
MembershipSchema.index(
  { userId: 1, communityId: 1 },
  { unique: true },
);
