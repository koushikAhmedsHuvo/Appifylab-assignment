import { JwtAuthenticatedUser } from '../auth/strategies/jwt.strategy';
import { PublicUser, UserService } from './user.service';
export declare class UserController {
    private readonly userService;
    constructor(userService: UserService);
    getMe(request: {
        user: JwtAuthenticatedUser;
    }): Promise<PublicUser>;
    getById(id: string): Promise<PublicUser>;
}
