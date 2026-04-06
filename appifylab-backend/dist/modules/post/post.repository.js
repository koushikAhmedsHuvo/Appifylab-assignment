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
exports.PostRepository = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const prisma_service_1 = require("../../prisma/prisma.service");
const publicPostSelect = {
    id: true,
    content: true,
    imageUrl: true,
    visibility: true,
    authorId: true,
    author: {
        select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
        },
    },
    createdAt: true,
    reactionCount: true,
    commentCount: true,
    shareCount: true,
};
let PostRepository = class PostRepository {
    prismaService;
    constructor(prismaService) {
        this.prismaService = prismaService;
    }
    async create(params) {
        return this.prismaService.post.create({
            data: {
                authorId: params.authorId,
                content: params.content,
                imageUrl: params.imageUrl,
                visibility: params.visibility,
            },
            select: publicPostSelect,
        });
    }
    async findById(id) {
        return this.prismaService.post.findUnique({
            where: { id },
            select: publicPostSelect,
        });
    }
    async findPublicFeed(authorId, limit, cursor) {
        const posts = await this.prismaService.post.findMany({
            where: {
                OR: [
                    {
                        visibility: client_1.Visibility.PUBLIC,
                    },
                    {
                        visibility: client_1.Visibility.PRIVATE,
                        authorId,
                    },
                ],
            },
            orderBy: {
                createdAt: 'desc',
            },
            ...(cursor
                ? {
                    cursor: { id: cursor },
                    skip: 1,
                }
                : {}),
            take: limit + 1,
            select: publicPostSelect,
        });
        const hasNextPage = posts.length > limit;
        const items = hasNextPage ? posts.slice(0, limit) : posts;
        return {
            items,
            nextCursor: hasNextPage ? (items[items.length - 1]?.id ?? null) : null,
        };
    }
    async incrementCommentCount(postId) {
        await this.prismaService.post.update({
            where: { id: postId },
            data: {
                commentCount: {
                    increment: 1,
                },
            },
            select: { id: true },
        });
    }
    async incrementReactionCount(postId) {
        await this.prismaService.post.update({
            where: { id: postId },
            data: {
                reactionCount: {
                    increment: 1,
                },
            },
            select: { id: true },
        });
    }
    async decrementReactionCount(postId) {
        await this.prismaService.post.updateMany({
            where: {
                id: postId,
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
};
exports.PostRepository = PostRepository;
exports.PostRepository = PostRepository = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], PostRepository);
//# sourceMappingURL=post.repository.js.map