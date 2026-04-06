import {
  BadRequestException,
  Body,
  Controller,
  Post,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiProperty,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { IsOptional, IsString, IsUUID, MaxLength } from 'class-validator';
import { FileInterceptor } from '@nestjs/platform-express';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { JwtAuthenticatedUser } from '../auth/strategies/jwt.strategy';
import { UploadService } from './upload.service';

const ALLOWED_IMAGE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]);

class CreateUploadSessionDto {
  @ApiProperty({
    required: false,
    example: 'post',
    description: 'Media purpose, e.g. post or comment',
  })
  @IsOptional()
  @IsString()
  @MaxLength(30)
  purpose?: string;
}

class FinalizeUploadDto {
  @ApiProperty({ example: '4fd30fd4-2e96-4620-a438-bffc5f4f11da' })
  @IsUUID()
  mediaId!: string;
}

@ApiTags('Uploads')
@Controller('uploads')
export class UploadController {
  constructor(private readonly uploadService: UploadService) {}

  @Post('image/session')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('access-token')
  @ApiOperation({
    summary:
      'Create signed upload session for direct client-to-cloud image upload',
  })
  @ApiOkResponse({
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
  })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  createImageUploadSession(
    @Req() request: { user: JwtAuthenticatedUser },
    @Body() body: CreateUploadSessionDto,
  ) {
    return this.uploadService.createImageUploadSession({
      ownerId: request.user.id,
      purpose: body.purpose,
    });
  }

  @Post('image/finalize')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('access-token')
  @ApiOperation({
    summary: 'Finalize uploaded image metadata after direct upload completes',
  })
  @ApiOkResponse({
    schema: {
      example: {
        id: '4fd30fd4-2e96-4620-a438-bffc5f4f11da',
        secureUrl:
          'https://res.cloudinary.com/demo/image/upload/v1712500000/applifylab/posts/post/user-1.jpg',
        format: 'jpg',
        bytes: 245123,
        width: 1080,
        height: 1080,
        status: 'READY',
      },
    },
  })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  finalizeImageUpload(
    @Req() request: { user: JwtAuthenticatedUser },
    @Body() body: FinalizeUploadDto,
  ) {
    return this.uploadService.finalizeImageUpload(
      request.user.id,
      body.mediaId,
    );
  }

  @Post('image')
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(
    FileInterceptor('file', {
      limits: {
        fileSize: 5 * 1024 * 1024,
      },
    }),
  )
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Upload an image file and return a Cloudinary URL' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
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
  })
  @ApiCreatedResponse({
    schema: {
      example: {
        url: 'https://res.cloudinary.com/demo/image/upload/v1234567890/applifylab/posts/1712052430000-image.jpg',
      },
    },
  })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  async uploadImage(
    @UploadedFile()
    file?: {
      buffer: Buffer;
      mimetype: string;
      originalname: string;
    },
  ): Promise<{ url: string }> {
    if (!file) {
      throw new BadRequestException('File is required');
    }

    if (!ALLOWED_IMAGE_MIME_TYPES.has(file.mimetype)) {
      throw new BadRequestException('Only image files are allowed');
    }

    const url = await this.uploadService.uploadImage(file);
    return { url };
  }
}
