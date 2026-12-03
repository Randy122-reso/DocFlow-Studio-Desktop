# Changelog

## [1.7.1] — 2026-12-03

### Fixed

- **Native Context Menu Actions (`app:context-action`)**: Wired `window.docflow.app.onContextAction` subscriber in `src/App.tsx` so all editor, preview, and outline context menu actions (`pastePlainText`, `find`, `replace`, `copyMarkdown`, `copyHtml`, `format`, `toggleBookmark`, `filterByTag`, `showBookmarkedOnly`, `goToHeading`, `goToSource`, `exportPdf`, `toggleProofing`, `checkGrammarSelection`) execute at runtime.
- **Outline Bookmarks & Tags IPC (S3)**: Wired `OutlineBookmarkService` into `electron/main.ts`, `electron/ipc/bookmarkHandlers.ts`, `electron/ipc/index.ts`, `electron/preload.ts`, and `electron/types/api.ts`; added `useOutlineBookmarkStore` (`src/store/outlineBookmarkStore.ts`) and passed `bookmarkedHeadingIds` to `TableOfContents` in `src/App.tsx`.
- **Outline Filter Persistence**: Restored `outlineFilter` (`all` | `bookmarked`) in `uiStore.loadFromSettings`.
- **Grammar Auto-Detection**: Added `detectLanguage` in `src/utils/grammarRules.ts` so `language: 'auto'` detects English vs Indonesian instead of always falling back to Indonesian.
- **Jump-to-Issue Column Offset**: Clamped `columnStart`/`columnEnd` to line bounds in `useProofing.jumpToIssue`.
- **Outline i18n**: Connected `TableOfContents` UI labels to `useTranslation('outline')` with fallback strings.

## [1.7.0] — 2026-11-23

Major release completing the four remaining packages of the v1.7 unified specification: 3-way outline synchronization, offline grammar & spelling proofing with toggle, outline bookmarks & tags with anchor re-resolution, and full native context menus across all four application contexts.

### Added

- **3-Way Outline Sync (S1 / D5 Upgrade)**:
  - Added `useOutlineSync` with heading-anchored scroll-spy between Editor, Document Viewer, and Outline panel.
  - Implemented anti-feedback-loop lock (`isLockedRef`) preventing ping-pong jumps during programmatic scrolling.
  - Added `outlineFollowMode` (`off`, `highlight`, `highlight+scroll`) and `activeHeadingId` persistence in `uiStore`.
  - Upgraded `TableOfContents` with interactive active heading tracking (`data-heading-id`, `.is-active`), bookmark indicators, filter toggles, and smooth auto-scrolling into view.

- **Offline Proofing & Grammar Rules (S2 / D11)**:
  - Local rule engine in `src/utils/grammarRules.ts` for consecutive duplicate words, double spacing, capitalization of sentence starts, and punctuation whitespace.
  - Added `useProofing` hook with 500 ms debounce, 1000 ms timeout cap, and max 200 issue limitation with strict top-level hook discipline.
  - Added `useProofingStore` to manage proofing toggle, target language (`auto`, `id`, `en`), and reactive per-tab issue lists.
  - Added `ProofingPanel` component displaying reactive issue lists with click-to-jump navigation.
  - Zero external cloud calls, 100% offline and sandbox compliant.

- **Outline Bookmarks & Tags (S3 / D12)**:
  - Added `OutlineBookmarkService` supporting `bookmarks.json` (**schemaVersion 1**) with atomic write (`.tmp` → rename).
  - Implemented automatic anchor re-resolution (`reResolve`) updating line numbers when headings shift and marking deleted headings as `isStale: true` rather than silently discarding them.
  - Multi-tag management per heading (up to 20 tags per heading, 100 tags per document) with custom label & hex colors.
  - Added outline filtering by bookmark status directly in the `TableOfContents` sidebar.

