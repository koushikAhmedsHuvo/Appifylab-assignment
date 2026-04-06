import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../../prisma/prisma.service';
import { AuthResponseDto } from './dto/auth-response.dto';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { TokenBlocklistService } from './token-blocklist.service';
export declare class AuthService {
    private readonly prismaService;
    private readonly jwtService;
    private readonly tokenBlocklistService;
    private static readonly SALT_ROUNDS;
    constructor(prismaService: PrismaService, jwtService: JwtService, tokenBlocklistService: TokenBlocklistService);
    register(registerDto: RegisterDto): Promise<AuthResponseDto>;
    login(loginDto: LoginDto): Promise<AuthResponseDto>;
    logout(rawToken?: string): Promise<{
        message: string;
    }>;
    private generateAccessToken;
}
