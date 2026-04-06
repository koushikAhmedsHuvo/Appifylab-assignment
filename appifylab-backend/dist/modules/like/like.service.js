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
Object.defineProperty(exports, "__esModule", { value: true });
exports.LikeService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const prisma_service_1 = require("../../prisma/prisma.service");
let LikeService = class LikeService {
    prismaService;
    constructor(prismaService) {
        this.prismaService = prismaService;
    }
    async getUserReactionsByTargets(params) {
        const normalizedTargetIds = params.targetIds?.filter((targetId) => targetId.length > 0);
        const reactions = await this.prismaService.like.findMany({
            where: {
                userId: params.userId,
                targetType: params.targetType,
                ...(normalizedTargetIds && normalizedTargetIds.length > 0
                    ? { targetId: { in: normalizedTargetIds } }
                    : {}),
            },
            select: {
                targetId: true,
                reactionType: true,
            },
        });
        return reactions;
    }
    async getReactionCountsByTargets(params) {
        const normalizedTargetIds = params.targetIds?.filter((targetId) => targetId.length > 0);
        const grouped = await this.prismaService.like.groupBy({
            by: ['targetId', 'reactionType'],
            where: {
                targetType: params.targetType,
                ...(normalizedTargetIds && normalizedTargetIds.length > 0
                    ? { targetId: { in: normalizedTargetIds } }
                    : {}),
            },
            _count: {
                _all: true,
            },
        });
        return grouped.map((item) => ({
            targetId: item.targetId,
            reactionType: item.reactionType,
            count: item._count._all,
        }));
    }
    async getTargetReactors(params) {
        await this.assertTargetReadable(params.requesterUserId, params.targetType, params.targetId);
        const rows = await this.prismaService.like.findMany({
            where: {
                targetType: params.targetType,
                targetId: params.targetId,
            },
            orderBy: {
                createdAt: 'desc',
            },
            select: {
                reactionType: true,
                createdAt: true,
                user: {
                    select: {
                        id: true,
                        firstName: true,
                        lastName: true,
                    },
                },
            },
        });
        return rows.map((row) => ({
            userId: row.user.id,
            firstName: row.user.firstName,
            lastName: row.user.lastName,
            reactionType: row.reactionType,
            createdAt: row.createdAt,
        }));
    }
    async toggleLike(input) {
        await this.assertTargetExists(input.targetId, input.targetType);
        const existingReaction = await this.prismaService.like.findUnique({
            where: {
                userId_targetId_targetType: {
                    userId: input.userId,
                    targetId: input.targetId,
                    targetType: input.targetType,
                },
            },
            select: {
                id: true,
                reactionType: true,
            },
        });
        if (existingReaction?.reactionType === input.reactionType) {
            await this.prismaService.$transaction(async (transaction) => {
                await transaction.like.delete({
                    where: {
                        userId_targetId_targetType: {
                            userId: input.userId,
                            targetId: input.targetId,
                            targetType: input.targetType,
                        },
                    },
                });
                if (input.targetType === client_1.LikeTargetType.POST) {
                    await transaction.post.updateMany({
                        where: {
                            id: input.targetId,
                            reactionCount: {
                                gt: 0,
                            },
                        },
                        data: {
                            reactionCount: {
                                decrement: 1,
                            },
                        },
                    });
                }
            });
            return { reacted: false, reactionType: null };
        }
        if (existingReaction) {
            await this.prismaService.like.update({
                where: {
                    userId_targetId_targetType: {
                        userId: input.userId,
                        targetId: input.targetId,
                        targetType: input.targetType,
                    },
                },
                data: {
                    reactionType: input.reactionType,
                },
            });
            return { reacted: true, reactionType: input.reactionType };
        }
        try {
            await this.prismaService.$transaction(async (transaction) => {
                await transaction.like.create({
                    data: {
                        userId: input.userId,
                        targetId: input.targetId,
                        targetType: input.targetType,
                        reactionType: input.reactionType,
                    },
                });
                if (input.targetType === client_1.LikeTargetType.POST) {
                    await transaction.post.update({
                        where: {
                            id: input.targetId,
                        },
                        data: {
                            reactionCount: {
                                increment: 1,
                            },
                        },
                        select: {
                            id: true,
                        },
                    });
                }
            });
            return { reacted: true, reactionType: input.reactionType };
        }
        catch (error) {
            if (this.isUniqueConstraintError(error)) {
                await this.prismaService.like.update({
                    where: {
                        userId_targetId_targetType: {
                            userId: input.userId,
                            targetId: input.targetId,
                            targetType: input.targetType,
                        },
                    },
                    data: {
                        reactionType: input.reactionType,
                    },
                });
                return { reacted: true, reactionType: input.reactionType };
            }
            throw error;
        }
    }
    async assertTargetExists(targetId, targetType) {
        if (targetType === client_1.LikeTargetType.POST) {
            const post = await this.prismaService.post.findUnique({
                where: { id: targetId },
                select: { id: true },
            });
            if (!post) {
                throw new common_1.NotFoundException('Post not found');
            }
            return;
        }
        const comment = await this.prismaService.comment.findUnique({
            where: { id: targetId },
            select: { id: true },
        });
        if (!comment) {
            throw new common_1.NotFoundException('Comment not found');
        }
    }
    async assertTargetReadable(requesterUserId, targetType, targetId) {
        if (targetType === client_1.LikeTargetType.POST) {
            const post = await this.prismaService.post.findUnique({
                where: { id: targetId },
                select: {
                    id: true,
                    authorId: true,
                    visibility: true,
                },
            });
            if (!post) {
                throw new common_1.NotFoundException('Post not found');
            }
            if (post.visibility === client_1.Visibility.PRIVATE &&
                post.authorId !== requesterUserId) {
                throw new common_1.NotFoundException('Post not found');
            }
            return;
        }
        const comment = await this.prismaService.comment.findUnique({
            where: { id: targetId },
            select: {
                id: true,
                post: {
                    select: {
                        authorId: true,
                        visibility: true,
                    },
                },
            },
        });
        if (!comment) {
            throw new common_1.NotFoundException('Comment not found');
        }
        if (comment.post.visibility === client_1.Visibility.PRIVATE &&
            comment.post.authorId !== requesterUserId) {
            throw new common_1.NotFoundException('Comment not found');
        }
    }
    isUniqueConstraintError(error) {
        return (error instanceof client_1.Prisma.PrismaClientKnownRequestError &&
            error.code === 'P2002');
    }
};
exports.LikeService = LikeService;
exports.LikeService = LikeService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], LikeService);
//# sourceMappingURL=like.service.js.map