- **Full Native Context Menu Across 4 Contexts (S4)**:
  - Refactored `ContextMenuService` into 4 dedicated builders: `buildEditorMenu`, `buildPreviewMenu`, `buildTabMenu`, and `buildOutlineMenu`.
  - Added native clipboard paste validation directly in the main process (`clipboard.readText()`).
  - Added support for Outline actions: Go to Heading, Copy Heading Text, Copy Heading Link, Bookmark/Remove Bookmark, Add/Filter by Tag, and Expand/Collapse All.
  - Full bilingual localized action strings in Indonesian and English (`proofing.json`, `outline.json`, `contextMenu.json`).

### Tests

- All **157** unit and integration tests passing (`vitest run`), including dedicated test suites for `ContextMenuService`, `outlineSync`, `OutlineBookmarkService`, `grammarRules`, and `revisi2` (Bottom Dock, granular proofing toggles, and clickable outline bookmark/tag).
- Full TypeScript strict typecheck passed clean across both main process and renderer (`npm run typecheck`).

### Updated (Revisi 2 — 2026-11-25)

- **Proofing Bottom Dock & Granular Disable (S5)**: Moved `ProofingPanel` into a resizable `BottomDock` (120–400px, 3 tabs: `Proofing`, `Find Results`, `Find in Files`), separated Master / Grammar / Spell toggles + language selector + panel hide (`X`) without stopping the proofing engine, and added 6 `proofing:*` IPC handlers (`electron/ipc/proofingHandlers.ts`).
- **Outline EnsureVisible & Clickable Bookmark/Tag (S6)**: Clicking any outline heading now calls `scrollIntoView({ block: 'nearest' })` on the outline item itself regardless of `followMode`, and each outline row now includes a clickable 24×24 bookmark button and clickable tag chips.

---

Performance patch implementing the fixes from `SOLUSI.md` for buttery-smooth scrolling.

### Fixed

