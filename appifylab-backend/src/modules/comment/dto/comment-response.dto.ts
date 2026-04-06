import { ApiProperty } from '@nestjs/swagger';

export class CommentAuthorDto {
  @ApiProperty({ example: '3f0f2e75-2d8f-4af9-8c2e-6a4d2d6e8d1e' })
  id: string;

  @ApiProperty({ example: 'Shuvo' })
  firstName: string;

  @ApiProperty({ example: 'Roy' })
  lastName: string;

  @ApiProperty({ example: 'shuvo@example.com' })
  email: string;

  @ApiProperty({ example: '2026-04-01T10:30:00.000Z' })
  createdAt: Date;
}

export class CommentResponseDto {
  @ApiProperty({ example: 'd65a8222-2c9f-4ef6-abf8-8f2e6d86967d' })
  id: string;

  @ApiProperty({ example: 'Great post, thanks for sharing!' })
  content: string;

  @ApiProperty({ example: '6f5db970-f8f8-472b-97a6-16af2cff4812' })
  postId: string;

  @ApiProperty({ example: '3f0f2e75-2d8f-4af9-8c2e-6a4d2d6e8d1e' })
  authorId: string;

  @ApiProperty({ example: null, nullable: true })
  parentId: string | null;

  @ApiProperty({ example: '2026-04-01T10:30:00.000Z' })
  createdAt: Date;

  @ApiProperty({ type: () => CommentAuthorDto })
  author: CommentAuthorDto;

  @ApiProperty({ type: () => [CommentResponseDto] })
  replies: CommentResponseDto[];
}
