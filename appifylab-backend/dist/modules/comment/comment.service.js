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
exports.CommentService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
const commentWithAuthorSelect = {
    id: true,
    content: true,
    postId: true,
    authorId: true,
    parentId: true,
    createdAt: true,
    author: {
        select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            createdAt: true,
        },
    },
};
let CommentService = class CommentService {
    prismaService;
    constructor(prismaService) {
        this.prismaService = prismaService;
    }
    async createComment(authorId, payload) {
        const postExists = await this.prismaService.post.findUnique({
            where: { id: payload.postId },
            select: { id: true },
        });
        if (!postExists) {
            throw new common_1.NotFoundException('Post not found');
        }
        if (payload.parentId) {
            const parentComment = await this.prismaService.comment.findUnique({
                where: { id: payload.parentId },
                select: { id: true, postId: true },
            });
            if (!parentComment) {
                throw new common_1.NotFoundException('Parent comment not found');
            }
            if (parentComment.postId !== payload.postId) {
                throw new common_1.BadRequestException('Parent comment must belong to the same post');
            }
        }
        const created = await this.prismaService.$transaction(async (transaction) => {
            const comment = await transaction.comment.create({
                data: {
                    content: payload.content,
                    postId: payload.postId,
                    authorId,
                    parentId: payload.parentId ?? null,
                },
                select: commentWithAuthorSelect,
            });
            await transaction.post.update({
                where: {
                    id: payload.postId,
                },
                data: {
                    commentCount: {
                        increment: 1,
                    },
                },
                select: {
                    id: true,
                },
            });
            return comment;
        });
        return {
            ...created,
            replies: [],
        };
    }
    async getCommentsByPost(postId) {
        const postExists = await this.prismaService.post.findUnique({
            where: { id: postId },
            select: { id: true },
        });
        if (!postExists) {
            throw new common_1.NotFoundException('Post not found');
        }
        const comments = await this.prismaService.comment.findMany({
            where: { postId },
            orderBy: [{ createdAt: 'asc' }],
            select: commentWithAuthorSelect,
        });
        return this.buildCommentTree(comments);
    }
    buildCommentTree(comments) {
        const nodesById = new Map();
        const roots = [];
        for (const comment of comments) {
            nodesById.set(comment.id, {
                ...comment,
                replies: [],
            });
        }
        for (const node of nodesById.values()) {
            if (!node.parentId) {
                roots.push(node);
                continue;
            }
            const parent = nodesById.get(node.parentId);
            if (!parent) {
                roots.push(node);
                continue;
            }
            parent.replies.push(node);
        }
        return roots;
    }
};
exports.CommentService = CommentService;
exports.CommentService = CommentService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], CommentService);
//# sourceMappingURL=comment.service.js.map