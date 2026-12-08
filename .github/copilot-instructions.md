# Akademu: Coding Guidelines

Before editing, read the relevant section of the [README](../README.md) and inspect the closest existing page. Keep changes scoped to Akademu and its established patterns; do not introduce dependencies, a backend, or a new visual system unless requested.

## Angular pages and navigation

- Add pages under `src/app/pages/<feature>/` with separate `<feature>.ts`, `.html`, and `.css` files. Use standalone components, `OnPush`, and signals for local and derived state.
- For content inside `MainLayout`, reuse [`app-feature-page`](../src/app/pages/feature-page.ts) for page headings and breadcrumbs.
- Add lazy-loaded content routes in [feature-page.routes.ts](../src/app/pages/feature-page.routes.ts). Preserve existing URLs unless requested otherwise.
- Add menu destinations to [navigation.ts](../src/app/layout/navigation.ts). Sidebar and header search use the same source.
- Reuse [`app-icon`](../src/app/layout/icon.ts), [ThemedSelect](../src/app/shared/themed-select.ts), and [ProfileAvatar](../src/app/shared/profile-avatar.ts) where appropriate. Keep demo actions local and clearly label simulations.

## Styling, accessibility, and preferences

- Use semantic `--akademu-*` tokens from [styles.css](../src/styles.css) for surfaces, text, borders, actions, and focus. Keep feature CSS scoped to the component.
- Check light/dark themes, all color presets, RTL, compact spacing, and mobile layouts for UI changes.
- Use [`LayoutPreferences.text(id, en)`](../src/app/layout/layout-preferences.ts) for Indonesian/English copy, including accessible names and validation messages.
- Preserve semantic controls, visible keyboard focus, keyboard/Escape behavior, empty states, and existing Angular route behavior.
- Keep browser-only APIs behind browser checks. Preserve SSR/prerender/hydration and existing persisted preference compatibility.

## GitHub Pages

- GitHub Pages is static hosting. Use `npm run build:pages` and keep the `/akademu/` base path aligned with the repository name.
- Authentication is a frontend demo only; do not treat static files or client-side guards as access control.

## Verification

- Add or update relevant `*.spec.ts` tests for behavior changes.
- Run `npm test -- --watch=false` and `npm run build` for application changes. Run `npm run build:pages` when deployment configuration or asset paths change.
- Report which checks passed and anything not verified.
