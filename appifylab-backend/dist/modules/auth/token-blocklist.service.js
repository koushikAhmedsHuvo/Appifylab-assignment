"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TokenBlocklistService = void 0;
const common_1 = require("@nestjs/common");
let TokenBlocklistService = class TokenBlocklistService {
    blockedTokens = new Map();
    block(token, expiresAtMs) {
        this.blockedTokens.set(token, expiresAtMs);
        this.cleanupExpiredEntries();
    }
    isBlocked(token) {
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
    cleanupExpiredEntries() {
        const now = Date.now();
        for (const [token, expiresAtMs] of this.blockedTokens.entries()) {
            if (expiresAtMs <= now) {
                this.blockedTokens.delete(token);
            }
        }
    }
};
exports.TokenBlocklistService = TokenBlocklistService;
exports.TokenBlocklistService = TokenBlocklistService = __decorate([
    (0, common_1.Injectable)()
], TokenBlocklistService);
//# sourceMappingURL=token-blocklist.service.js.map