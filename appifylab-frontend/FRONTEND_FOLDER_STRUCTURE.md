# Frontend Folder Structure

Generated on: 2026-04-01
Project: ApplifyLab-frontend

```text
src/
|-- app/
|   |-- providers.tsx
|   |-- routes.tsx
|   `-- store.ts
|-- assets/
|   |-- hero.png
|   |-- react.svg
|   `-- vite.svg
|-- components/
|   |-- layout/
|   |   `-- Navbar.tsx
|   |-- shared/
|   |   `-- .gitkeep
|   `-- ui/
|       |-- FeedLayoutToggle.tsx
|       `-- .gitkeep
|-- features/
|   |-- auth/
|   |   |-- components/
|   |   |   |-- LoginForm.tsx
|   |   |   `-- RegisterForm.tsx
|   |   |-- pages/
|   |   |   |-- LoginPage.tsx
|   |   |   `-- RegistrationPage.tsx
|   |   `-- index.ts
|   |-- chat/
|   |   `-- index.ts
|   |-- feed/
|   |   |-- components/
|   |   |   |-- FeedCenterSection.tsx
|   |   |   |-- FeedComposerSection.tsx
|   |   |   |-- FeedLeftSidebar.tsx
|   |   |   |-- FeedPostListSection.tsx
|   |   |   |-- FeedRightSidebar.tsx
|   |   |   `-- FeedStoriesSection.tsx
|   |   |-- pages/
|   |   |   |-- FeedLayout.tsx
|   |   |   `-- FeedPage.tsx
|   |   `-- index.ts
|   |-- notification/
|   |   `-- index.ts
|   |-- post/
|   |   `-- index.ts
|   `-- profile/
|       `-- index.ts
|-- hooks/
|   `-- .gitkeep
|-- lib/
|   `-- .gitkeep
|-- services/
|   `-- .gitkeep
|-- styles/
|   |-- index.css
|   `-- legacy/
|       |-- common.css
|       |-- main.css
|       `-- responsive.css
|-- types/
|   |-- api.types.ts
|   |-- post.types.ts
|   `-- user.types.ts
|-- utils/
|   `-- .gitkeep
|-- App.tsx
|-- App.css
|-- index.css
|-- main.tsx
`-- vite-env.d.ts
```

## Notes

- FeedHeaderNav.tsx moved to components/layout/Navbar.tsx.
- FeedLayoutToggle.tsx moved to components/ui/FeedLayoutToggle.tsx.
- FeedMarkup.tsx renamed to features/feed/pages/FeedLayout.tsx.
- Login and registration forms extracted into auth/components.
- Legacy CSS is still present and imported via src/styles/index.css for now.
