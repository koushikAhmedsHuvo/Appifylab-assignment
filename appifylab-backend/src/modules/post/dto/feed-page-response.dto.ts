import { ApiProperty } from '@nestjs/swagger';
import { PostResponseDto } from './post-response.dto';

export class FeedPageResponseDto {
  @ApiProperty({ type: PostResponseDto, isArray: true })
  items!: PostResponseDto[];

  @ApiProperty({
    nullable: true,
    example: '6f5db970-f8f8-472b-97a6-16af2cff4812',
  })
  nextCursor!: string | null;
}
