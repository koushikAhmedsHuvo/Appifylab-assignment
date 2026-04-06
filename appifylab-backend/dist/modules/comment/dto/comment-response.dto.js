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
exports.CommentResponseDto = exports.CommentAuthorDto = void 0;
const swagger_1 = require("@nestjs/swagger");
class CommentAuthorDto {
    id;
    firstName;
    lastName;
    email;
    createdAt;
}
exports.CommentAuthorDto = CommentAuthorDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: '3f0f2e75-2d8f-4af9-8c2e-6a4d2d6e8d1e' }),
    __metadata("design:type", String)
], CommentAuthorDto.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'Shuvo' }),
    __metadata("design:type", String)
], CommentAuthorDto.prototype, "firstName", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'Roy' }),
    __metadata("design:type", String)
], CommentAuthorDto.prototype, "lastName", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'shuvo@example.com' }),
    __metadata("design:type", String)
], CommentAuthorDto.prototype, "email", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '2026-04-01T10:30:00.000Z' }),
    __metadata("design:type", Date)
], CommentAuthorDto.prototype, "createdAt", void 0);
class CommentResponseDto {
    id;
    content;
    postId;
    authorId;
    parentId;
    createdAt;
    author;
    replies;
}
exports.CommentResponseDto = CommentResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'd65a8222-2c9f-4ef6-abf8-8f2e6d86967d' }),
    __metadata("design:type", String)
], CommentResponseDto.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'Great post, thanks for sharing!' }),
    __metadata("design:type", String)
], CommentResponseDto.prototype, "content", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '6f5db970-f8f8-472b-97a6-16af2cff4812' }),
    __metadata("design:type", String)
], CommentResponseDto.prototype, "postId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '3f0f2e75-2d8f-4af9-8c2e-6a4d2d6e8d1e' }),
    __metadata("design:type", String)
], CommentResponseDto.prototype, "authorId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: null, nullable: true }),
    __metadata("design:type", Object)
], CommentResponseDto.prototype, "parentId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '2026-04-01T10:30:00.000Z' }),
    __metadata("design:type", Date)
], CommentResponseDto.prototype, "createdAt", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: () => CommentAuthorDto }),
    __metadata("design:type", CommentAuthorDto)
], CommentResponseDto.prototype, "author", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: () => [CommentResponseDto] }),
    __metadata("design:type", Array)
], CommentResponseDto.prototype, "replies", void 0);
//# sourceMappingURL=comment-response.dto.js.map