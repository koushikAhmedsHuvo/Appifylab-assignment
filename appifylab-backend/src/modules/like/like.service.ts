import { Injectable, NotFoundException } from '@nestjs/common';
import {
  LikeTargetType,
  Prisma,
  ReactionType,
  Visibility,
} from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';

export interface ToggleLikeInput {
  userId: string;
  targetId: string;
  targetType: LikeTargetType;
  reactionType: ReactionType;
}

export interface ToggleLikeResult {
  reacted: boolean;
  reactionType: ReactionType | null;
}

export interface UserReactionRecord {
  targetId: string;
  reactionType: ReactionType;
}

export interface ReactionCountRecord {
  targetId: string;
  reactionType: ReactionType;
  count: number;
}

export interface TargetReactorRecord {
  userId: string;
  firstName: string;
  lastName: string;
  reactionType: ReactionType;
  createdAt: Date;
}

@Injectable()
export class LikeService {
  constructor(private readonly prismaService: PrismaService) {}

  async getUserReactionsByTargets(params: {
    userId: string;
    targetType: LikeTargetType;
    targetIds?: string[];
  }): Promise<UserReactionRecord[]> {
    const normalizedTargetIds = params.targetIds?.filter(
      (targetId) => targetId.length > 0,
    );

    const reactions = await this.prismaService.like.findMany({
      where: {
        userId: params.userId,
        targetType: params.targetType,
        ...(normalizedTargetIds && normalizedTargetIds.length > 0
          ? { targetId: { in: normalizedTargetIds } }
          : {}),
      },
      select: {
        targetId: true,
        reactionType: true,
      },
    });

    return reactions;
  }

  async getReactionCountsByTargets(params: {
    targetType: LikeTargetType;
    targetIds?: string[];
  }): Promise<ReactionCountRecord[]> {
    const normalizedTargetIds = params.targetIds?.filter(
      (targetId) => targetId.length > 0,
    );

    const grouped = await this.prismaService.like.groupBy({
      by: ['targetId', 'reactionType'],
      where: {
        targetType: params.targetType,
        ...(normalizedTargetIds && normalizedTargetIds.length > 0
          ? { targetId: { in: normalizedTargetIds } }
          : {}),
      },
      _count: {
        _all: true,
      },
    });

    return grouped.map((item) => ({
      targetId: item.targetId,
      reactionType: item.reactionType,
      count: item._count._all,
    }));
  }

  async getTargetReactors(params: {
    requesterUserId: string;
    targetType: LikeTargetType;
    targetId: string;
  }): Promise<TargetReactorRecord[]> {
    await this.assertTargetReadable(
      params.requesterUserId,
      params.targetType,
      params.targetId,
    );

    const rows = await this.prismaService.like.findMany({
      where: {
        targetType: params.targetType,
        targetId: params.targetId,
      },
      orderBy: {
        createdAt: 'desc',
      },
      select: {
        reactionType: true,
        createdAt: true,
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    return rows.map((row) => ({
      userId: row.user.id,
      firstName: row.user.firstName,
      lastName: row.user.lastName,
      reactionType: row.reactionType,
      createdAt: row.createdAt,
    }));
  }

  async toggleLike(input: ToggleLikeInput): Promise<ToggleLikeResult> {
    await this.assertTargetExists(input.targetId, input.targetType);

    const existingReaction = await this.prismaService.like.findUnique({
      where: {
        userId_targetId_targetType: {
          userId: input.userId,
          targetId: input.targetId,
          targetType: input.targetType,
        },
      },
      select: {
        id: true,
        reactionType: true,
      },
    });

    if (existingReaction?.reactionType === input.reactionType) {
      await this.prismaService.$transaction(async (transaction) => {
        await transaction.like.delete({
          where: {
            userId_targetId_targetType: {
              userId: input.userId,
              targetId: input.targetId,
              targetType: input.targetType,
            },
          },
        });

        if (input.targetType === LikeTargetType.POST) {
          await transaction.post.updateMany({
            where: {
              id: input.targetId,
              reactionCount: {
                gt: 0,
              },
            },
            data: {
              reactionCount: {
                decrement: 1,
              },
            },
          });
        }
      });

      return { reacted: false, reactionType: null };
    }

    if (existingReaction) {
      await this.prismaService.like.update({
        where: {
          userId_targetId_targetType: {
            userId: input.userId,
            targetId: input.targetId,
            targetType: input.targetType,
          },
        },
        data: {
          reactionType: input.reactionType,
        },
      });

      return { reacted: true, reactionType: input.reactionType };
    }

    try {
      await this.prismaService.$transaction(async (transaction) => {
        await transaction.like.create({
          data: {
            userId: input.userId,
            targetId: input.targetId,
            targetType: input.targetType,
            reactionType: input.reactionType,
          },
        });

        if (input.targetType === LikeTargetType.POST) {
          await transaction.post.update({
            where: {
              id: input.targetId,
            },
            data: {
              reactionCount: {
                increment: 1,
              },
            },
            select: {
              id: true,
            },
          });
        }
      });

      return { reacted: true, reactionType: input.reactionType };
    } catch (error: unknown) {
      if (this.isUniqueConstraintError(error)) {
        await this.prismaService.like.update({
          where: {
            userId_targetId_targetType: {
              userId: input.userId,
              targetId: input.targetId,
              targetType: input.targetType,
            },
          },
          data: {
            reactionType: input.reactionType,
          },
        });

        return { reacted: true, reactionType: input.reactionType };
      }

      throw error;
    }
  }

  private async assertTargetExists(
    targetId: string,
    targetType: LikeTargetType,
  ): Promise<void> {
    if (targetType === LikeTargetType.POST) {
      const post = await this.prismaService.post.findUnique({
        where: { id: targetId },
        select: { id: true },
      });

      if (!post) {
        throw new NotFoundException('Post not found');
      }

      return;
    }

    const comment = await this.prismaService.comment.findUnique({
      where: { id: targetId },
      select: { id: true },
    });

    if (!comment) {
      throw new NotFoundException('Comment not found');
    }
  }

  private async assertTargetReadable(
    requesterUserId: string,
    targetType: LikeTargetType,
    targetId: string,
  ): Promise<void> {
    if (targetType === LikeTargetType.POST) {
      const post = await this.prismaService.post.findUnique({
        where: { id: targetId },
        select: {
          id: true,
          authorId: true,
          visibility: true,
        },
      });

      if (!post) {
        throw new NotFoundException('Post not found');
      }

      if (
        post.visibility === Visibility.PRIVATE &&
        post.authorId !== requesterUserId
      ) {
        throw new NotFoundException('Post not found');
      }

      return;
    }

    const comment = await this.prismaService.comment.findUnique({
      where: { id: targetId },
      select: {
        id: true,
        post: {
          select: {
            authorId: true,
            visibility: true,
          },
        },
      },
    });

    if (!comment) {
      throw new NotFoundException('Comment not found');
    }

    if (
      comment.post.visibility === Visibility.PRIVATE &&
      comment.post.authorId !== requesterUserId
    ) {
      throw new NotFoundException('Comment not found');
    }
  }

  private isUniqueConstraintError(error: unknown): boolean {
    return (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2002'
    );
  }
}
