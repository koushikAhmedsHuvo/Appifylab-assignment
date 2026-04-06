import type { Response } from 'express';
import { AuthService } from './auth.service';
import { AuthResponseDto } from './dto/auth-response.dto';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
declare class LogoutResponseDto {
    message: string;
}
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
    private buildAuthCookieOptions;
    register(registerDto: RegisterDto, response: Response): Promise<AuthResponseDto>;
    login(loginDto: LoginDto, response: Response): Promise<AuthResponseDto>;
    logout(request: {
        headers: {
            authorization?: string;
        };
        cookies?: Record<string, string>;
    }, response: Response): Promise<LogoutResponseDto>;
}
export {};
