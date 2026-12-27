# Changelog

Notable changes to PWA UI will be documented here. The project follows semantic versioning after the first stable release.

## Unreleased

### Added

- `style-soft`, a stylesheet that restyles every component. Shape, type size, and depth are now CSS variables whose defaults keep the classic look.
- `List`, touch-sized rows that follow the active style.
- `SideMenu`, full-height navigation that opens from a button or a left-edge swipe.
- `TabBar` `labels` option, and `activeIcon` on items.
- `NavigationBar.Action`, a button with its own round surface.
- Overlay chrome in `AppShell`: measured content insets for `AppShell.Main`, `StackNavigator`, `PullToRefresh`, and any `data-pwa-scroll-view` element.

### Changed

- **Breaking:** `TabBar` is a floating capsule and `NavigationBar` has no bar surface. Both overlay content inside `AppShell`, replacing the full-width docked bars. Remove backgrounds from `AppShell.Header` and `AppShell.Footer`, use `NavigationBar.Action` for header buttons, and add `data-pwa-scroll-view` to custom scroll containers.
- `NavigationBar.BackButton` draws its default chevron as an SVG instead of a text glyph.
- `TabBar` slides its highlight to the active item, and installs a second file, `tab-bar-indicator.tsx`.
- `AppShell` installs a second file, `app-shell-region.tsx`. Update `styles/pwa.css` along with it.

### Removed

Installed copies keep working, but these can no longer be installed:

- `SafeArea`: `AppShell` applies the insets. Elsewhere, use the `--pwa-safe-*` variables.
- `ResponsiveDialog` and `useMediaQuery`: combine `BottomSheet` with the shadcn Dialog.
- `OfflineBanner`: show your own message with `useNetworkStatus`.
- `useHaptics`: iPhone and iPad browsers do not support web vibration.
- `usePageVisibility`: listen for `visibilitychange` directly.
- `useDisplayMode`, `useVisualViewport`, `useInstallPrompt`, and `useServiceWorkerUpdate` are no longer separate items. They still install with the components that use them.

### Fixed

- `ActionSheet` no longer replaces `BottomSheet.Content` and other parts when an app uses both, which gave bottom sheets the action sheet background and padding.
- `BottomSheet` and `ActionSheet` slide away when a closing swipe is released, instead of disappearing.
- `ActionSheet` has a solid background, so the page no longer shows through.
- `TabBar` labels no longer clip letters that drop below the line.
- `TabBar` item text now runs label first, then badge, so it matches the accessible name.
- `TabBar` badge text is white, so it stays readable in themes without a `destructive-foreground` token.

## 0.1.0-beta.1 — 2026-08-15

### Added

- Source-owned registry components for mobile layout, navigation, overlays, and PWA lifecycle feedback.
- Shared hooks for display mode, visual viewport, installation, updates, connectivity, and page visibility.
- `PWAProvider` for one shared viewport subscription and document-level layout variables.
- Documentation with live examples, usage snippets, and copy-pasteable implementation source.
- Browser support, accessibility, device QA, release status, sitemap, and canonical metadata.
- Public GitHub source registry, contribution guidance, support paths, and release automation.

### Changed

- Preserved Base UI functional `className` composition in wrapped drawer and dialog parts.
- Added reduced-motion behavior to animated navigation and overlay surfaces.
- Removed the proof-only `pwa-ready` registry item.

### Fixed

- Keyboard layout calculations now ignore pinch zoom, use a stable pre-keyboard baseline, and reset after orientation changes.
- AppShell footers can remain, hide, or lift while a likely software keyboard is open.

### Known limitations

- Physical iOS and Android verification is still in progress.
- Beta APIs may change when field testing reveals a safer or clearer contract.
