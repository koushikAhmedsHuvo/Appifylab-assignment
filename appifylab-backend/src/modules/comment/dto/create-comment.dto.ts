import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString, IsUUID, MaxLength } from 'class-validator';

export class CreateCommentDto {
  @ApiProperty({ example: 'Great post, thanks for sharing!' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(2000)
  content: string;

  @ApiProperty({ example: '6f5db970-f8f8-472b-97a6-16af2cff4812' })
  @IsUUID()
  postId: string;

  @ApiPropertyOptional({ example: 'd65a8222-2c9f-4ef6-abf8-8f2e6d86967d' })
  @IsOptional()
  @IsUUID()
  parentId?: string;
}
