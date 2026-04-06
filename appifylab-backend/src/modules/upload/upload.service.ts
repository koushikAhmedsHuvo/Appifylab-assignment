import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'crypto';
import { MediaStatus } from '@prisma/client';
import { v2 as cloudinary } from 'cloudinary';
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

@Injectable()
export class UploadService {
  constructor(
    private readonly configService: ConfigService,
    private readonly prismaService: PrismaService,
  ) {}

  async uploadImage(file: {
    buffer: Buffer;
    mimetype: string;
    originalname: string;
  }): Promise<string> {
    const config = this.getCloudinaryConfig();
    this.configureCloudinary(config.cloudName, config.apiKey, config.apiSecret);

    return new Promise((resolve, reject) => {
      const uploader = cloudinary.uploader.upload_stream(
        {
          folder:
            this.readConfig(
              'CLOUDINARY_UPLOAD_FOLDER',
              'cloudinaryUploadFolder',
              'CLOUDINARY_FOLDER',
            ) ?? 'applifylab/posts',
          resource_type: 'image',
          public_id: this.buildPublicId(file.originalname),
        },
        (error, result) => {
          if (error || !result) {
            reject(error ?? new Error('Cloudinary upload failed'));
            return;
          }

          resolve(result.secure_url);
        },
      );

      uploader.end(file.buffer);
    });
  }

  async createImageUploadSession(
    input: CreateMediaUploadSessionInput,
  ): Promise<CreateMediaUploadSessionResult> {
    const config = this.getCloudinaryConfig();

    const baseFolder =
      this.readConfig(
        'CLOUDINARY_UPLOAD_FOLDER',
        'cloudinaryUploadFolder',
        'CLOUDINARY_FOLDER',
      ) ?? 'applifylab/posts';
    const normalizedPurpose = this.normalizePurpose(input.purpose);
    const folder = `${baseFolder}/${normalizedPurpose}`;
    const publicId = `${input.ownerId}-${Date.now()}-${randomUUID().slice(0, 8)}`;
    const timestamp = Math.floor(Date.now() / 1000);

    const signature = cloudinary.utils.api_sign_request(
      {
        folder,
        public_id: publicId,
        timestamp,
      },
      config.apiSecret,
    );

    const mediaId = randomUUID();

    await this.prismaService.media.create({
      data: {
        id: mediaId,
        ownerId: input.ownerId,
        publicId: `${folder}/${publicId}`,
        purpose: normalizedPurpose,
        status: MediaStatus.PENDING,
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

  async finalizeImageUpload(
    ownerId: string,
    mediaId: string,
  ): Promise<FinalizeMediaUploadResult> {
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
      throw new NotFoundException('Media session not found');
    }

    if (media.status === MediaStatus.READY) {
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
        throw new BadRequestException(
          'Media is marked ready but URL is missing',
        );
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
      const resource = await cloudinary.api.resource(media.publicId, {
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
          status: MediaStatus.READY,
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
        throw new BadRequestException(
          'Uploaded media URL is not available yet',
        );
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
    } catch {
      await this.prismaService.media.update({
        where: { id: media.id },
        data: { status: MediaStatus.FAILED },
      });

      throw new BadRequestException(
        'Image upload is not complete or media asset is unavailable',
      );
    }
  }

  async resolveReadyMediaUrl(
    ownerId: string,
    mediaId: string,
  ): Promise<string> {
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
      throw new NotFoundException('Media not found');
    }

    if (media.status !== MediaStatus.READY || !media.secureUrl) {
      throw new BadRequestException('Media is not ready to be used');
    }

    return media.secureUrl;
  }

  private buildPublicId(originalName: string): string {
    const baseName = originalName
      .replace(/\.[^.]+$/, '')
      .replace(/[^a-zA-Z0-9_-]/g, '-');
    return `${Date.now()}-${baseName || 'image'}`;
  }

  private normalizePurpose(purpose?: string): string {
    if (!purpose) {
      return 'post';
    }

    const normalized = purpose.trim().toLowerCase();
    if (normalized === 'post' || normalized === 'comment') {
      return normalized;
    }

    return 'post';
  }

  private readConfig(...keys: string[]): string | undefined {
    for (const key of keys) {
      const value = this.configService.get<string>(key)?.trim();
      if (value) {
        return value;
      }
    }

    return undefined;
  }

  private configureCloudinary(
    cloudName: string,
    apiKey: string,
    apiSecret: string,
  ): void {
    cloudinary.config({
      cloud_name: cloudName,
      api_key: apiKey,
      api_secret: apiSecret,
    });
  }

  private getCloudinaryConfig(): {
    cloudName: string;
    apiKey: string;
    apiSecret: string;
  } {
    const cloudName = this.readConfig(
      'CLOUDINARY_CLOUD_NAME',
      'cloudinaryCloudName',
    );
    const apiKey = this.readConfig('CLOUDINARY_API_KEY', 'cloudinaryApiKey');
    const apiSecret = this.readConfig(
      'CLOUDINARY_API_SECRET',
      'cloudinaryApiSecret',
    );

    const missingKeys: string[] = [];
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
      throw new InternalServerErrorException(
        `Cloudinary configuration is missing on server: ${missingKeys.join(', ')}`,
      );
    }

    return {
      cloudName: cloudName as string,
      apiKey: apiKey as string,
      apiSecret: apiSecret as string,
    };
  }
}
