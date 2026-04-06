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
exports.PostResponseDto = void 0;
const client_1 = require("@prisma/client");
const swagger_1 = require("@nestjs/swagger");
class PostAuthorDto {
    id;
    firstName;
    lastName;
    email;
}
__decorate([
    (0, swagger_1.ApiProperty)({ example: '3f0f2e75-2d8f-4af9-8c2e-6a4d2d6e8d1e' }),
    __metadata("design:type", String)
], PostAuthorDto.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'Shuvo' }),
    __metadata("design:type", String)
], PostAuthorDto.prototype, "firstName", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'Roy' }),
    __metadata("design:type", String)
], PostAuthorDto.prototype, "lastName", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'shuvo@example.com' }),
    __metadata("design:type", String)
], PostAuthorDto.prototype, "email", void 0);
class PostResponseDto {
    id;
    content;
    imageUrl;
    visibility;
    authorId;
    author;
    createdAt;
    reactionCount;
    commentCount;
    shareCount;
}
exports.PostResponseDto = PostResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: '6f5db970-f8f8-472b-97a6-16af2cff4812' }),
    __metadata("design:type", String)
], PostResponseDto.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'Building my first scalable NestJS app.' }),
    __metadata("design:type", String)
], PostResponseDto.prototype, "content", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 'https://cdn.example.com/posts/post-1.jpg' }),
    __metadata("design:type", Object)
], PostResponseDto.prototype, "imageUrl", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ enum: client_1.Visibility, example: client_1.Visibility.PUBLIC }),
    __metadata("design:type", String)
], PostResponseDto.prototype, "visibility", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '3f0f2e75-2d8f-4af9-8c2e-6a4d2d6e8d1e' }),
    __metadata("design:type", String)
], PostResponseDto.prototype, "authorId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: PostAuthorDto }),
    __metadata("design:type", PostAuthorDto)
], PostResponseDto.prototype, "author", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '2026-04-01T10:30:00.000Z' }),
    __metadata("design:type", Date)
], PostResponseDto.prototype, "createdAt", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 12 }),
    __metadata("design:type", Number)
], PostResponseDto.prototype, "reactionCount", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 4 }),
    __metadata("design:type", Number)
], PostResponseDto.prototype, "commentCount", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 2 }),
    __metadata("design:type", Number)
], PostResponseDto.prototype, "shareCount", void 0);
//# sourceMappingURL=post-response.dto.js.map