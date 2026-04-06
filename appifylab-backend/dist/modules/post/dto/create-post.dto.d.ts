import { Visibility } from '@prisma/client';
export declare class CreatePostDto {
    content?: string;
    imageUrl?: string;
    visibility?: Visibility;
    mediaId?: string;
}
