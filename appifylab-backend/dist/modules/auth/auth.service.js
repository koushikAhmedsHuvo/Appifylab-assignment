"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var AuthService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const bcrypt_1 = require("bcrypt");
const prisma_service_1 = require("../../prisma/prisma.service");
const token_blocklist_service_1 = require("./token-blocklist.service");
let AuthService = class AuthService {
    static { AuthService_1 = this; }
    prismaService;
    jwtService;
    tokenBlocklistService;
    static SALT_ROUNDS = 12;
    constructor(prismaService, jwtService, tokenBlocklistService) {
        this.prismaService = prismaService;
        this.jwtService = jwtService;
        this.tokenBlocklistService = tokenBlocklistService;
    }
    async register(registerDto) {
        const existingUser = await this.prismaService.user.findUnique({
            where: { email: registerDto.email },
            select: { id: true },
        });
        if (existingUser) {
            throw new common_1.ConflictException('Email is already registered');
        }
        const hashedPassword = await (0, bcrypt_1.hash)(registerDto.password, AuthService_1.SALT_ROUNDS);
        const user = await this.prismaService.user.create({
            data: {
                firstName: registerDto.firstName,
                lastName: registerDto.lastName,
                email: registerDto.email,
                password: hashedPassword,
            },
            select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
                createdAt: true,
            },
        });
        const accessToken = await this.generateAccessToken(user.id, user.email);
        return { accessToken, user };
    }
    async login(loginDto) {
        const user = await this.prismaService.user.findUnique({
            where: { email: loginDto.email },
            select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
                password: true,
                createdAt: true,
            },
        });
        if (!user) {
            throw new common_1.UnauthorizedException('Invalid email or password');
        }
        const isPasswordValid = await (0, bcrypt_1.compare)(loginDto.password, user.password);
        if (!isPasswordValid) {
            throw new common_1.UnauthorizedException('Invalid email or password');
        }
        const accessToken = await this.generateAccessToken(user.id, user.email);
        return {
            accessToken,
            user: {
                id: user.id,
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
                createdAt: user.createdAt,
            },
        };
    }
    async logout(rawToken) {
        if (rawToken) {
            const decoded = this.jwtService.decode(rawToken);
            if (decoded?.exp) {
                this.tokenBlocklistService.block(rawToken, decoded.exp * 1000);
            }
        }
        return { message: 'Logged out successfully' };
    }
    async generateAccessToken(userId, email) {
        return this.jwtService.signAsync({
            sub: userId,
            email,
        });
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = AuthService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        jwt_1.JwtService,
        token_blocklist_service_1.TokenBlocklistService])
], AuthService);
//# sourceMappingURL=auth.service.js.map