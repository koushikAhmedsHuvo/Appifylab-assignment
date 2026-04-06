import { Visibility } from '@prisma/client';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

class PostAuthorDto {
  @ApiProperty({ example: '3f0f2e75-2d8f-4af9-8c2e-6a4d2d6e8d1e' })
  id: string;

  @ApiProperty({ example: 'Shuvo' })
  firstName: string;

  @ApiProperty({ example: 'Roy' })
  lastName: string;

  @ApiProperty({ example: 'shuvo@example.com' })
  email: string;
}

export class PostResponseDto {
  @ApiProperty({ example: '6f5db970-f8f8-472b-97a6-16af2cff4812' })
  id: string;

  @ApiProperty({ example: 'Building my first scalable NestJS app.' })
  content: string;

  @ApiPropertyOptional({ example: 'https://cdn.example.com/posts/post-1.jpg' })
  imageUrl: string | null;

  @ApiProperty({ enum: Visibility, example: Visibility.PUBLIC })
  visibility: Visibility;

  @ApiProperty({ example: '3f0f2e75-2d8f-4af9-8c2e-6a4d2d6e8d1e' })
  authorId: string;

  @ApiProperty({ type: PostAuthorDto })
  author: PostAuthorDto;

  @ApiProperty({ example: '2026-04-01T10:30:00.000Z' })
  createdAt: Date;

  @ApiPropertyOptional({ example: 12 })
  reactionCount?: number;

  @ApiPropertyOptional({ example: 4 })
  commentCount?: number;

  @ApiPropertyOptional({ example: 2 })
  shareCount?: number;
}
