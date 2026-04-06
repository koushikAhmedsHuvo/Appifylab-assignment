export declare class CommentAuthorDto {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    createdAt: Date;
}
export declare class CommentResponseDto {
    id: string;
    content: string;
    postId: string;
    authorId: string;
    parentId: string | null;
    createdAt: Date;
    author: CommentAuthorDto;
    replies: CommentResponseDto[];
}
