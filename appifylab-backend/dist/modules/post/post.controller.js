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
exports.PostController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const platform_express_1 = require("@nestjs/platform-express");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
const upload_service_1 = require("../upload/upload.service");
const create_post_dto_1 = require("./dto/create-post.dto");
const feed_page_response_dto_1 = require("./dto/feed-page-response.dto");
const post_response_dto_1 = require("./dto/post-response.dto");
const post_service_1 = require("./post.service");
const ALLOWED_IMAGE_MIME_TYPES = new Set([
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/gif',
]);
let PostController = class PostController {
    postService;
    uploadService;
    constructor(postService, uploadService) {
        this.postService = postService;
        this.uploadService = uploadService;
    }
    getPublicFeed(request, limit, cursor) {
        const parsedLimit = limit ? Number.parseInt(limit, 10) : 20;
        return this.postService.getPublicFeed(request.user.id, Number.isNaN(parsedLimit) ? 20 : parsedLimit, cursor);
    }
    async createPost(request, createPostDto, imageFile) {
        const hasTextContent = typeof createPostDto.content === 'string' &&
            createPostDto.content.trim().length > 0;
        const hasMediaReference = typeof createPostDto.mediaId === 'string' &&
            createPostDto.mediaId.length > 0;
        if (!hasTextContent && !imageFile && !hasMediaReference) {
            throw new common_1.BadRequestException('Either text content or an image is required');
        }
        const uploadedImageUrl = imageFile
            ? await this.uploadService.uploadImage(imageFile)
            : undefined;
        const mediaImageUrl = hasMediaReference
            ? await this.uploadService.resolveReadyMediaUrl(request.user.id, createPostDto.mediaId)
            : undefined;
        return this.postService.createPost(request.user.id, {
            ...createPostDto,
            content: createPostDto.content?.trim(),
            imageUrl: uploadedImageUrl ?? mediaImageUrl ?? createPostDto.imageUrl,
        });
    }
    getPostById(id) {
        return this.postService.getPostById(id);
    }
};
exports.PostController = PostController;
__decorate([
    (0, common_1.Get)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)('access-token'),
    (0, swagger_1.ApiOperation)({ summary: 'Get feed posts (public + own private posts)' }),
    (0, swagger_1.ApiOkResponse)({ type: feed_page_response_dto_1.FeedPageResponseDto }),
    (0, swagger_1.ApiUnauthorizedResponse)({ description: 'Unauthorized' }),
    (0, swagger_1.ApiQuery)({ name: 'limit', required: false, example: 20 }),
    (0, swagger_1.ApiQuery)({ name: 'cursor', required: false, example: 'post-id-cursor' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)('limit')),
    __param(2, (0, common_1.Query)('cursor')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", Promise)
], PostController.prototype, "getPublicFeed", null);
__decorate([
    (0, common_1.Post)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('image', {
        limits: {
            fileSize: 5 * 1024 * 1024,
        },
        fileFilter: (_request, file, callback) => {
            if (ALLOWED_IMAGE_MIME_TYPES.has(file.mimetype)) {
                callback(null, true);
                return;
            }
            callback(new common_1.BadRequestException('Only image files are allowed'), false);
        },
    })),
    (0, swagger_1.ApiBearerAuth)('access-token'),
    (0, swagger_1.ApiOperation)({ summary: 'Create a post' }),
    (0, swagger_1.ApiConsumes)('multipart/form-data'),
    (0, swagger_1.ApiBody)({
        schema: {
            type: 'object',
            properties: {
                content: { type: 'string' },
                visibility: { type: 'string', enum: ['PUBLIC', 'PRIVATE'] },
                image: { type: 'string', format: 'binary' },
            },
        },
    }),
    (0, swagger_1.ApiCreatedResponse)({ type: post_response_dto_1.PostResponseDto }),
    (0, swagger_1.ApiUnauthorizedResponse)({ description: 'Unauthorized' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.UploadedFile)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, create_post_dto_1.CreatePostDto, Object]),
    __metadata("design:returntype", Promise)
], PostController.prototype, "createPost", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Get a single public post by id' }),
    (0, swagger_1.ApiOkResponse)({ type: post_response_dto_1.PostResponseDto }),
    (0, swagger_1.ApiNotFoundResponse)({ description: 'Post not found' }),
    __param(0, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], PostController.prototype, "getPostById", null);
exports.PostController = PostController = __decorate([
    (0, swagger_1.ApiTags)('Posts'),
    (0, common_1.Controller)('posts'),
    __metadata("design:paramtypes", [post_service_1.PostService,
        upload_service_1.UploadService])
], PostController);
//# sourceMappingURL=post.controller.js.map