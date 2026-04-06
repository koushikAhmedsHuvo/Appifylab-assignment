import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateCommentDto } from './dto/create-comment.dto';
import { CommentResponseDto } from './dto/comment-response.dto';

const commentWithAuthorSelect = {
  id: true,
  content: true,
  postId: true,
  authorId: true,
  parentId: true,
  createdAt: true,
  author: {
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      createdAt: true,
    },
  },
} satisfies Prisma.CommentSelect;

type CommentWithAuthor = Prisma.CommentGetPayload<{
  select: typeof commentWithAuthorSelect;
}>;

type CommentTreeNode = CommentWithAuthor & { replies: CommentTreeNode[] };

@Injectable()
export class CommentService {
  constructor(private readonly prismaService: PrismaService) {}

  async createComment(
    authorId: string,
    payload: CreateCommentDto,
  ): Promise<CommentResponseDto> {
    const postExists = await this.prismaService.post.findUnique({
      where: { id: payload.postId },
      select: { id: true },
    });

    if (!postExists) {
      throw new NotFoundException('Post not found');
    }

    if (payload.parentId) {
      const parentComment = await this.prismaService.comment.findUnique({
        where: { id: payload.parentId },
        select: { id: true, postId: true },
      });

      if (!parentComment) {
        throw new NotFoundException('Parent comment not found');
      }

      if (parentComment.postId !== payload.postId) {
        throw new BadRequestException(
          'Parent comment must belong to the same post',
        );
      }
    }

    const created = await this.prismaService.$transaction(
      async (transaction) => {
        const comment = await transaction.comment.create({
          data: {
            content: payload.content,
            postId: payload.postId,
            authorId,
            parentId: payload.parentId ?? null,
          },
          select: commentWithAuthorSelect,
        });

        await transaction.post.update({
          where: {
            id: payload.postId,
          },
          data: {
            commentCount: {
              increment: 1,
            },
          },
          select: {
            id: true,
          },
        });

        return comment;
      },
    );

    return {
      ...created,
      replies: [],
    };
  }

  async getCommentsByPost(postId: string): Promise<CommentResponseDto[]> {
    const postExists = await this.prismaService.post.findUnique({
      where: { id: postId },
      select: { id: true },
    });

    if (!postExists) {
      throw new NotFoundException('Post not found');
    }

    const comments = await this.prismaService.comment.findMany({
      where: { postId },
      orderBy: [{ createdAt: 'asc' }],
      select: commentWithAuthorSelect,
    });

    return this.buildCommentTree(comments);
  }

  private buildCommentTree(
    comments: CommentWithAuthor[],
  ): CommentResponseDto[] {
    const nodesById = new Map<string, CommentTreeNode>();
    const roots: CommentTreeNode[] = [];

    for (const comment of comments) {
      nodesById.set(comment.id, {
        ...comment,
        replies: [],
      });
    }

    for (const node of nodesById.values()) {
      if (!node.parentId) {
        roots.push(node);
        continue;
      }

      const parent = nodesById.get(node.parentId);
      if (!parent) {
        roots.push(node);
        continue;
      }

      parent.replies.push(node);
    }

    return roots;
  }
}
