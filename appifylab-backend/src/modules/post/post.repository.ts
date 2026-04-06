import { Injectable } from '@nestjs/common';
import { Prisma, Visibility } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';

const publicPostSelect = {
  id: true,
  content: true,
  imageUrl: true,
  visibility: true,
  authorId: true,
  author: {
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
    },
  },
  createdAt: true,
  reactionCount: true,
  commentCount: true,
  shareCount: true,
} satisfies Prisma.PostSelect;

export type PublicPostRecord = Prisma.PostGetPayload<{
  select: typeof publicPostSelect;
}>;
export type PublicPostFeedRecord = PublicPostRecord;
export interface FeedPageResult {
  items: PublicPostFeedRecord[];
  nextCursor: string | null;
}

@Injectable()
export class PostRepository {
  constructor(private readonly prismaService: PrismaService) {}

  async create(params: {
    authorId: string;
    content: string;
    imageUrl?: string;
    visibility: Visibility;
  }): Promise<PublicPostFeedRecord> {
    return this.prismaService.post.create({
      data: {
        authorId: params.authorId,
        content: params.content,
        imageUrl: params.imageUrl,
        visibility: params.visibility,
      },
      select: publicPostSelect,
    });
  }

  async findById(id: string): Promise<PublicPostFeedRecord | null> {
    return this.prismaService.post.findUnique({
      where: { id },
      select: publicPostSelect,
    });
  }

  async findPublicFeed(
    authorId: string,
    limit: number,
    cursor?: string,
  ): Promise<FeedPageResult> {
    const posts = await this.prismaService.post.findMany({
      where: {
        OR: [
          {
            visibility: Visibility.PUBLIC,
          },
          {
            visibility: Visibility.PRIVATE,
            authorId,
          },
        ],
      },
      orderBy: {
        createdAt: 'desc',
      },
      ...(cursor
        ? {
            cursor: { id: cursor },
            skip: 1,
          }
        : {}),
      take: limit + 1,
      select: publicPostSelect,
    });

    const hasNextPage = posts.length > limit;
    const items = hasNextPage ? posts.slice(0, limit) : posts;

    return {
      items,
      nextCursor: hasNextPage ? (items[items.length - 1]?.id ?? null) : null,
    };
  }

  async incrementCommentCount(postId: string): Promise<void> {
    await this.prismaService.post.update({
      where: { id: postId },
      data: {
        commentCount: {
          increment: 1,
        },
      },
      select: { id: true },
    });
  }

  async incrementReactionCount(postId: string): Promise<void> {
    await this.prismaService.post.update({
      where: { id: postId },
      data: {
        reactionCount: {
          increment: 1,
        },
      },
      select: { id: true },
    });
  }

  async decrementReactionCount(postId: string): Promise<void> {
    await this.prismaService.post.updateMany({
      where: {
        id: postId,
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
}
