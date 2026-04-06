import { Injectable } from '@nestjs/common';

@Injectable()
export class TokenBlocklistService {
  private readonly blockedTokens = new Map<string, number>();

  block(token: string, expiresAtMs: number): void {
    this.blockedTokens.set(token, expiresAtMs);
    this.cleanupExpiredEntries();
  }

  isBlocked(token: string): boolean {
    const expiresAtMs = this.blockedTokens.get(token);
    if (!expiresAtMs) {
      return false;
    }

    if (Date.now() >= expiresAtMs) {
      this.blockedTokens.delete(token);
      return false;
    }

    return true;
  }

  private cleanupExpiredEntries(): void {
    const now = Date.now();
    for (const [token, expiresAtMs] of this.blockedTokens.entries()) {
      if (expiresAtMs <= now) {
        this.blockedTokens.delete(token);
      }
    }
  }
}
