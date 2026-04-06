import { JwtAuthenticatedUser } from '../auth/strategies/jwt.strategy';
import { CommentService } from './comment.service';
import { CreateCommentDto } from './dto/create-comment.dto';
import { CommentResponseDto } from './dto/comment-response.dto';
export declare class CommentController {
    private readonly commentService;
    constructor(commentService: CommentService);
    createComment(request: {
        user: JwtAuthenticatedUser;
    }, body: CreateCommentDto): Promise<CommentResponseDto>;
    getCommentsByPost(postId: string): Promise<CommentResponseDto[]>;
}
