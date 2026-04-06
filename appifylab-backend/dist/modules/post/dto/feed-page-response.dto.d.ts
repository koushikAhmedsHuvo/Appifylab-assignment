import { PostResponseDto } from './post-response.dto';
export declare class FeedPageResponseDto {
    items: PostResponseDto[];
    nextCursor: string | null;
}
