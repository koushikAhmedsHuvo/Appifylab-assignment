# AppifyLab Backend Brief Documentation

This document explains module-level features, implementation approach, and optimization/scalability decisions.
No source code is included.

## 1. Core Application Layer (AppModule + main bootstrap)

### What was implemented

- Central module wiring for Auth, User, Post, Like, Comment, Upload, Prisma.
- Global config loading and environment validation.
- Global request throttling.
- Security middleware and CORS.
- Global validation and global exception formatting.
- Swagger API documentation.

### Why this approach

- A single composition root keeps module dependencies explicit and maintainable.
- Validation at startup prevents runtime surprises from missing env vars.
- Global throttling helps protect the API from abuse and burst traffic.
- Standardized error response format simplifies frontend error handling.

### Optimization/scalability steps chosen

- Request body size is capped to limit memory pressure and payload abuse.
- Throttler guard is global so all endpoints receive baseline rate limiting.
- ValidationPipe with whitelist/forbidNonWhitelisted reduces malformed payload handling cost and security risk.
- Security middleware (helmet + cookie parser + strict CORS) reduces common web attack surface.

## 2. Authentication Module

### Key features

- Token-based authentication using JWT access tokens.
- Registration and login with bcrypt-hashed passwords.
- Token delivery through secure HTTP-only cookies (and supports Bearer token extraction too).
- Logout with token revocation through a blocklist.
- Route protection with JWT guard/strategy.

### How it was implemented

- On register/login:
  - Validate payload.
  - Query user by email.
  - Hash/compare password using bcrypt.
  - Generate short-lived JWT (subject + email).
  - Return user profile + token and set cookie.
- On protected route access:
  - Extract token from either Authorization header or cookie.
  - Reject revoked tokens via blocklist check.
  - Fetch current user by token subject.
- On logout:
  - Decode token expiration.
  - Add token to blocklist until expiration.
  - Clear auth cookie.

### Optimization/scalability decisions

- Selective DB fields (select projection) are used to reduce query payload size.
- Conflict/unauthorized checks fail fast to reduce unnecessary processing.
- Different endpoint-level rate limits for register/login reduce brute-force pressure.
- Dual token extraction (header + cookie) gives flexibility for web and API clients without duplicate auth logic.

### Important note

- The current token blocklist is in-memory. It is fast for single instance but not shared across multiple servers.
- For horizontal scaling, move blocklist to Redis or another centralized store.

## 3. User Module

### Key features

- Get current authenticated user profile (`me`).
- Get public profile by user ID.

### How it was implemented

- All user read endpoints are protected by JWT guard.
- Shared private method fetches a public user projection by ID.
- Not found is handled with consistent exception behavior.

### Optimization/scalability decisions

- Public profile projection excludes password and unnecessary fields.
- Reusable lookup path avoids duplicated query logic and keeps behavior consistent.

## 4. Post Module (Feed + Post Create + Post Read)

### Key features

- Create post with text/image and visibility (PUBLIC/PRIVATE).
- Support image from direct file upload or from prepared media session ID.
- Feed endpoint with cursor pagination.
- Single post read endpoint (public visibility only for unauthenticated reads).

### How it was implemented

- Create flow:
  - Validate that at least one content source exists (text/image/media reference).
  - Optional image file validation with MIME type and size limits.
  - Resolve media URL if a media session ID is supplied.
  - Normalize content and store with selected visibility.
- Feed flow:
  - Query public posts plus current user private posts.
  - Sort by newest first.
  - Use cursor + skip + take(limit+1) pattern.
  - Return `nextCursor` when more data exists.

### Optimization/scalability decisions

- Cursor-based pagination is chosen over offset pagination for better performance on large tables and stable paging under inserts.
- Feed limit is bounded (1 to 50) to protect DB and API latency.
- Read models return projected author/post fields only.
- Denormalized counters (`reactionCount`, `commentCount`, `shareCount`) are added to avoid expensive repeated count aggregation per feed item.
- Feed-related DB indexes were added for visibility and author+visibility+createdAt sorting patterns.

## 5. Comment Module

### Key features

- Create top-level comments and nested replies.
- Fetch post comments with reply tree structure.

