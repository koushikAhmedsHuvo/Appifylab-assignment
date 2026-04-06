# AppifyLab Frontend Brief Explanation

This document explains frontend module features, how they were implemented, and what optimization/scalability decisions were taken.
No source code is included.

## 1. Frontend Core Setup (Vite + React + TypeScript)

### What was implemented

- React app bootstrapped with Vite.
- TypeScript-based feature-oriented folder structure.
- Global stylesheet layering (Bootstrap + app CSS + legacy CSS bridge).
- Root app wiring with providers, routes, and toast notifications.

### How it was implemented

- Entry file mounts the React app with strict mode.
- Provider layer wraps the app with Redux store and Browser Router.
- Top-level app component centralizes route rendering and global toaster.

### Optimization/scalability choices

- Feature-based organization (`features/auth`, `features/feed`, `features/post`) improves long-term maintainability.
- A centralized provider layer keeps cross-cutting concerns (state/routing) clean and extensible.
- Keeping legacy CSS isolated under styles/legacy allows incremental migration instead of risky full rewrite.

## 2. Routing and Access Control

### What was implemented

- Public routes for login and registration.
- Protected route for feed.
- Default redirects for unknown paths.

### How it was implemented

- Route table uses a small guard component (`RequireAuth`) that checks persisted auth session.
- Unauthorized users are redirected to login immediately.

### Optimization/scalability choices

- Route guard is reusable and keeps authentication checks out of feature components.
- Redirect-first behavior reduces wasted API calls and unnecessary component tree rendering.

## 3. Global State and API Data Layer (Redux Toolkit + RTK Query)

### What was implemented

- Redux store configured with RTK Query slices for Auth and Post domains.
- Shared API base behavior with cookie credentials and 401 handling.
- Typed API contracts for safer frontend/backend integration.

### How it was implemented

- Auth API and Post API are registered as reducers and middleware.
- Base query interceptors clear local session and redirect to login on unauthorized responses.
- Endpoints are strongly typed and grouped per domain.

### Optimization/scalability choices

- RTK Query cache + invalidation tags reduce manual state synchronization complexity.
- Endpoint-level `skip` logic avoids unnecessary network requests.
- Centralized error message extraction ensures consistent UX and simpler component code.
- Domain API separation keeps codebase scalable as more features are added.

## 4. Authentication Feature (Frontend)

### Key features

- Login and registration forms.
- Session persistence for authenticated user profile.
- Auto-logout behavior on unauthorized API responses.
- Profile display fallback logic in navbar.

### How it was implemented

- Forms manage local input state and call RTK Query mutations.
- Session utility stores a minimal auth session in localStorage (user object only).
- On successful login, app stores session and navigates to feed.
- Navbar requests current user and falls back to persisted session if fetch is pending/unavailable.

### Optimization/scalability choices

- Persisting only the user profile (not access token) reduces token leakage risk in browser storage.
- Shared auth error parser avoids repeated error boilerplate across forms.
- Automatic 401 handling keeps auth behavior consistent across all API consumers.

## 5. Feed Layout and UI Composition

### What was implemented

- Three-column feed layout (left sidebar, center feed, right sidebar).
- Reusable navbar and layout toggle components.
- Client-side dark/light mode preference persistence.

### How it was implemented

- Feed page delegates to a `FeedLayout` wrapper.
- Theme state is loaded from localStorage on mount and persisted on change.
- Center section composes stories, composer, and post list sections.

### Optimization/scalability choices

- Layout split into focused components reduces render complexity and improves maintainability.
- Theme persistence avoids recomputation and provides stable user experience across refreshes.
- Separation between static UI regions and data-driven center region limits unnecessary rerenders.

## 6. Post Creation Flow

### Key features

- Create text post.
- Optional image post.
- Post visibility selection (PUBLIC/PRIVATE).
- Upload support via direct cloud upload session and finalize flow.

### How it was implemented

