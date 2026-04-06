import { Visibility } from '@prisma/client';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEnum,
  IsOptional,
  IsString,
  IsUrl,
  IsUUID,
  MaxLength,
} from 'class-validator';

export class CreatePostDto {
  @ApiPropertyOptional({ example: 'Building my first scalable NestJS app.' })
  @IsOptional()
  @IsString()
  @MaxLength(5000)
  content?: string;

  @ApiPropertyOptional({ example: 'https://cdn.example.com/posts/post-1.jpg' })
  @IsOptional()
  @IsString()
  @IsUrl()
  @MaxLength(2000)
  imageUrl?: string;

  @ApiPropertyOptional({ enum: Visibility, default: Visibility.PUBLIC })
  @IsOptional()
  @IsEnum(Visibility)
  visibility?: Visibility;

  @ApiPropertyOptional({
    example: '4fd30fd4-2e96-4620-a438-bffc5f4f11da',
    description: 'Ready media id obtained from direct upload session',
  })
  @IsOptional()
  @IsUUID()
  mediaId?: string;
}
