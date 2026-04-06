import { Injectable, NotFoundException } from '@nestjs/common';
import { Visibility } from '@prisma/client';
import { CreatePostDto } from './dto/create-post.dto';
import { FeedPageResponseDto } from './dto/feed-page-response.dto';
import { PostResponseDto } from './dto/post-response.dto';
import { PostRepository } from './post.repository';

@Injectable()
export class PostService {
  constructor(private readonly postRepository: PostRepository) {}

  async createPost(
    authorId: string,
    payload: CreatePostDto,
  ): Promise<PostResponseDto> {
    const normalizedContent = payload.content?.trim() ?? '';

    return this.postRepository.create({
      authorId,
      content: normalizedContent,
      imageUrl: payload.imageUrl,
      visibility: payload.visibility ?? Visibility.PUBLIC,
    });
  }

  async getPostById(id: string): Promise<PostResponseDto> {
    const post = await this.postRepository.findById(id);

    if (!post || post.visibility === Visibility.PRIVATE) {
      throw new NotFoundException('Post not found');
    }

    return post;
  }

  async getPublicFeed(
    authorId: string,
    limit = 20,
    cursor?: string,
  ): Promise<FeedPageResponseDto> {
    const safeLimit = Math.min(Math.max(limit, 1), 50);
    return this.postRepository.findPublicFeed(authorId, safeLimit, cursor);
  }
}
