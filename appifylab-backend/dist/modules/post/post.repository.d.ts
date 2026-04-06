import { Prisma, Visibility } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
declare const publicPostSelect: {
    id: true;
    content: true;
    imageUrl: true;
    visibility: true;
    authorId: true;
    author: {
        select: {
            id: true;
            firstName: true;
            lastName: true;
            email: true;
        };
    };
    createdAt: true;
    reactionCount: true;
    commentCount: true;
    shareCount: true;
};
export type PublicPostRecord = Prisma.PostGetPayload<{
    select: typeof publicPostSelect;
}>;
export type PublicPostFeedRecord = PublicPostRecord;
export interface FeedPageResult {
    items: PublicPostFeedRecord[];
    nextCursor: string | null;
}
export declare class PostRepository {
    private readonly prismaService;
    constructor(prismaService: PrismaService);
    create(params: {
        authorId: string;
        content: string;
        imageUrl?: string;
        visibility: Visibility;
    }): Promise<PublicPostFeedRecord>;
    findById(id: string): Promise<PublicPostFeedRecord | null>;
    findPublicFeed(authorId: string, limit: number, cursor?: string): Promise<FeedPageResult>;
    incrementCommentCount(postId: string): Promise<void>;
    incrementReactionCount(postId: string): Promise<void>;
    decrementReactionCount(postId: string): Promise<void>;
}
export {};
