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
exports.UploadController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
const platform_express_1 = require("@nestjs/platform-express");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
const upload_service_1 = require("./upload.service");
const ALLOWED_IMAGE_MIME_TYPES = new Set([
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/gif',
]);
class CreateUploadSessionDto {
    purpose;
}
__decorate([
    (0, swagger_1.ApiProperty)({
        required: false,
        example: 'post',
        description: 'Media purpose, e.g. post or comment',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(30),
    __metadata("design:type", String)
], CreateUploadSessionDto.prototype, "purpose", void 0);
class FinalizeUploadDto {
    mediaId;
}
__decorate([
    (0, swagger_1.ApiProperty)({ example: '4fd30fd4-2e96-4620-a438-bffc5f4f11da' }),
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], FinalizeUploadDto.prototype, "mediaId", void 0);
let UploadController = class UploadController {
    uploadService;
    constructor(uploadService) {
        this.uploadService = uploadService;
    }
    createImageUploadSession(request, body) {
        return this.uploadService.createImageUploadSession({
            ownerId: request.user.id,
            purpose: body.purpose,
        });
    }
    finalizeImageUpload(request, body) {
        return this.uploadService.finalizeImageUpload(request.user.id, body.mediaId);
    }
    async uploadImage(file) {
        if (!file) {
            throw new common_1.BadRequestException('File is required');
        }
        if (!ALLOWED_IMAGE_MIME_TYPES.has(file.mimetype)) {
            throw new common_1.BadRequestException('Only image files are allowed');
        }
        const url = await this.uploadService.uploadImage(file);
        return { url };
    }
};
exports.UploadController = UploadController;
__decorate([
    (0, common_1.Post)('image/session'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)('access-token'),
    (0, swagger_1.ApiOperation)({
        summary: 'Create signed upload session for direct client-to-cloud image upload',
    }),
    (0, swagger_1.ApiOkResponse)({
        schema: {
            example: {
                mediaId: '4fd30fd4-2e96-4620-a438-bffc5f4f11da',
                uploadUrl: 'https://api.cloudinary.com/v1_1/demo/image/upload',
                cloudName: 'demo',
                apiKey: '1234567890',
                timestamp: 1712500000,
                signature: 'abcdef123456',
                folder: 'applifylab/posts/post',
                publicId: 'userid-1712500000-ff12aa34',
            },
        },
    }),
    (0, swagger_1.ApiUnauthorizedResponse)({ description: 'Unauthorized' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, CreateUploadSessionDto]),
    __metadata("design:returntype", void 0)
], UploadController.prototype, "createImageUploadSession", null);
__decorate([
    (0, common_1.Post)('image/finalize'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)('access-token'),
    (0, swagger_1.ApiOperation)({
        summary: 'Finalize uploaded image metadata after direct upload completes',
    }),
    (0, swagger_1.ApiOkResponse)({
        schema: {
            example: {
                id: '4fd30fd4-2e96-4620-a438-bffc5f4f11da',
                secureUrl: 'https://res.cloudinary.com/demo/image/upload/v1712500000/applifylab/posts/post/user-1.jpg',
                format: 'jpg',
                bytes: 245123,
                width: 1080,
                height: 1080,
                status: 'READY',
            },
        },
    }),
    (0, swagger_1.ApiUnauthorizedResponse)({ description: 'Unauthorized' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, FinalizeUploadDto]),
    __metadata("design:returntype", void 0)
], UploadController.prototype, "finalizeImageUpload", null);
__decorate([
    (0, common_1.Post)('image'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('file', {
        limits: {
            fileSize: 5 * 1024 * 1024,
        },
    })),
    (0, swagger_1.ApiBearerAuth)('access-token'),
    (0, swagger_1.ApiOperation)({ summary: 'Upload an image file and return a Cloudinary URL' }),
    (0, swagger_1.ApiConsumes)('multipart/form-data'),
    (0, swagger_1.ApiBody)({
        schema: {
            type: 'object',
            properties: {
                file: {
                    type: 'string',
                    format: 'binary',
                },
            },
            required: ['file'],
        },
    }),
    (0, swagger_1.ApiCreatedResponse)({
        schema: {
            example: {
                url: 'https://res.cloudinary.com/demo/image/upload/v1234567890/applifylab/posts/1712052430000-image.jpg',
            },
        },
    }),
    (0, swagger_1.ApiUnauthorizedResponse)({ description: 'Unauthorized' }),
    __param(0, (0, common_1.UploadedFile)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], UploadController.prototype, "uploadImage", null);
exports.UploadController = UploadController = __decorate([
    (0, swagger_1.ApiTags)('Uploads'),
    (0, common_1.Controller)('uploads'),
    __metadata("design:paramtypes", [upload_service_1.UploadService])
], UploadController);
//# sourceMappingURL=upload.controller.js.map