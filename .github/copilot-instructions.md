# Skyline Template: AI Coding Guidelines

Before editing, read the relevant section of the [README](../README.md) and open the closest existing page. Extend its patterns rather than redesigning the template. Keep changes scoped to the request; do not introduce new dependencies, a backend, or a new visual system unless requested.

## Angular pages and navigation

- Add pages under `src/app/pages/<feature>/` with separate `<feature>.ts`, `<feature>.html`, and `<feature>.css` files. Use standalone components, `OnPush`, and signals for local and derived state. In a clean export, use the Home page as the nearest structural reference.
- For regular content inside `MainLayout`, reuse [`app-feature-page`](../src/app/pages/feature-page.ts) for the page heading and breadcrumbs. Bind `pageTitle`, not the native `title` attribute.
- Add regular lazy-loaded routes in [feature-page.routes.ts](../src/app/pages/feature-page.routes.ts). In the full demo, add UI Element routes in `src/app/pages/ui-element/ui-element.routes.ts`. Use [app.routes.ts](../src/app/app.routes.ts) to check which routes are inside the layout. Preserve existing URLs unless the request explicitly changes them.
- If a page should appear in menus, add it to the correct group in [navigation.ts](../src/app/layout/navigation.ts). Sidebar and header search already share this source. Verify the destination in vertical, horizontal (including More), and mobile navigation as applicable.
- Reuse [`app-icon`](../src/app/layout/icon.ts), [ThemedSelect](../src/app/shared/themed-select.ts), and [ProfileAvatar](../src/app/shared/profile-avatar.ts) when they fit. If you need demo fixtures, put them in `src/app/data/` and copy editable data before changing it. Keep demo actions local unless a real integration is requested; do not imply that demo actions send or persist real data.

## Styling, accessibility, and layout preferences

- Use the semantic `--skyline-*` tokens from [styles.css](../src/styles.css) for surfaces, text, borders, actions, and focus. Reuse shared page styles and keep feature-specific CSS scoped to the component. Do not hard-code theme colors or use preset colors for success, warning, or error states.
- Ensure changed UI works in light and dark mode with all three color presets, in RTL, and at compact spacing. Prefer logical CSS properties such as `padding-inline`. Keep page scrolling inside the main content area; constrain wide tables and charts to their own panels on mobile.
- Use [`LayoutPreferences.text(id, en)`](../src/app/layout/layout-preferences.ts) for Indonesian and English UI copy, including accessible names and validation messages. Keep established English menu names. Use the active locale for date and number formatting.
- Use semantic controls, visible keyboard focus, and accessible names for icon-only buttons. Preserve keyboard and Escape behavior for dialogs or menus. Handle empty states and, when fetching data, loading and error states.
- Preserve SSR, prerendering, and hydration. Guard browser-only APIs such as `window` and `localStorage`; keep persisted layout settings in `LayoutPreferences` and preserve compatibility with existing saved settings.

## Verification

- Add or extend the closest `*.spec.ts` when behavior changes. In the full demo, extend `src/app/pages/sidebar-pages.spec.ts` for new menu destinations. Run relevant specs with `npm test -- --watch=false --include=<spec-path>` and run `npm run build` for application code changes.
- For UI changes, use `npm start` to exercise the changed interactions at mobile and desktop widths and check affected themes and layout settings. Report what actually passed and what could not be verified.
