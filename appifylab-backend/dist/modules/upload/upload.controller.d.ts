import { JwtAuthenticatedUser } from '../auth/strategies/jwt.strategy';
import { UploadService } from './upload.service';
declare class CreateUploadSessionDto {
    purpose?: string;
}
declare class FinalizeUploadDto {
    mediaId: string;
}
export declare class UploadController {
    private readonly uploadService;
    constructor(uploadService: UploadService);
    createImageUploadSession(request: {
        user: JwtAuthenticatedUser;
    }, body: CreateUploadSessionDto): Promise<import("./upload.service").CreateMediaUploadSessionResult>;
    finalizeImageUpload(request: {
        user: JwtAuthenticatedUser;
    }, body: FinalizeUploadDto): Promise<import("./upload.service").FinalizeMediaUploadResult>;
    uploadImage(file?: {
        buffer: Buffer;
        mimetype: string;
        originalname: string;
    }): Promise<{
        url: string;
    }>;
}
export {};
