export declare class AuthUserDto {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    createdAt: Date;
}
export declare class AuthResponseDto {
    accessToken: string;
    user: AuthUserDto;
}
