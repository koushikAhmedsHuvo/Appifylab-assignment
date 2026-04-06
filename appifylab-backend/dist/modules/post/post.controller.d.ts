import { JwtAuthenticatedUser } from '../auth/strategies/jwt.strategy';
import { UploadService } from '../upload/upload.service';
import { CreatePostDto } from './dto/create-post.dto';
import { FeedPageResponseDto } from './dto/feed-page-response.dto';
import { PostResponseDto } from './dto/post-response.dto';
import { PostService } from './post.service';
export declare class PostController {
    private readonly postService;
    private readonly uploadService;
    constructor(postService: PostService, uploadService: UploadService);
    getPublicFeed(request: {
        user: JwtAuthenticatedUser;
    }, limit?: string, cursor?: string): Promise<FeedPageResponseDto>;
    createPost(request: {
        user: JwtAuthenticatedUser;
    }, createPostDto: CreatePostDto, imageFile?: {
        buffer: Buffer;
        mimetype: string;
        originalname: string;
    }): Promise<PostResponseDto>;
    getPostById(id: string): Promise<PostResponseDto>;
}
