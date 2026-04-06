export declare class TokenBlocklistService {
    private readonly blockedTokens;
    block(token: string, expiresAtMs: number): void;
    isBlocked(token: string): boolean;
    private cleanupExpiredEntries;
}
