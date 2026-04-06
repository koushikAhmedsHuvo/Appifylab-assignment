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
Object.defineProperty(exports, "__esModule", { value: true });
exports.FeedPageResponseDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const post_response_dto_1 = require("./post-response.dto");
class FeedPageResponseDto {
    items;
    nextCursor;
}
exports.FeedPageResponseDto = FeedPageResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({ type: post_response_dto_1.PostResponseDto, isArray: true }),
    __metadata("design:type", Array)
], FeedPageResponseDto.prototype, "items", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        nullable: true,
        example: '6f5db970-f8f8-472b-97a6-16af2cff4812',
    }),
    __metadata("design:type", Object)
], FeedPageResponseDto.prototype, "nextCursor", void 0);
//# sourceMappingURL=feed-page-response.dto.js.map