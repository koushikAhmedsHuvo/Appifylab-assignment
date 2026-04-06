"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LikeController = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
const like_service_1 = require("./like.service");
class ToggleLikeDto {
    targetId;
    targetType;
    reactionType;
}
__decorate([
    (0, swagger_1.ApiProperty)({ example: '6f5db970-f8f8-472b-97a6-16af2cff4812' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], ToggleLikeDto.prototype, "targetId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ enum: client_1.LikeTargetType, example: client_1.LikeTargetType.POST }),
    (0, class_validator_1.IsEnum)(client_1.LikeTargetType),
    __metadata("design:type", String)
], ToggleLikeDto.prototype, "targetType", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ enum: client_1.ReactionType, example: client_1.ReactionType.LOVE }),
    (0, class_validator_1.IsEnum)(client_1.ReactionType),
    __metadata("design:type", String)
], ToggleLikeDto.prototype, "reactionType", void 0);
class ToggleLikeResponseDto {
    reacted;
    reactionType;
}
__decorate([
    (0, swagger_1.ApiProperty)({
        example: true,
        description: 'Whether target is reacted after this request',
    }),
    __metadata("design:type", Boolean)
], ToggleLikeResponseDto.prototype, "reacted", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        enum: client_1.ReactionType,
        nullable: true,
        example: client_1.ReactionType.LOVE,
    }),
    __metadata("design:type", Object)
], ToggleLikeResponseDto.prototype, "reactionType", void 0);
class GetMyReactionsQueryDto {
    targetType;
    targetIds;
}
__decorate([
    (0, swagger_1.ApiProperty)({ enum: client_1.LikeTargetType, example: client_1.LikeTargetType.POST }),
    (0, class_validator_1.IsEnum)(client_1.LikeTargetType),
    __metadata("design:type", String)
], GetMyReactionsQueryDto.prototype, "targetType", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        required: false,
        type: String,
        description: 'Comma-separated list of target ids',
        example: '6f5db970-f8f8-472b-97a6-16af2cff4812,d65a8222-2c9f-4ef6-abf8-8f2e6d86967d',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], GetMyReactionsQueryDto.prototype, "targetIds", void 0);
