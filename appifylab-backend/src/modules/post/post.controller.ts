import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiCreatedResponse,
  ApiConsumes,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiQuery,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { JwtAuthenticatedUser } from '../auth/strategies/jwt.strategy';
import { UploadService } from '../upload/upload.service';
import { CreatePostDto } from './dto/create-post.dto';
import { FeedPageResponseDto } from './dto/feed-page-response.dto';
import { PostResponseDto } from './dto/post-response.dto';
import { PostService } from './post.service';

const ALLOWED_IMAGE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]);

@ApiTags('Posts')
@Controller('posts')
export class PostController {
  constructor(
    private readonly postService: PostService,
    private readonly uploadService: UploadService,
  ) {}

  @Get()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Get feed posts (public + own private posts)' })
  @ApiOkResponse({ type: FeedPageResponseDto })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiQuery({ name: 'limit', required: false, example: 20 })
  @ApiQuery({ name: 'cursor', required: false, example: 'post-id-cursor' })
  getPublicFeed(
    @Req() request: { user: JwtAuthenticatedUser },
    @Query('limit') limit?: string,
    @Query('cursor') cursor?: string,
  ): Promise<FeedPageResponseDto> {
    const parsedLimit = limit ? Number.parseInt(limit, 10) : 20;
    return this.postService.getPublicFeed(
      request.user.id,
      Number.isNaN(parsedLimit) ? 20 : parsedLimit,
      cursor,
    );
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(
    FileInterceptor('image', {
      limits: {
        fileSize: 5 * 1024 * 1024,
      },
      fileFilter: (_request, file, callback) => {
        if (ALLOWED_IMAGE_MIME_TYPES.has(file.mimetype)) {
          callback(null, true);
          return;
        }

        callback(
          new BadRequestException('Only image files are allowed'),
          false,
        );
      },
    }),
  )
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Create a post' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        content: { type: 'string' },
        visibility: { type: 'string', enum: ['PUBLIC', 'PRIVATE'] },
        image: { type: 'string', format: 'binary' },
      },
    },
  })
  @ApiCreatedResponse({ type: PostResponseDto })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  async createPost(
    @Req() request: { user: JwtAuthenticatedUser },
    @Body() createPostDto: CreatePostDto,
    @UploadedFile()
    imageFile?: { buffer: Buffer; mimetype: string; originalname: string },
  ): Promise<PostResponseDto> {
    const hasTextContent =
      typeof createPostDto.content === 'string' &&
      createPostDto.content.trim().length > 0;
    const hasMediaReference =
      typeof createPostDto.mediaId === 'string' &&
      createPostDto.mediaId.length > 0;

    if (!hasTextContent && !imageFile && !hasMediaReference) {
      throw new BadRequestException(
        'Either text content or an image is required',
      );
    }

    const uploadedImageUrl = imageFile
      ? await this.uploadService.uploadImage(imageFile)
      : undefined;
    const mediaImageUrl = hasMediaReference
      ? await this.uploadService.resolveReadyMediaUrl(
          request.user.id,
          createPostDto.mediaId as string,
        )
      : undefined;

    return this.postService.createPost(request.user.id, {
      ...createPostDto,
      content: createPostDto.content?.trim(),
      imageUrl: uploadedImageUrl ?? mediaImageUrl ?? createPostDto.imageUrl,
    });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a single public post by id' })
  @ApiOkResponse({ type: PostResponseDto })
  @ApiNotFoundResponse({ description: 'Post not found' })
  getPostById(
    @Param('id', new ParseUUIDPipe()) id: string,
  ): Promise<PostResponseDto> {
    return this.postService.getPostById(id);
  }
}