### How it was implemented

- Before insert:
  - Validate target post exists.
  - If replying, validate parent comment exists and belongs to same post.
- On successful insert:
  - Comment create + post comment counter increment run in one transaction.
- Fetch comments:
  - Load ordered flat comment list.
  - Build in-memory parent-child tree.

### Optimization/scalability decisions

- Transactional write keeps comment row and post counter synchronized.
- Parent-post consistency check prevents cross-post reply corruption.
- Index on `(postId, createdAt)` supports ordered comment retrieval for post threads.
- Tree build is done in linear map-based pass, avoiding repeated nested scans.

## 6. Like/Reaction Module

### Key features

- Toggle reaction for posts and comments.
- Multi-reaction support (LIKE, LOVE, CARE, HAHA, WOW, SAD, ANGRY).
- Get current user reactions by target type/ids.
- Get grouped reaction counts by target type/ids.
- Get list of users who reacted to a specific target.

### How it was implemented

- Generic polymorphic like model stores `targetId + targetType`.
- Unique constraint ensures one reaction record per user per target.
- Toggle behavior:
  - Same reaction again => remove reaction.
  - Different reaction => update reaction type.
  - No existing reaction => create new reaction.
- For post reactions, post-level denormalized reaction counter is updated in transaction.
- Readability checks ensure private post/comment reactions are not exposed to unauthorized users.

### Optimization/scalability decisions

- Grouped counts use DB `groupBy` instead of app-level counting.
- Bulk filter by optional target ID list supports feed/batch queries efficiently.
- Unique constraint + fallback handling for concurrent inserts improves correctness under race conditions.
- Composite indexes for target type/id and reaction type support both counts and lookup endpoints.

## 7. Upload Module (Cloud Media)

### Key features

- Server-side file upload endpoint for images.
- Direct client-to-cloud upload session creation.
- Upload finalization endpoint that verifies cloud asset and persists metadata.
- Media readiness resolution for post creation.

### How it was implemented

- Two upload strategies are supported:
  - Traditional multipart upload via backend.
  - Signed direct upload session for client upload to Cloudinary.
- Media sessions are persisted with lifecycle statuses: PENDING -> READY/FAILED.
- Finalization checks cloud asset availability and stores URL + metadata.
- Post creation can consume only READY media owned by requester.

### Optimization/scalability decisions

- Direct-to-cloud uploads reduce backend bandwidth/CPU usage and improve horizontal scalability.
- Session-based media lifecycle avoids broken references from incomplete uploads.
- Owner check prevents cross-user media hijacking.
- Media table indexes on owner/status/createdAt support session lookup and operational queries.

## 8. Database and Data Modeling Decisions (Prisma/PostgreSQL)

### What was chosen

- Prisma ORM with PostgreSQL.
- UUID primary keys across main entities.
- Explicit enums for visibility, reaction types, like target type, media status.
- Generic Like table for post/comment reactions.
- Optional future tables for feed cache and post views.

### Optimization/scalability steps chosen

- Strategic indexes for high-frequency access patterns:
  - Feed ordering and visibility filtering.
  - Comment listing by post/time.
  - Reaction lookups by target type/id.
- Denormalized counters on post reduce repeated count joins/aggregations.
- Unique constraints enforce business rules at DB level (e.g., one reaction per user per target).

## 9. Global Reliability and API Quality Patterns

### Implemented patterns

- DTO validation using class-validator.
- Strong request sanitization via global ValidationPipe.
- Uniform exception response structure.
- Swagger annotations for route contracts and examples.

### Why this matters for scale

- Strict input contracts reduce invalid writes and downstream bug cost.
- Standard response shape reduces frontend parsing complexity.
- Well-documented APIs speed up team onboarding and client integration.

## 10. Current/Planned Modules Status

### Implemented and wired in app runtime

- Auth
- User
- Post
- Like
- Comment
- Upload

### Present as module folders but currently placeholder (not implemented yet)

- Chat
- Feed (separate specialized feed module)
- Friend
- Notification

These placeholder modules can be expanded later as independent bounded contexts without breaking the existing architecture because module boundaries are already established.
