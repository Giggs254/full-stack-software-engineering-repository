
import { IsMongoId } from 'class-validator';

export class CreateMembershipDto {
  @IsMongoId()
  userId: string;
}