class UserReactionRecordDto {
    targetId;
    reactionType;
}
__decorate([
    (0, swagger_1.ApiProperty)({ example: '6f5db970-f8f8-472b-97a6-16af2cff4812' }),
    __metadata("design:type", String)
], UserReactionRecordDto.prototype, "targetId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ enum: client_1.ReactionType, example: client_1.ReactionType.LOVE }),
    __metadata("design:type", String)
], UserReactionRecordDto.prototype, "reactionType", void 0);
class ReactionCountRecordDto {
    targetId;
    reactionType;
    count;
}
__decorate([
    (0, swagger_1.ApiProperty)({ example: '6f5db970-f8f8-472b-97a6-16af2cff4812' }),
    __metadata("design:type", String)
], ReactionCountRecordDto.prototype, "targetId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ enum: client_1.ReactionType, example: client_1.ReactionType.LOVE }),
    __metadata("design:type", String)
], ReactionCountRecordDto.prototype, "reactionType", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 198 }),
    __metadata("design:type", Number)
], ReactionCountRecordDto.prototype, "count", void 0);
class GetTargetReactorsQueryDto {
    targetType;
    targetId;
}
__decorate([
    (0, swagger_1.ApiProperty)({ enum: client_1.LikeTargetType, example: client_1.LikeTargetType.POST }),
    (0, class_validator_1.IsEnum)(client_1.LikeTargetType),
    __metadata("design:type", String)
], GetTargetReactorsQueryDto.prototype, "targetType", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '6f5db970-f8f8-472b-97a6-16af2cff4812' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], GetTargetReactorsQueryDto.prototype, "targetId", void 0);
class TargetReactorRecordDto {
    userId;
    firstName;
    lastName;
    reactionType;
    createdAt;
}
__decorate([
    (0, swagger_1.ApiProperty)({ example: '69ef205f-b123-4d90-b19d-fdaaf9df9b56' }),
    __metadata("design:type", String)
], TargetReactorRecordDto.prototype, "userId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'Alex' }),
    __metadata("design:type", String)
], TargetReactorRecordDto.prototype, "firstName", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'Morgan' }),
    __metadata("design:type", String)
], TargetReactorRecordDto.prototype, "lastName", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ enum: client_1.ReactionType, example: client_1.ReactionType.LOVE }),
    __metadata("design:type", String)
], TargetReactorRecordDto.prototype, "reactionType", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '2026-04-06T08:10:40.533Z' }),
    __metadata("design:type", Date)
], TargetReactorRecordDto.prototype, "createdAt", void 0);
let LikeController = class LikeController {
    likeService;
    constructor(likeService) {
        this.likeService = likeService;
    }
    getMyReactions(request, query) {
        const parsedTargetIds = query.targetIds
            ? query.targetIds
                .split(',')
                .map((targetId) => targetId.trim())
                .filter((targetId) => targetId.length > 0)
            : undefined;
        if (!parsedTargetIds || parsedTargetIds.length === 0) {
            return this.likeService.getUserReactionsByTargets({
                userId: request.user.id,
                targetType: query.targetType,
            });
        }
        return this.likeService.getUserReactionsByTargets({
            userId: request.user.id,
            targetType: query.targetType,
            targetIds: parsedTargetIds,
        });
    }
    getReactionCounts(query) {
        const parsedTargetIds = query.targetIds
            ? query.targetIds
                .split(',')
                .map((targetId) => targetId.trim())
                .filter((targetId) => targetId.length > 0)
            : undefined;
        if (!parsedTargetIds || parsedTargetIds.length === 0) {
            return this.likeService.getReactionCountsByTargets({
                targetType: query.targetType,
            });
        }
        return this.likeService.getReactionCountsByTargets({
            targetType: query.targetType,
            targetIds: parsedTargetIds,
        });
    }
    getTargetReactors(request, query) {
        return this.likeService.getTargetReactors({
            requesterUserId: request.user.id,
            targetType: query.targetType,
            targetId: query.targetId,
        });
    }
    toggleLike(request, body) {
        return this.likeService.toggleLike({
            userId: request.user.id,
            targetId: body.targetId,
            targetType: body.targetType,
            reactionType: body.reactionType,
        });
    }
};
exports.LikeController = LikeController;
__decorate([
    (0, common_1.Get)('my-reactions'),
    (0, swagger_1.ApiOperation)({
        summary: 'Get current user reactions by target type and optional target ids',
    }),
    (0, swagger_1.ApiOkResponse)({ type: UserReactionRecordDto, isArray: true }),
    (0, swagger_1.ApiUnauthorizedResponse)({ description: 'Unauthorized' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, GetMyReactionsQueryDto]),
    __metadata("design:returntype", Promise)
], LikeController.prototype, "getMyReactions", null);
__decorate([
    (0, common_1.Get)('counts'),
    (0, swagger_1.ApiOperation)({
        summary: 'Get reaction counts by target type and optional target ids',
    }),
    (0, swagger_1.ApiOkResponse)({ type: ReactionCountRecordDto, isArray: true }),
    (0, swagger_1.ApiUnauthorizedResponse)({ description: 'Unauthorized' }),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [GetMyReactionsQueryDto]),
    __metadata("design:returntype", Promise)
], LikeController.prototype, "getReactionCounts", null);
__decorate([
    (0, common_1.Get)('users'),
    (0, swagger_1.ApiOperation)({
        summary: 'Get users who reacted to a post or comment',
    }),
    (0, swagger_1.ApiOkResponse)({ type: TargetReactorRecordDto, isArray: true }),
    (0, swagger_1.ApiUnauthorizedResponse)({ description: 'Unauthorized' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, GetTargetReactorsQueryDto]),
    __metadata("design:returntype", Promise)
], LikeController.prototype, "getTargetReactors", null);
__decorate([
    (0, common_1.Post)('toggle'),
    (0, swagger_1.ApiOperation)({ summary: 'Toggle or switch reaction for a post or comment' }),
    (0, swagger_1.ApiOkResponse)({ type: ToggleLikeResponseDto }),
    (0, swagger_1.ApiBadRequestResponse)({ description: 'Validation failed' }),
    (0, swagger_1.ApiUnauthorizedResponse)({ description: 'Unauthorized' }),
    (0, swagger_1.ApiNotFoundResponse)({ description: 'Target post or comment not found' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, ToggleLikeDto]),
    __metadata("design:returntype", Promise)
], LikeController.prototype, "toggleLike", null);
exports.LikeController = LikeController = __decorate([
    (0, swagger_1.ApiTags)('Likes'),
    (0, swagger_1.ApiBearerAuth)('access-token'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Controller)('likes'),
    __metadata("design:paramtypes", [like_service_1.LikeService])
], LikeController);
//# sourceMappingURL=like.controller.js.map