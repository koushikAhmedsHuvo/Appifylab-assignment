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
exports.UploadService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const crypto_1 = require("crypto");
const client_1 = require("@prisma/client");
const cloudinary_1 = require("cloudinary");
const prisma_service_1 = require("../../prisma/prisma.service");
let UploadService = class UploadService {
    configService;
    prismaService;
    constructor(configService, prismaService) {
        this.configService = configService;
        this.prismaService = prismaService;
    }
    async uploadImage(file) {
        const config = this.getCloudinaryConfig();
        this.configureCloudinary(config.cloudName, config.apiKey, config.apiSecret);
        return new Promise((resolve, reject) => {
            const uploader = cloudinary_1.v2.uploader.upload_stream({
                folder: this.readConfig('CLOUDINARY_UPLOAD_FOLDER', 'cloudinaryUploadFolder', 'CLOUDINARY_FOLDER') ?? 'applifylab/posts',
                resource_type: 'image',
                public_id: this.buildPublicId(file.originalname),
            }, (error, result) => {
                if (error || !result) {
                    reject(error ?? new Error('Cloudinary upload failed'));
                    return;
                }
                resolve(result.secure_url);
            });
            uploader.end(file.buffer);
        });
    }
    async createImageUploadSession(input) {
        const config = this.getCloudinaryConfig();
        const baseFolder = this.readConfig('CLOUDINARY_UPLOAD_FOLDER', 'cloudinaryUploadFolder', 'CLOUDINARY_FOLDER') ?? 'applifylab/posts';
        const normalizedPurpose = this.normalizePurpose(input.purpose);
        const folder = `${baseFolder}/${normalizedPurpose}`;
        const publicId = `${input.ownerId}-${Date.now()}-${(0, crypto_1.randomUUID)().slice(0, 8)}`;
        const timestamp = Math.floor(Date.now() / 1000);
        const signature = cloudinary_1.v2.utils.api_sign_request({
            folder,
            public_id: publicId,
            timestamp,
        }, config.apiSecret);
        const mediaId = (0, crypto_1.randomUUID)();
        await this.prismaService.media.create({
            data: {
                id: mediaId,
                ownerId: input.ownerId,
                publicId: `${folder}/${publicId}`,
                purpose: normalizedPurpose,
                status: client_1.MediaStatus.PENDING,
            },
        });
        return {
            mediaId,
            uploadUrl: `https://api.cloudinary.com/v1_1/${config.cloudName}/image/upload`,
            cloudName: config.cloudName,
            apiKey: config.apiKey,
            timestamp,
            signature,
            folder,
            publicId,
        };
    }
    async finalizeImageUpload(ownerId, mediaId) {
        const media = await this.prismaService.media.findFirst({
            where: {
                id: mediaId,
                ownerId,
            },
            select: {
                id: true,
                publicId: true,
                status: true,
            },
        });
        if (!media) {
            throw new common_1.NotFoundException('Media session not found');
        }
        if (media.status === client_1.MediaStatus.READY) {
            const readyMedia = await this.prismaService.media.findUnique({
                where: { id: media.id },
                select: {
                    id: true,
                    secureUrl: true,
                    format: true,
                    bytes: true,
                    width: true,
                    height: true,
                    status: true,
                },
            });
            if (!readyMedia?.secureUrl) {
                throw new common_1.BadRequestException('Media is marked ready but URL is missing');
            }
            return {
                id: readyMedia.id,
                secureUrl: readyMedia.secureUrl,
                format: readyMedia.format,
                bytes: readyMedia.bytes,
                width: readyMedia.width,
                height: readyMedia.height,
                status: readyMedia.status,
            };
        }
        const config = this.getCloudinaryConfig();
        this.configureCloudinary(config.cloudName, config.apiKey, config.apiSecret);
        try {
            const resource = await cloudinary_1.v2.api.resource(media.publicId, {
                resource_type: 'image',
            });
            const updated = await this.prismaService.media.update({
                where: { id: media.id },
                data: {
                    secureUrl: resource.secure_url,
                    format: resource.format ?? null,
                    bytes: resource.bytes ?? null,
                    width: resource.width ?? null,
                    height: resource.height ?? null,
                    status: client_1.MediaStatus.READY,
                },
                select: {
                    id: true,
                    secureUrl: true,
                    format: true,
                    bytes: true,
                    width: true,
                    height: true,
                    status: true,
                },
            });
            if (!updated.secureUrl) {
                throw new common_1.BadRequestException('Uploaded media URL is not available yet');
            }
            return {
                id: updated.id,
                secureUrl: updated.secureUrl,
                format: updated.format,
                bytes: updated.bytes,
                width: updated.width,
                height: updated.height,
                status: updated.status,
            };
        }
        catch {
            await this.prismaService.media.update({
                where: { id: media.id },
                data: { status: client_1.MediaStatus.FAILED },
            });
            throw new common_1.BadRequestException('Image upload is not complete or media asset is unavailable');
        }
    }
    async resolveReadyMediaUrl(ownerId, mediaId) {
        const media = await this.prismaService.media.findFirst({
            where: {
                id: mediaId,
                ownerId,
            },
            select: {
                secureUrl: true,
                status: true,
            },
        });
        if (!media) {
            throw new common_1.NotFoundException('Media not found');
        }
        if (media.status !== client_1.MediaStatus.READY || !media.secureUrl) {
            throw new common_1.BadRequestException('Media is not ready to be used');
        }
        return media.secureUrl;
    }
    buildPublicId(originalName) {
        const baseName = originalName
            .replace(/\.[^.]+$/, '')
            .replace(/[^a-zA-Z0-9_-]/g, '-');
        return `${Date.now()}-${baseName || 'image'}`;
    }
    normalizePurpose(purpose) {
        if (!purpose) {
            return 'post';
        }
        const normalized = purpose.trim().toLowerCase();
        if (normalized === 'post' || normalized === 'comment') {
            return normalized;
        }
        return 'post';
    }
    readConfig(...keys) {
        for (const key of keys) {
            const value = this.configService.get(key)?.trim();
            if (value) {
                return value;
            }
        }
        return undefined;
    }
    configureCloudinary(cloudName, apiKey, apiSecret) {
        cloudinary_1.v2.config({
            cloud_name: cloudName,
            api_key: apiKey,
            api_secret: apiSecret,
        });
    }
    getCloudinaryConfig() {
        const cloudName = this.readConfig('CLOUDINARY_CLOUD_NAME', 'cloudinaryCloudName');
        const apiKey = this.readConfig('CLOUDINARY_API_KEY', 'cloudinaryApiKey');
        const apiSecret = this.readConfig('CLOUDINARY_API_SECRET', 'cloudinaryApiSecret');
        const missingKeys = [];
        if (!cloudName) {
            missingKeys.push('CLOUDINARY_CLOUD_NAME');
        }
        if (!apiKey) {
            missingKeys.push('CLOUDINARY_API_KEY');
        }
        if (!apiSecret) {
            missingKeys.push('CLOUDINARY_API_SECRET');
        }
        if (missingKeys.length > 0) {
            throw new common_1.InternalServerErrorException(`Cloudinary configuration is missing on server: ${missingKeys.join(', ')}`);
        }
        return {
            cloudName: cloudName,
            apiKey: apiKey,
            apiSecret: apiSecret,
        };
    }
};
exports.UploadService = UploadService;
exports.UploadService = UploadService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService,
        prisma_service_1.PrismaService])
], UploadService);
//# sourceMappingURL=upload.service.js.map