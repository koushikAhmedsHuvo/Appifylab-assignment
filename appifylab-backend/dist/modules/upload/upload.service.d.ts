import { ConfigService } from '@nestjs/config';
import { MediaStatus } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
export interface CreateMediaUploadSessionInput {
    ownerId: string;
    purpose?: string;
}
export interface CreateMediaUploadSessionResult {
    mediaId: string;
    uploadUrl: string;
    cloudName: string;
    apiKey: string;
    timestamp: number;
    signature: string;
    folder: string;
    publicId: string;
}
export interface FinalizeMediaUploadResult {
    id: string;
    secureUrl: string;
    format: string | null;
    bytes: number | null;
    width: number | null;
    height: number | null;
    status: MediaStatus;
}
export declare class UploadService {
    private readonly configService;
    private readonly prismaService;
    constructor(configService: ConfigService, prismaService: PrismaService);
    uploadImage(file: {
        buffer: Buffer;
        mimetype: string;
        originalname: string;
    }): Promise<string>;
    createImageUploadSession(input: CreateMediaUploadSessionInput): Promise<CreateMediaUploadSessionResult>;
    finalizeImageUpload(ownerId: string, mediaId: string): Promise<FinalizeMediaUploadResult>;
    resolveReadyMediaUrl(ownerId: string, mediaId: string): Promise<string>;
    private buildPublicId;
    private normalizePurpose;
    private readConfig;
    private configureCloudinary;
    private getCloudinaryConfig;
}