- **Gutter scroll stutter** (`src/components/DocumentEditor.tsx`): removed `scrollTop` React state from the editor scroll handler. The gutter and highlight backdrop are now moved imperatively via `transform: translateY(-Npx)` / `scrollTop` on the DOM refs — no React re-render per frame (SOLUSI.md #1).
- **Preview repaint cost** (`src/components/DocumentViewer.tsx`, `src/index.css`): replaced `transform: scale()` on the document page with layout zoom via the `--doc-zoom` CSS custom property, so scrolling no longer re-rasterises the whole preview layer (SOLUSI.md #2).
- **Scroll persistence churn** (`src/App.tsx`, `src/components/DocumentViewer.tsx`): live scroll offsets now live in `useRef` only and are committed to the tab store when switching tabs / before unload — no Zustand writes or debounce timers during scroll (SOLUSI.md #3).
- **Long-document paint cost** (`src/index.css`): added `content-visibility: auto` + `contain-intrinsic-size` on `.markdown-body > *` inside the preview pane (SOLUSI.md #4).

### Added

- Scroll performance regression tests: `tests/unit/scrollPerformance.test.tsx` (gutter renders every line once + imperative transform + no React render on scroll; preview uses `--doc-zoom` without `transform: scale`) and `tests/unit/scrollPersistence.test.tsx` (live offsets kept out of the store until tab switch commits them).

### Tests

- All **135** unit tests pass (`vitest run`), including the new scroll performance & persistence suites.

### Changed

- `package.json` version bumped to `1.6.2`.

---

## [1.6.1] — 2026-11-07

Performance & stability patch implementing the fixes from `SOLUSI.md`: fewer global re-renders,
debounced scroll/state writes, memoized editor line calculations, debounced search highlighting,
and off-thread Markdown parsing.

### Fixed

- **Global re-render on typing** (`src/App.tsx`): stop subscribing to the entire `tabs` array;
  subscribe to `activeTabId`, the active tab, and `tabCount` separately so unrelated tabs and
  shell panels no longer re-render on every keystroke.
- **Scroll event spam** (`src/components/DocumentViewer.tsx`, `src/components/DocumentEditor.tsx`,
  `src/App.tsx`): preview scroll persistence is debounced 150 ms; editor scroll paint is throttled
  with `requestAnimationFrame`; editor scroll persistence remains debounced 180 ms.
- **Editor line splitting on every keystroke** (`src/components/DocumentEditor.tsx`): `value.split('\n')`,
  visible-line range, and spacer heights are computed inside `useMemo`, keyed on content/scroll/font.
- **Hard-coded line height** (`src/components/DocumentEditor.tsx`): gutter and virtualization now
  read the real `line-height` from `getComputedStyle`, re-measured on font-size changes.
- **Search highlight cost** (`src/components/DocumentEditor.tsx`): search query used for backdrop
  highlighting is debounced 300 ms before `findAll` runs.
- **Highlight alignment** (`src/index.css`): `scrollbar-gutter: stable` on the editor textarea and
  matching backdrop right inset keep wrapped text aligned with highlight segments.
- **Synchronous Markdown parsing** (`src/workers/markdownWorker.ts`, `src/hooks/useMarkdownParser.ts`,
  `src/utils/markdownParser.ts`): `marked` parsing now runs in a Web Worker; DOMPurify sanitization
  and heading/callout/code-block transforms stay on the renderer main thread via `parseHtml`.
  A synchronous `parseMarkdown` fallback is retained for tests and workers-unavailable environments.

### Changed

- `package.json` version bumped to `1.6.1`.
- README updated with the performance architecture and `SOLUSI.md` fix summary.

### Tests

- All **132** unit tests pass (`vitest run`), including `hooks-discipline`, `tabStore`,
  `searchRegex`, `highlightRanges`, `markdownParser`, `FileSearchService`, and `pdfVector`.
- `npm run typecheck` clean for renderer and Electron configs.
- `npm run build` clean; Vite emits the bundled `markdownWorker-*.js` asset.

---

## [1.6.0] — 2026-11-05

Full v1.6 release: unified workspace (tabs & pinning), Find/Replace + Find in Files, auto-update &
signing, i18n Bahasa Indonesia/Inggris, tray, multi-window detach, dan vector PDF export.

### Added

- **Unified Workspace & Tabs** (`src/store/tabStore.ts`, `src/hooks/useTabManager.ts`, `src/components/TabBar.tsx`):
  multi-tab editor dengan tab bar, pin tab, ganti tab aktif, dan window title/dirty berbasis tab.
  Session window schema **v5** dengan migrasi otomatis dari v4 (multi-tab legacy) dan draft v1
  (single-draft). Draft bersih (clean) ikut dibersihkan; window tanpa tab tersisa di-drop.
- **Find & Replace** (`src/hooks/useFindReplace.ts`, `src/hooks/useFindInFiles.ts`, `src/utils/searchRegex.ts`,
  `src/components/FindReplaceBar.tsx`, `src/components/FindResultsPanel.tsx`, `src/components/FindInFilesPanel.tsx`):
  mode normal/regex/extended, case, whole word, dot-matches-newline, wrap-around, in-selection,
  extended Unicode escapes; riwayat pencarian per window; **Find in Files** lintas direktori via
  `FileSearchService` + `fast-glob` dengan preview replace dan tulis-bersih (`dry-run` wajib).
- **Auto-Update & Code Signing** (`electron/services/UpdateService.ts`, `electron/services/UpdateServiceProvider.ts`,
  `src/hooks/useUpdate.ts`, `electron-builder.yml`, `scripts/gen-update-manifest.mjs`, `scripts/checksums.mjs`):
  `electron-updater` di belakang `UpdateProvider` (DI); feed GitHub (`releases.docflow.app/updates/latest.yml`,
  stable; beta: `.../beta/latest.yml`); `DOCFLOW_UPDATE_REQUIRE_SIGNATURE=true`; signing SHA-256;
  auto-check 30 detik; update banner + restart-and-install.
- **i18n** (`src/hooks/useI18n.ts`, `src/store/...`, namespaces `common/editor/find/tabs/update/tray/errors`):
  `i18next` + `react-i18next`; locale `en`/`id`; auto-follow system locale dengan fallback Inggris;
  LanguageSwitcher; label menu native & tray ter-translate.
- **Tray** (`src/hooks/useTray.ts`, `electron/services/TrayService.ts`): show/hide, tooltip, menu tray.
- **Multi-Window** (`electron/services/WindowManager.ts`, `src/hooks/useMultiWindow.ts`, `src/hooks/useTabPersistence.ts`):
  `DOCFLOW_MAX_WINDOWS=5`, detach tab ke window baru, bounds persistence, close guard antar window.
- **Vector PDF Export** (`src/utils/pdfExport.ts`, `src/components/ExportModal.tsx`): `pdf-lib` untuk
  PDF vektor (teks tetap selectable & searchable); fallback raster `html2canvas` + `jsPDF`; error
  `UnsupportedVectorGlyphError` untuk glyph di luar WinAnsi.
- **Extended Unicode find** (`src/utils/searchRegex.ts`): decode extended escapes dan mode regex
  dengan flag Unicode.

### Changed

- `package.json` version updated to `1.6.0`; scripts ditambah: `lint`, `gen:update-manifest`, `release`.
- `electron-builder.yml` ditambah konfigurasi `publish` dan `signingHashAlgorithms: sha256`.
- `.github/workflows/release.yml` ditambah step generate update manifest sebelum release.
- `electron/services/SessionService.ts`: session schema v5 (windows-based) + migration v4 + legacy
  draft; penulisan draft membersihkan window tanpa tab yang layak restore.
- `README.md`, `CHANGELOG.md`, dan panduan (`docs/USER_GUIDE.md`, `docs/UPDATE_GUIDE.md`) diperbarui
  untuk mencerminkan v1.6.

### Tests

- 105 unit test pass (`vitest run`), termasuk test layanan baru (`FileSearchService`, `UpdateService`,
  `I18nService`) dan `pdfVector`, `SessionService`, `tabStore`, hooks-discipline.
- `npm run typecheck` clean.
- `npm run build && npm run verify` clean.

---

## [1.5.0] — 2026-11-03

Full v1.5 release: native context menu, toolbar overflow scroll, full UI state persistence (viewMode, TOC visibility/width, toolbar scroll), React hooks discipline audit, and complete desktop integration.

### Added

- **Native Context Menu** (`electron/services/ContextMenuService`, `src/hooks/useContextMenu`): right-click in Editor and Preview triggers OS-native Electron `Menu` with Cut/Copy/Paste/Select All (editor) or Copy/Select All (preview).
- **Toolbar Overflow Scroll**: `.formatting-toolbar` uses `overflow-x: auto` with gradient `mask-image` so buttons never get cut on narrow windows.
- **Full UI State Persistence** (`uiStore`, `SettingsService`): `viewMode`, `isTocVisible`, `tocWidth`, and `toolbarScrollLeft` saved to `settings.json` with 500ms debounce; restored on boot.
- **Hooks Discipline (X1)**: `useUIStore()` at top-level in `App.tsx`, `TableOfContents.tsx`; `useContextMenu()` at top-level in `DocumentEditor.tsx`, `DocumentViewer.tsx`; regression test `tests/unit/hooks-discipline.test.tsx` added; ESLint `react-hooks/rules-of-hooks: error` enforced.
- **Settings schema v2**: `UIState` interface extended with optional persistence fields (`electron/types/ipc.ts`, `electron/services/SettingsService.ts`).
- **IPCN `app:showContextMenu`**: validated via preload `window.docflow.app.showContextMenu(type)`.

### Changed

- `package.json` version updated to `1.5.0`.
- `README.md` updated to v1.5 with native context menu, toolbar overflow, full persistence, and hooks discipline documentation.
- Badge/status updated to `1.5.0`.

### Tests

- All 58 existing unit tests pass (`vitest run`).
- `npm run typecheck` clean across `tsconfig.json` and `tsconfig.node.json`.

---

## [1.0.0] — 2026-11-03

Beta release implementing the complete v1 design: native UI synchronization, toolbar redesign, and persistent UI state.

### Added

- **UI State Store (`uiStore`)**: Zustand-managed state for zoom, paged/continuous mode, auto-scroll, and TOC sync.
- **TOC Synchronization toggle & `useScrollSync` hook**: clicking an outline item scrolls both editor (`textarea.scrollTop`) and preview (`scrollIntoView`) synchronously; toggle ON/OFF available in sidebar.
- **FormattingToolbar redesign**: theme dropdown, font-size dropdown (S/M/L), page-size dropdown (A4/Letter), margin dropdown (compact/normal/spacious), paged/continuous toggle buttons, auto-scroll toggle, TOC sync toggle, copy Markdown button, and zoom controls (+ / – / reset 100%).
- **Zoom preview**: CSS `transform: scale()` on preview article with 50%–200% range; persisted to `settings.json`.
- **Paged / Continuous mode**: visual page card (`paged-mode`) vs continuous scroll (`continuous-mode`); persisted.
- **Auto-scroll**: when enabled, preview scroll position follows editor scroll proportionally.
- **Copy Markdown**: one-click clipboard copy of current editor content.
- **UI State Persistence**: `settings.json` now stores `uiState` (zoomLevel, isPagedMode, autoScroll, syncScrollWithToc) and migrates from older versions.
- **DocumentViewer updates**: accepts `zoomLevel` and `isPagedMode` props; applies CSS scale and mode classes.
- **TableOfContents updates**: sync toggle button in header; click handler integrated with `useScrollSync`.
- **App integration**: loads `uiStore` from settings on boot; writes back to `settings.json` with 500ms debounce.
- **SettingsService migration**: `migrate()` and `init()` handle missing `uiState` from legacy settings; schema updated for `uiState`.

### Changed

- Badge/status updated to `1.0.0 beta`.
- `package.json` version remains `0.1.0` for artifact compatibility; release tag `v1.0.0` corresponds to this changelog entry.

### Tests

- All 58 existing unit tests pass (`vitest run`).
- `npm run typecheck` and `npm run build` clean.

[0.1.0]: https://github.com/docflow/studio-desktop/releases/tag/v0.1.0
[1.0.0]: https://github.com/docflow/studio-desktop/releases/tag/v1.0.0
[1.5.0]: https://github.com/docflow/studio-desktop/releases/tag/v1.5.0
[1.6.0]: https://github.com/docflow/studio-desktop/releases/tag/v1.6.0

---

## [0.1.0] — 2026-11-02

Initial implementation of the desktop application from the product plan.

### Added

- Electron + React + Vite + TypeScript application shell with sandboxed renderer,
  context isolation, and a minimal `contextBridge` API.
- Markdown editor with editor/split/preview modes, formatting toolbar, live preview,
  GitHub-flavored Markdown, tables, task lists, callouts, and sanitized HTML.
- Five document themes (Modern, Academic, Minimal, Editorial, Legal) with typography,
  A4/Letter page size, margins, paper tones, header/footer, page numbers, automatic
  heading numbering, and justified text.
- Automatic table of contents with unique heading IDs and document statistics
  (words, characters, sentences, paragraphs, headings, code blocks, links, images,
  reading time).
- Export to DOCX, PDF via system print, direct raster PDF, Word-compatible DOC,
  standalone HTML, and Markdown.
- Code block extraction for 30+ languages with copy and download actions.
- Native menu, recent files with pinning and TTL, drag & drop, file associations
  (`.md`, `.markdown`, `.txt`), and single-instance file routing.
- Save-in-place, Save As, dirty tracking, close guard, mtime conflict resolution,
  atomic writes, encoding detection/preservation, and external file watching.
- Draft auto-recovery and restore/discard/original prompts.
- Rotating local logger, zod-validated IPC, path traversal checks, CSP, and
  external link allow-list.
- Windows NSIS/portable and Linux AppImage/deb packaging configuration with
  generated application icons and SHA-256 checksum generation.
- 58 unit tests covering file/recent/settings/session services, Markdown parsing,
  sanitization, and document statistics.
- Build verification script for CSP, sandbox settings, and production output.

### Known limitations

- Direct PDF export is raster-based; use PDF via Print for selectable text.
- Paged preview is a visual page card, not full CSS pagination.
- File providers are local only; the provider contract is ready for future backends.
- Code signing, auto-update, and CI release workflows are not configured yet.
- Linux packaging has not been exercised from the Windows development environment.

[0.1.0]: https://github.com/docflow/studio-desktop/releases/tag/v0.1.0
