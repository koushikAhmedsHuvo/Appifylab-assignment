import { ConfigService } from '@nestjs/config';
import { Strategy } from 'passport-jwt';
import type { Request } from 'express';
import { PrismaService } from '../../../prisma/prisma.service';
import { TokenBlocklistService } from '../token-blocklist.service';
export interface JwtPayload {
    sub: string;
    email: string;
}
export interface JwtAuthenticatedUser {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    createdAt: Date;
}
declare const JwtStrategy_base: new (...args: [opt: import("passport-jwt").StrategyOptionsWithRequest] | [opt: import("passport-jwt").StrategyOptionsWithoutRequest]) => Strategy & {
    validate(...args: any[]): unknown;
};
export declare class JwtStrategy extends JwtStrategy_base {
    private readonly configService;
    private readonly prismaService;
    private readonly tokenBlocklistService;
    constructor(configService: ConfigService, prismaService: PrismaService, tokenBlocklistService: TokenBlocklistService);
    validate(request: Request, payload: JwtPayload): Promise<JwtAuthenticatedUser>;
}
export {};
