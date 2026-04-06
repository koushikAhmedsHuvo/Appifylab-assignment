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
exports.PostService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const post_repository_1 = require("./post.repository");
let PostService = class PostService {
    postRepository;
    constructor(postRepository) {
        this.postRepository = postRepository;
    }
    async createPost(authorId, payload) {
        const normalizedContent = payload.content?.trim() ?? '';
        return this.postRepository.create({
            authorId,
            content: normalizedContent,
            imageUrl: payload.imageUrl,
            visibility: payload.visibility ?? client_1.Visibility.PUBLIC,
        });
    }
    async getPostById(id) {
        const post = await this.postRepository.findById(id);
        if (!post || post.visibility === client_1.Visibility.PRIVATE) {
            throw new common_1.NotFoundException('Post not found');
        }
        return post;
    }
    async getPublicFeed(authorId, limit = 20, cursor) {
        const safeLimit = Math.min(Math.max(limit, 1), 50);
        return this.postRepository.findPublicFeed(authorId, safeLimit, cursor);
    }
};
exports.PostService = PostService;
exports.PostService = PostService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [post_repository_1.PostRepository])
], PostService);
//# sourceMappingURL=post.service.js.map