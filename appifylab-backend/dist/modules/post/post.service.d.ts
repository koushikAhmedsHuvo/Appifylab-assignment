import { CreatePostDto } from './dto/create-post.dto';
import { FeedPageResponseDto } from './dto/feed-page-response.dto';
import { PostResponseDto } from './dto/post-response.dto';
import { PostRepository } from './post.repository';
export declare class PostService {
    private readonly postRepository;
    constructor(postRepository: PostRepository);
    createPost(authorId: string, payload: CreatePostDto): Promise<PostResponseDto>;
    getPostById(id: string): Promise<PostResponseDto>;
    getPublicFeed(authorId: string, limit?: number, cursor?: string): Promise<FeedPageResponseDto>;
}