- Composer validates text/image presence before submit.
- If image exists:
  - Request upload session from backend.
  - Upload directly to cloud from browser.
  - Finalize upload and attach returned media ID to post create payload.
- On success, form resets and feed query cache invalidates.

### Optimization/scalability choices

- Direct-to-cloud upload offloads heavy media traffic from backend servers.
- Multi-step media session/finalize workflow prevents invalid or incomplete media references.
- Local pre-processing step compresses/resizes large images before upload to reduce bandwidth and improve responsiveness.
- Busy-state aggregation (`isWorking`) prevents duplicate submissions and race conditions.

## 7. Feed Post List, Reactions, and Comment Threads

### Key features

- Post list loading from backend feed endpoint.
- Per-post reaction selection (multi-reaction emoji model).
- Reaction user tooltip (who reacted).
- Comment thread with nested replies.
- Comment image attachment flow.
- Per-comment reactions.

### How it was implemented

- Post list reads paginated feed payload and renders post cards.
- User-selected reactions are tracked locally per post/comment, while server state is fetched via reaction endpoints.
- Comments load lazily when a post comment panel opens.
- Reply handling enforces parent/child mapping via post-specific comment mutations.
- Comment image uploads use same media session pattern as post composer.

### Optimization/scalability choices

- Conditional fetching is heavily used:
  - Comments are skipped until panel open.
  - Reactor list is skipped unless hover intent is active and reaction count > 0.
  - Comment reaction queries are skipped when comment IDs are empty.
- RTK Query tag invalidation keeps posts/comments/reactions in sync without manual cache mutation complexity.
- Hover-close timeout strategy smooths reaction picker UX and avoids rapid open/close flicker.
- Fallback comment probing handles stale feed comment counts with minimal extra requests.
- UI computes flattened IDs and aggregate counts once per render path to support reaction batching.

## 8. Upload Integration Strategy (Frontend Side)

### What was implemented

- A dedicated upload utility for direct Cloudinary form upload.
- Session-based signed upload support integrated into post/comment composer flows.

### Why this approach

- Keeps cloud-upload mechanics out of UI components.
- Improves separation of concerns and testability.

### Optimization/scalability choices

- Upload helper centralizes failure handling and error translation.
- Session-driven uploads make it straightforward to extend to video/files later.
- Reusing the same pipeline for post and comment attachments prevents duplicated implementation logic.

## 9. UX and Reliability Patterns

### Implemented patterns

- Loading, error, and empty states for major async views.
- Toast feedback for create/reaction operations.
- Defensive behavior on logout: local session is cleared even if logout API fails.
- Outside-click and escape handling for dropdown interactions.

### Optimization/scalability choices

- Consistent async-state handling improves usability under slow networks.
- Defensive logout prevents broken client state when backend is temporarily unavailable.
- UI interaction guards (`disabled` while loading/submitting) avoid duplicate writes.

## 10. Type Contracts and Codebase Evolution Notes

### What was implemented

- Dedicated TS types for API payloads/responses in domain files.
- Base type files for `api`, `post`, and `user` entities.

### Observations

- Post feature currently uses richer domain-specific types in its own service layer.
- Generic `src/types/post.types.ts` and `src/types/user.types.ts` are currently lightweight and can be aligned later with the live API model to avoid divergence.

### Scalability direction

- Keep API-driven types close to each feature domain.
- Introduce shared canonical entity types once cross-feature reuse becomes stable.

## 11. Module Status Summary

### Implemented frontend features

- Auth (pages, forms, API integration)
- Feed (layout + stories + sidebars + post list + comments + reactions)
- Post services (post CRUD-related API calls, media upload support)
- Shared app shell (routing, providers, store, navbar)

### Placeholder modules (present but not functionally implemented yet)

- Chat
- Notification
- Profile

This is a good modular baseline: placeholders are already structured as separate feature boundaries, so those modules can be added later without major architectural changes.
