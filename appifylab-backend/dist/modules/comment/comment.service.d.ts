import { PrismaService } from '../../prisma/prisma.service';
import { CreateCommentDto } from './dto/create-comment.dto';
import { CommentResponseDto } from './dto/comment-response.dto';
export declare class CommentService {
    private readonly prismaService;
    constructor(prismaService: PrismaService);
    createComment(authorId: string, payload: CreateCommentDto): Promise<CommentResponseDto>;
    getCommentsByPost(postId: string): Promise<CommentResponseDto[]>;
    private buildCommentTree;
}
