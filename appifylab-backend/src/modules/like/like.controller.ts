import {
  Body,
  Controller,
  Get,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { LikeTargetType, ReactionType } from '@prisma/client';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiProperty,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import {
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { JwtAuthenticatedUser } from '../auth/strategies/jwt.strategy';
import {
  LikeService,
  ReactionCountRecord,
  TargetReactorRecord,
  ToggleLikeResult,
  UserReactionRecord,
} from './like.service';

class ToggleLikeDto {
  @ApiProperty({ example: '6f5db970-f8f8-472b-97a6-16af2cff4812' })
  @IsString()
  @IsNotEmpty()
  @IsUUID()
  targetId!: string;

  @ApiProperty({ enum: LikeTargetType, example: LikeTargetType.POST })
  @IsEnum(LikeTargetType)
  targetType!: LikeTargetType;

  @ApiProperty({ enum: ReactionType, example: ReactionType.LOVE })
  @IsEnum(ReactionType)
  reactionType!: ReactionType;
}

class ToggleLikeResponseDto implements ToggleLikeResult {
  @ApiProperty({
    example: true,
    description: 'Whether target is reacted after this request',
  })
  reacted!: boolean;

  @ApiProperty({
    enum: ReactionType,
    nullable: true,
    example: ReactionType.LOVE,
  })
  reactionType!: ReactionType | null;
}

class GetMyReactionsQueryDto {
  @ApiProperty({ enum: LikeTargetType, example: LikeTargetType.POST })
  @IsEnum(LikeTargetType)
  targetType!: LikeTargetType;

  @ApiProperty({
    required: false,
    type: String,
    description: 'Comma-separated list of target ids',
    example:
      '6f5db970-f8f8-472b-97a6-16af2cff4812,d65a8222-2c9f-4ef6-abf8-8f2e6d86967d',
  })
  @IsOptional()
  @IsString()
  targetIds?: string;
}

class UserReactionRecordDto implements UserReactionRecord {
  @ApiProperty({ example: '6f5db970-f8f8-472b-97a6-16af2cff4812' })
  targetId!: string;

  @ApiProperty({ enum: ReactionType, example: ReactionType.LOVE })
  reactionType!: ReactionType;
}

class ReactionCountRecordDto implements ReactionCountRecord {
  @ApiProperty({ example: '6f5db970-f8f8-472b-97a6-16af2cff4812' })
  targetId!: string;

  @ApiProperty({ enum: ReactionType, example: ReactionType.LOVE })
  reactionType!: ReactionType;

  @ApiProperty({ example: 198 })
  count!: number;
}

class GetTargetReactorsQueryDto {
  @ApiProperty({ enum: LikeTargetType, example: LikeTargetType.POST })
  @IsEnum(LikeTargetType)
  targetType!: LikeTargetType;

  @ApiProperty({ example: '6f5db970-f8f8-472b-97a6-16af2cff4812' })
  @IsString()
  @IsNotEmpty()
  @IsUUID()
  targetId!: string;
}

class TargetReactorRecordDto implements TargetReactorRecord {
  @ApiProperty({ example: '69ef205f-b123-4d90-b19d-fdaaf9df9b56' })
  userId!: string;

  @ApiProperty({ example: 'Alex' })
  firstName!: string;

  @ApiProperty({ example: 'Morgan' })
  lastName!: string;

  @ApiProperty({ enum: ReactionType, example: ReactionType.LOVE })
  reactionType!: ReactionType;

  @ApiProperty({ example: '2026-04-06T08:10:40.533Z' })
  createdAt!: Date;
}

@ApiTags('Likes')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard)
@Controller('likes')
export class LikeController {
  constructor(private readonly likeService: LikeService) {}

  @Get('my-reactions')
  @ApiOperation({
    summary:
      'Get current user reactions by target type and optional target ids',
  })
  @ApiOkResponse({ type: UserReactionRecordDto, isArray: true })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  getMyReactions(
    @Req() request: { user: JwtAuthenticatedUser },
    @Query() query: GetMyReactionsQueryDto,
  ): Promise<UserReactionRecord[]> {
    const parsedTargetIds = query.targetIds
      ? query.targetIds
          .split(',')
          .map((targetId) => targetId.trim())
          .filter((targetId) => targetId.length > 0)
      : undefined;

    if (!parsedTargetIds || parsedTargetIds.length === 0) {
      return this.likeService.getUserReactionsByTargets({
        userId: request.user.id,
        targetType: query.targetType,
      });
    }

    return this.likeService.getUserReactionsByTargets({
      userId: request.user.id,
      targetType: query.targetType,
      targetIds: parsedTargetIds,
    });
  }

  @Get('counts')
  @ApiOperation({
    summary: 'Get reaction counts by target type and optional target ids',
  })
  @ApiOkResponse({ type: ReactionCountRecordDto, isArray: true })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  getReactionCounts(
    @Query() query: GetMyReactionsQueryDto,
  ): Promise<ReactionCountRecord[]> {
    const parsedTargetIds = query.targetIds
      ? query.targetIds
          .split(',')
          .map((targetId) => targetId.trim())
          .filter((targetId) => targetId.length > 0)
      : undefined;

    if (!parsedTargetIds || parsedTargetIds.length === 0) {
      return this.likeService.getReactionCountsByTargets({
        targetType: query.targetType,
      });
    }

    return this.likeService.getReactionCountsByTargets({
      targetType: query.targetType,
      targetIds: parsedTargetIds,
    });
  }

  @Get('users')
  @ApiOperation({
    summary: 'Get users who reacted to a post or comment',
  })
  @ApiOkResponse({ type: TargetReactorRecordDto, isArray: true })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  getTargetReactors(
    @Req() request: { user: JwtAuthenticatedUser },
    @Query() query: GetTargetReactorsQueryDto,
  ): Promise<TargetReactorRecord[]> {
    return this.likeService.getTargetReactors({
      requesterUserId: request.user.id,
      targetType: query.targetType,
      targetId: query.targetId,
    });
  }

  @Post('toggle')
  @ApiOperation({ summary: 'Toggle or switch reaction for a post or comment' })
  @ApiOkResponse({ type: ToggleLikeResponseDto })
  @ApiBadRequestResponse({ description: 'Validation failed' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiNotFoundResponse({ description: 'Target post or comment not found' })
  toggleLike(
    @Req() request: { user: JwtAuthenticatedUser },
    @Body() body: ToggleLikeDto,
  ): Promise<ToggleLikeResult> {
    return this.likeService.toggleLike({
      userId: request.user.id,
      targetId: body.targetId,
      targetType: body.targetType,
      reactionType: body.reactionType,
    });
  }
}
