import { Controller, Get, Param, ParseUUIDPipe, Req, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
  ApiProperty,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { JwtAuthenticatedUser } from '../auth/strategies/jwt.strategy';
import { PublicUser, UserService } from './user.service';

class PublicUserResponseDto implements PublicUser {
  @ApiProperty({ example: '3f0f2e75-2d8f-4af9-8c2e-6a4d2d6e8d1e' })
  id: string;

  @ApiProperty({ example: 'Shuvo' })
  firstName: string;

  @ApiProperty({ example: 'Roy' })
  lastName: string;

  @ApiProperty({ example: 'shuvo@example.com' })
  email: string;

  @ApiProperty({ example: '2026-04-01T10:30:00.000Z' })
  createdAt: Date;
}

@ApiTags('Users')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard)
@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get('me')
  @ApiOperation({ summary: 'Get current authenticated user profile' })
  @ApiOkResponse({ type: PublicUserResponseDto })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiNotFoundResponse({ description: 'User not found' })
  getMe(@Req() request: { user: JwtAuthenticatedUser }): Promise<PublicUser> {
    return this.userService.getCurrentUserProfile(request.user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get user profile by id' })
  @ApiOkResponse({ type: PublicUserResponseDto })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiNotFoundResponse({ description: 'User not found' })
  getById(@Param('id', new ParseUUIDPipe()) id: string): Promise<PublicUser> {
    return this.userService.getUserById(id);
  }
}
