import { Visibility } from '@prisma/client';
declare class PostAuthorDto {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
}
export declare class PostResponseDto {
    id: string;
    content: string;
    imageUrl: string | null;
    visibility: Visibility;
    authorId: string;
    author: PostAuthorDto;
    createdAt: Date;
    reactionCount?: number;
    commentCount?: number;
    shareCount?: number;
}
export {};
