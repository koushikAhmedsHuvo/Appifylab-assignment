import { PrismaService } from '../../prisma/prisma.service';
export interface PublicUser {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    createdAt: Date;
}
export declare class UserService {
    private readonly prismaService;
    constructor(prismaService: PrismaService);
    getCurrentUserProfile(userId: string): Promise<PublicUser>;
    getUserById(userId: string): Promise<PublicUser>;
    private findPublicUserById;
}
