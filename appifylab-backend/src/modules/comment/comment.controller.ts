import { Body, Controller, Get, Param, ParseUUIDPipe, Post, Req, UseGuards } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { JwtAuthenticatedUser } from '../auth/strategies/jwt.strategy';
import { CommentService } from './comment.service';
import { CreateCommentDto } from './dto/create-comment.dto';
import { CommentResponseDto } from './dto/comment-response.dto';

@ApiTags('Comments')
@Controller('comments')
export class CommentController {
  constructor(private readonly commentService: CommentService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Create a comment or reply' })
  @ApiCreatedResponse({ type: CommentResponseDto })
  @ApiBadRequestResponse({ description: 'Validation failed or invalid parent post mapping' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiNotFoundResponse({ description: 'Post or parent comment not found' })
  createComment(
    @Req() request: { user: JwtAuthenticatedUser },
    @Body() body: CreateCommentDto,
  ): Promise<CommentResponseDto> {
    return this.commentService.createComment(request.user.id, body);
  }

  @Get(':postId')
  @ApiOperation({ summary: 'Get comments for a post with nested replies' })
  @ApiOkResponse({ type: CommentResponseDto, isArray: true })
  @ApiNotFoundResponse({ description: 'Post not found' })
  getCommentsByPost(@Param('postId', new ParseUUIDPipe()) postId: string): Promise<CommentResponseDto[]> {
    return this.commentService.getCommentsByPost(postId);
  }
}
