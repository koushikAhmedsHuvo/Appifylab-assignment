import { LikeTargetType, ReactionType } from '@prisma/client';
import { JwtAuthenticatedUser } from '../auth/strategies/jwt.strategy';
import { LikeService, ReactionCountRecord, TargetReactorRecord, ToggleLikeResult, UserReactionRecord } from './like.service';
declare class ToggleLikeDto {
    targetId: string;
    targetType: LikeTargetType;
    reactionType: ReactionType;
}
declare class GetMyReactionsQueryDto {
    targetType: LikeTargetType;
    targetIds?: string;
}
declare class GetTargetReactorsQueryDto {
    targetType: LikeTargetType;
    targetId: string;
}
export declare class LikeController {
    private readonly likeService;
    constructor(likeService: LikeService);
    getMyReactions(request: {
        user: JwtAuthenticatedUser;
    }, query: GetMyReactionsQueryDto): Promise<UserReactionRecord[]>;
    getReactionCounts(query: GetMyReactionsQueryDto): Promise<ReactionCountRecord[]>;
    getTargetReactors(request: {
        user: JwtAuthenticatedUser;
    }, query: GetTargetReactorsQueryDto): Promise<TargetReactorRecord[]>;
    toggleLike(request: {
        user: JwtAuthenticatedUser;
    }, body: ToggleLikeDto): Promise<ToggleLikeResult>;
}
export {};
