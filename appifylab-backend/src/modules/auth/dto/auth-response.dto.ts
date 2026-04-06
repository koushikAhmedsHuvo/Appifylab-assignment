import { ApiProperty } from '@nestjs/swagger';

export class AuthUserDto {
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

export class AuthResponseDto {
  @ApiProperty({ example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' })
  accessToken: string;

  @ApiProperty({ type: AuthUserDto })
  user: AuthUserDto;
}
