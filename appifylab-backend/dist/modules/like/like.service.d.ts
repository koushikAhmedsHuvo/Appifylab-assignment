import { LikeTargetType, ReactionType } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
export interface ToggleLikeInput {
    userId: string;
    targetId: string;
    targetType: LikeTargetType;
    reactionType: ReactionType;
}
export interface ToggleLikeResult {
    reacted: boolean;
    reactionType: ReactionType | null;
}
export interface UserReactionRecord {
    targetId: string;
    reactionType: ReactionType;
}
export interface ReactionCountRecord {
    targetId: string;
    reactionType: ReactionType;
    count: number;
}
export interface TargetReactorRecord {
    userId: string;
    firstName: string;
    lastName: string;
    reactionType: ReactionType;
    createdAt: Date;
}
export declare class LikeService {
    private readonly prismaService;
    constructor(prismaService: PrismaService);
    getUserReactionsByTargets(params: {
        userId: string;
        targetType: LikeTargetType;
        targetIds?: string[];
    }): Promise<UserReactionRecord[]>;
    getReactionCountsByTargets(params: {
        targetType: LikeTargetType;
        targetIds?: string[];
    }): Promise<ReactionCountRecord[]>;
    getTargetReactors(params: {
        requesterUserId: string;
        targetType: LikeTargetType;
        targetId: string;
    }): Promise<TargetReactorRecord[]>;
    toggleLike(input: ToggleLikeInput): Promise<ToggleLikeResult>;
    private assertTargetExists;
    private assertTargetReadable;
    private isUniqueConstraintError;
}
