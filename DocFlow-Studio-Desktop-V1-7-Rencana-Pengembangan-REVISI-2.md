# DocFlow Studio Desktop v1.7 - Rencana Pengembangan (Unified, Tabs + FindReplace + Auto-Update + i18n + Tray + Multi-Window + Outline Sync + Proofing Bottom Dock + Bookmark Tag + Context Menu Lengkap) - REVISI 2

> **STATUS REVISI 2 — 25 Nov 2026 (perbaikan bug fatal dari screenshot + audit rencana):** Proyek **hampir selesai**. Semua fondasi v1.6 (editing, tabs, Find/Replace, export, auto-update, i18n, tray, multi-window, signing, security inti) sudah **DONE**. Yang **masih SISA hanya 4 paket v1.7** di bawah. Jangan tandai v1.7 DONE sebelum keempatnya lulus §17 + §19.
>
> | # | Paket SISA | Status lapangan saat ini (bukti screenshot) | Vonis |
> | :-- | :--- | :--- | :--- |
> | S1 | Outline auto-scroll 3 arah | Panel OUTLINE kiri hanya daftar heading + tombol Sync. Preview kanan tidak kelihatan punya pengait aktif ke outline. Sync baru 2 arah + masih proporsional | Perlu upgrade besar D5 + `useScrollSync` / `useOutlineSync` |
> | S2 | Enable/disable grammar checking | **0 hasil** untuk kata `grammar` / `spell`. Garis merah bergelombang di editor adalah spellcheck native Chromium/Electron, bukan grammar engine | Domain baru D11, belum ada sama sekali |
> | S3 | Bookmark / tag di panel outline | Panel outline tanpa ikon bookmark, tanpa tag, tanpa filter. Di dokumen lama bookmark ditolak eksplisit (F2/F3) | Pindah dari out-of-scope ke in-scope sebagai D12 |
> | S4 | Context menu editor lengkap | Context menu editor hanya **Cut, Copy, Paste, Select All**. Kerangka ada, isi minimal | Perlu perluas payload + 4 builder menu |
> | S5 | Proofing Bottom Dock + disable granular (BARU, temuan audit 25 Nov 2026) | ProofingPanel di samping kanan, tanpa tombol disable di dalam viewer, 1 toggle mematikan semua, tidak ada state panel | Pindah ke Bottom Dock bertab di bawah, pisah mesin vs panel, 3 toggle terpisah |
> | S6 | Outline klik + bookmark/tag bisa diklik (BARU, temuan screenshot) | Item outline hanya teks, klik sub-outline tidak auto-scroll outline, ikon bookmark dan chip tag tidak bisa diklik | Klik outline wajib ensureVisible, tiap baris punya tombol bookmark dan chip tag yang bisa diklik |
>
> **Cara baca dokumen ini:** setiap bab (§1–§20) kini ditutup dengan `### ✅ Checklist Done — §X`. `[x]` = DONE, sudah bisa diuji ulang. `[ ]` = SISA, itulah backlog terakhir. §17 + §19 adalah gerbang rilis: v1.7 baru DONE kalau semua `[ ]` di sana habis.
>
> **REVISI 2, apa yang berubah dan kenapa:** Revisi ini menutup 3 bug fatal perencanaan yang membuat screenshot terlihat salah, padahal implementasi sudah mengikuti rencana lama. 1) Proofing tidak punya opsi disable di dalam viewer. 2) Proofing viewer ditaruh di samping, bukan di bawah. 3) Outline tidak bisa diklik bookmark/tag-nya dan klik sub-outline tidak auto-scroll outline. Semua bab di bawah sudah diselaraskan ke 3 keputusan ini. Kalau ada bab yang masih menyebut proofing di samping atau `ProofingPanel` hilang saat OFF, anggap bab itu sudah usang dan ikuti §5, §11.11, §13.24, §14.1 Revisi 2. Jumlah IPC naik dari 56 ke 60 karena proofing butuh 4 channel baru. `settings.json` tetap v5, `session.json` tetap v6, `bookmarks.json` tetap v1, tidak ada naik schema baru, hanya tambah field di dalam v5.


> **Tagline:** *Markdown authoring dan publication-grade export, native di Windows dan Linux. Sekarang dengan signed auto-update, bilingual UI (ID/EN), system tray, multi-window detach, vector PDF, Notepad++ class Find/Replace, outline sync 3 arah, proofing grammar dan spell yang bisa dimatikan, bookmark dan tag heading, serta native context menu lengkap.*
> **Sub-tagline (README):** *Electron desktop app yang menulis, memformat, dan mengekspor Markdown ke PDF/DOCX dengan integrasi OS native: file association `.md`, recent files, save-in-place, native menu File, **multi-tab dokumen (drag-reorder, pin, context menu, session restore)**, **Find/Replace (Normal/Extended/Regex) + Find All in Tabs + Find in Files**, UI sinkronisasi cerdas (TOC sync 3 arah, Auto-scroll, Zoom, Paged/Continuous), **Native Context Menu lengkap (editor/preview/tab/outline)**, Full UI State Persistence, **signed auto-update via `electron-updater`, UI bilingual ID/EN (i18next), system tray, multi-window detach tab**, **outline bookmark dan tag**, dan **proofing grammar/spell offline dengan toggle**.*
> **Naming resmi:**
> - Repo: `docflow-studio-desktop`
> - Package: `@docflow/studio-desktop`
> - App ID: `id.docflow.studio`
> - Versi: **v1.7.0** (full v1.6 + D11 Proofing + D12 Outline Bookmark/Tag + D5 upgrade Outline Sync 3 arah + Context Menu lengkap)
> - Artifact: `DocFlowStudio-{version}-{arch}.{exe|AppImage|deb}`
> - Proses/container: `docflow-main` (main process), `docflow-renderer` (Chromium renderer sandboxed)
> - Path data (Win): `%APPDATA%\DocFlow Studio\`; (Linux) `~/.config/DocFlow Studio/`
> - Healthcheck: smoke-test e2e "launch + open 3 tabs + find/replace + save + toggle viewMode + context menu lengkap + outline sync 3 arah + toggle proofing + bookmark/tag + check update + switch locale + quit"
> - Endpoint renderer: `app://docflow/` (custom protocol) atau `file://.../index.html`
> - Update feed: `https://releases.docflow.app/updates/latest.yml` (stable) / `.../beta/latest.yml` (beta)

> **Asumsi:** `TIMELINE_HINT` kosong, dipilih **60 hari kerja** (sekitar 12 minggu) untuk full v1.7. v1.7 dibangun dari blueprint v1.6 utuh ditambah 4 paket fitur baru. `STACK_PREFERENCES` kosong, Electron + React + Vite + TypeScript. `EXTERNAL_INTEGRATIONS` = tidak ada (full offline; update feed opsional F2). `NON_GOALS_HINTS` = cloud sync, backend, AI/Gemini, mobile, macOS, store publishing (F3).

Dokumen ini adalah **perencanaan ulang dari awal untuk v1.7**, bukan patch tempelan di atas v1.6. Semua bab v1.6 dipertahankan strukturnya, dan 4 paket baru diintegrasikan ke setiap bab yang relevan: **(1) Outline Sync 3 arah** (editor, preview, panel outline), **(2) Proofing Grammar dan Spell offline dengan toggle enable/disable**, **(3) Bookmark dan Tag Heading di panel outline**, **(4) Native Context Menu lengkap** untuk editor, preview, tab, dan outline. Dibanding v1.6, v1.7 menambahkan **Domain D11 dan D12**, meng-upgrade **D5** dari TOC sync 2 arah menjadi scroll-spy 3 arah berbasis heading, dan meng-upgrade cross-cutting **Native Context Menu** dari 4 item menjadi menu lengkap per konteks. `session.json` naik ke **v6** (outline filter + proofing per tab), `settings.json` naik ke **v5** (proofing + outline + context menu prefs), file baru **`bookmarks.json` v1** (bookmark dan tag heading), dan IPC channel menjadi **56**. Cross-cutting concerns tetap: **Native Context Menu Lengkap**, **Resilient Toolbar (Overflow Scroll)**, **Full UI State Persistence**, **Proofing Offline**, **Proofing Bottom Dock**, **Mesin vs Panel Dipisah**, dan **React Hooks Discipline**.


---

## 0. Status Proyek — Checklist Done + Sisa Kerja Terakhir

### 0.1 Ringkasan eksekutif

- [x] **Fondasi v1.6 DONE:** Markdown editing (textarea), formatting + preview, export DOCX/PDF vektor + raster/HTML/MD, file integration (assoc, recent, save-in-place, watcher, recovery), multi-tab (drag, pin, session restore, close guard), Find/Replace + Find All in Tabs + Find in Files, signed auto-update, i18n ID/EN, tray, multi-window detach, PDF vektor, security inti, build signed Win/Linux. — ✅ DONE
- [x] **Kerangka v1.7 DONE sebagian:** D5/D11/D12 sudah dirancang di dokumen ini, `settings.json` v5 / `session.json` v6 / `bookmarks.json` v1 sudah dispesifikasikan, 60 channel IPC sudah didefinisikan, `ContextMenuService` skeleton 4 builder sudah ada. — ✅ DONE (spesifikasi)
- [ ] **S1 — Outline Sync 3 arah (D5 upgrade):** scroll-spy berbasis heading, bukan persentase. — ⏳ SISA
- [ ] **S2 — Proofing Grammar & Spell dengan toggle (D11 baru):** Opsi A — tetap textarea + spellcheck native + panel issue, tanpa inline squiggle grammar custom. — ⏳ SISA
- [ ] **S3 — Bookmark & Tag Heading di outline (D12 baru):** bookmark heading (bukan bookmark line Notepad++), tag, filter, anchor re-resolve. — ⏳ SISA
- [ ] **S4 — Context Menu Lengkap (native, 4 konteks):** editor lengkap + preview lengkap + tab (sudah cukup lengkap) + outline (baru). — ⏳ SISA

### 0.2 Keputusan yang sudah dikunci sebelum sisa dikerjakan

- [x] **Versi rilis: v1.7.0**, bukan tetap v1.6. Alasan: ada 2 domain baru (D11, D12) + upgrade D5 + naik schema (`settings.json` v4→v5, `session.json` v5→v6, baru `bookmarks.json` v1). — ✅ DONE (keputusan)
- [x] **Grammar: Opsi A dulu.** Tetap `<textarea>`. Toggle menghidupkan/mematikan spellcheck native + pengecekan grammar. Hasil tampil sebagai daftar di `ProofingPanel`, klik item lompat ke barisnya. **Tidak ada** underline grammar inline custom. Opsi B (editor contenteditable / CodeMirror) ditunda ke F3, jangan dicampur ke rilis yang sama. — ✅ DONE (keputusan)
- [x] **Bahasa proofing: ID + EN langsung**, dipilih via `auto | id | en`. Aturan ID dan EN terpisah di `grammarRules.ts`. — ✅ DONE (keputusan)
- [x] **Bookmark disimpan per `filePath` + anchor heading** (`headingSlug + headingText + lineNumber`), bukan hanya `lineNumber`. Saat load / setelah edit besar, re-resolve: cari slug dulu, lalu teks heading terdekat, kalau tetap tidak ketemu tandai `isStale=true`, jangan hapus diam-diam. Dokumen Untitled pakai `tabId` sementara sampai disimpan. — ✅ DONE (keputusan)
- [x] **Tag: bebas (free-form), bukan preset.** Perlu UI tambah / hapus / rename tag. Satu heading bisa punya banyak tag (maks 20 per heading, maks 100 tag per file). — ✅ DONE (keputusan)
- [x] **Context menu: tetap native Electron `Menu`.** Custom HTML context menu tetap ditolak (§3). Menu outline juga native. — ✅ DONE (keputusan)
- [x] **Proofing: offline penuh, tanpa cloud, tanpa AI/Gemini.** Satu-satunya network tetap hanya update feed. Engine tidak boleh mengirim isi dokumen keluar, tidak log isi Markdown, suggestion di-escape sebelum render. — ✅ DONE (keputusan)

### 0.3 Peta SISA per bab (biar tidak ada yang kelewat)

| Bab | Status | Yang SISA |
| :--- | :--- | :--- |
| §1 Domain | ⏳ Sebagian | D5 upgrade 3 arah, D11, D12 |
| §2 Identitas | ⏳ Sebagian | `bookmarks.json` v1, key locale proofing/outline/contextMenu |
| §3 Ruang lingkup | ⏳ Sebagian | Pindah bookmark/tag heading ke in-scope, tambah Proofing offline |
| §4 Prinsip | ⏳ Sebagian | Scroll-spy anti feedback loop, proofing isolation, bookmark anchor re-resolve |
| §5 Arsitektur | ⏳ Sebagian | `ProofingService`, `OutlineBookmarkService`, `ProofingPanel`, `useOutlineSync`, `useProofing`, `useOutlineBookmarks` |
| §6 Kontrak | ⏳ Sebagian | Batas proofing (200 issue, debounce 500ms, timeout 1000ms), outline (5000 heading), bookmark/tag |
| §7 Stack | ⏳ Sebagian | Baris proofing spell + grammar rule engine |
| §8 Struktur repo | ⏳ Sebagian | File proofing / bookmark / outline-sync / context-menu builder + test barunya |
| §9 Env + schema | ⏳ Sebagian | Env proofing + outline, migrasi settings v4→v5, session v5→v6, `bookmarks.json` v1 |
| §10 State | ⏳ Sebagian | `ProofingSettings/Issue/State`, `OutlineItem.isBookmarked/tags`, `OutlineBookmark/Tag/State`, `activeHeadingId`, `outlineFollowMode` |
| §11 Pipeline | ⏳ Sebagian | Revisi §11.6, baru §11.10 Outline Sync, §11.11 Proofing, §11.12 Bookmark/Tag |
| §12 IPC | ⏳ Sebagian | Perluas payload `app:showContextMenu` + tipe `outline`, tambah `proofing:*` (2) + `outline:*` (2) |
| §13 Flows | ⏳ Sebagian | Revisi §13.3 + §13.5 + §13.9, baru §13.24 Proofing, §13.25 Bookmark/Tag, §13.26 Outline Context Menu, §13.27 Editor State |
| §14 UI | ⏳ Sebagian | `TableOfContents` interaktif, `DocumentViewer.onScroll` + ref heading, `ProofingPanel`, `OutlineTagFilter`, toggle proofing/follow di toolbar + StatusBar |
| §15 Security | ⏳ Sebagian | Sanitasi tag, escape suggestion, proofing offline, `canPaste` cek di main, bookmark `filePath` traversal |
| §16 Build | ⏳ Sebagian | `verify-build.ts` sanity proofing/outline |
| §17 Testing | ⏳ Sebagian | Semua `[ ]` di §17 adalah SISA (lihat §17) |
| §18 Timeline | ⏳ Sebagian | D19–D21, D22–D24, D44–D48, D49–D52, D53–D55 (e2e 4 paket), D58–D59 (bugfix 4 paket) |
| §19 DoD | ⏳ Sebagian | Semua `[ ]` di §19 adalah SISA (lihat §19) |
| §20 Roadmap | ⏳ Sebagian | F1 belum DONE sampai 4 paket lulus. Bookmark line Notepad++ tetap F2, bedakan dari bookmark heading D12 |

### 0.4 Urutan pengerjaan sisa yang paling aman

- [ ] **1. S4 — Context menu lengkap dulu.** Paling murah, tidak mengubah schema. Perluas payload + 4 builder + menu outline + disabled state + i18n label baru. Estimasi 2–3 hari. — ⏳ SISA
- [ ] **2. S1 — Outline 3-way sync.** Ubah `useScrollSync` + `useOutlineSync` + `TableOfContents` + `DocumentViewer.onScroll`. Belum tentu mengubah schema kalau filter belum disimpan. Estimasi 3–4 hari. — ⏳ SISA
- [ ] **3. S3 — Bookmark / tag outline.** Butuh schema + persist `bookmarks.json` + re-resolve + filter + UI outline interaktif. Estimasi 3–4 hari. — ⏳ SISA
- [ ] **4. S2 — Grammar terakhir.** Paling berisiko dari sisi performa + arsitektur editor. Opsi A saja. Estimasi 5–7 hari. — ⏳ SISA
- [ ] **5. Gerbang rilis:** jalankan §17 + §19 sampai semua `[ ]` habis, lalu beta signed v1.7.0 + USER_GUIDE bab baru. — ⏳ SISA

> **Estimasi total:** baseline v1.6 sudah DONE. Tambahan 4 paket = **13–18 hari kerja** dari titik ini. Total perencanaan v1.7 tetap **60 hari kerja** di §18 (sudah mencakup 4 paket). Angka 57–62 hari di analisis awal adalah rentang yang sama dengan pembulatan berbeda, bukan penambahan baru.

### 0.3 Revisi 2: 3 keputusan yang mengunci semua bab (25 Nov 2026)

Keputusan ini mengikat. Semua bab di bawah sudah ditulis ulang agar tidak bertabrakan dengan keputusan ini.

**K1. Mesin proofing dipisah dari panel proofing.**
- Matikan mesin: `proofing.enabled = false` menghentikan cek, membersihkan issue, mematikan timer. Ini mematikan grammar dan spell sekaligus.
- Matikan grammar saja: `proofing.grammarEnabled = false` hanya mematikan rule engine grammar. Spellcheck native tetap jalan.
- Matikan spell saja: `proofing.spellEnabled = false` hanya mematikan spellcheck native. Grammar tetap jalan. Di dokumen ini nama field di settings adalah `spellcheckEnabled`, alias `spellEnabled` di IPC dan UI merujuk ke field yang sama.
- Sembunyikan panel: `proofing.panelVisible = false` hanya menyembunyikan Bottom Dock tab Proofing. Mesin tetap jalan di latar, issue tetap dihitung, StatusBar tetap tampil jumlah issue. Tombol X di header panel hanya menyembunyikan panel, tidak mematikan mesin.
- Collapse panel: panel tetap tampil sebagai header dock setinggi 32, isi disembunyikan. Beda dengan sembunyikan total.
- Tidak ada lagi 1 toggle yang mematikan semua tanpa pilihan. Tidak ada lagi panel yang hilang dan tidak bisa dihidupkan lagi dari tempatnya sendiri.

**K2. Proofing viewer wajib di bawah, bukan di samping.**
- Layout: Toolbar, TabBar, lalu baris tengah (Outline kiri, Editor tengah, Viewer kanan), lalu Bottom Dock selebar penuh, lalu StatusBar.
- Bottom Dock berisi 3 tab: Proofing, Find Results, Find in Files. Hanya 1 tab tampil pada satu waktu. Tidak ada 3 panel bertumpuk vertikal.
- Tinggi default 200, minimum 120, maksimum 400, resizable dengan splitter, persist di `proofing.panelHeight`.
- Bottom Dock tetap di bawah di 3 viewMode: Editor Only, Split, Preview Only.
- Dilarang menaruh `ProofingPanel` sebagai kolom kanan. Dilarang menaruhnya sebagai sibling sebelum `DocumentViewer` tanpa container layout.

**K3. Outline wajib bisa diklik penuh dan klik wajib ensureVisible.**
- Tiap baris outline punya: teks heading yang bisa diklik untuk lompat, tombol bookmark 24x24 yang bisa diklik, chip tag yang bisa diklik untuk filter.
- Tombol bookmark selalu tampil kalau sudah di-bookmark, tampil saat hover atau fokus keyboard kalau belum.
- Chip tag klik = filter outline ke tag itu. Klik lagi = kembali ke Semua.
- Klik heading di outline wajib: set `activeHeadingId`, scroll editor ke lineNumber, scroll preview ke elementId, dan scroll outline sendiri ke item yang diklik dengan `scrollIntoView({block: 'nearest'})`, terlepas dari `followMode`. `followMode` hanya mengatur auto-scroll dari scroll editor atau preview, bukan dari klik outline.
- Aturan lama yang melarang auto-scroll saat sumber adalah `outline-click` dihapus. Aturan itu yang membuat klik sub-outline tidak menggerakkan outline.

**Konsekuensi angka:**
- IPC: 56 ke 60. Tambah `proofing:setGrammarEnabled`, `proofing:setSpellEnabled`, `proofing:setLanguage`, `proofing:setPanelVisible`.
- `ProofingSettings` tambah 2 field: `panelVisible`, `panelHeight`.
- `UIState` tambah 3 field: `isProofingPanelVisible`, `proofingPanelHeight`, `bottomDockActiveTab`.
- Tidak ada naik schema baru. `settings.json` tetap v5, `session.json` tetap v6.


---

## 1. Analisis Sintesis Domain

### 1.1 Dua belas domain fungsional + satu disiplin lintas-cutting

| # | Domain | Inti | Keputusan v1.7 |
| :-- | :--- | :--- | :--- |
| D1 | Markdown Editing | buffer teks source-of-truth | `<textarea>` + `tabStore` + **Native Context Menu lengkap** + **Proofing Panel** |
| D2 | Document Formatting dan Preview | tema, page, margin, header/footer | `documentStore` settings + `DocumentViewer` + **Preview Context Menu** + **scroll-spy heading** |
| D3 | Multi-format Export | DOCX/PDF/DOC/HTML/MD + code script + **PDF vektor** | `docExport`/`pdfExport` (jsPDF raster + **`pdf-lib` vektor**) + `file:saveBinary` |
| D4 | Desktop File Integration | assoc, recent, save-in-place, watcher, recovery | `FileService` + `FileProvider` + **60 IPC channels** |
| D5 | Advanced UI/UX State Sync | **Outline sync 3 arah**, auto-scroll, zoom, paged, copy MD, **overflow scroll**, **full state persistence** | `uiStore` + `useScrollSync` + `useOutlineSync` + `FormattingToolbar` + `useUiStatePersistence` |
| D6 | Multi-Document Tabs | multi file, drag, **pin visual**, session restore, close guard | `tabStore` + `TabBar` + `useTabManager` + `useTabPersistence` |
| D7 | Search dan Replace | Find/Replace + Find All in Tabs + Find in Files (normal/extended/**extended-unicode**/regex) | `searchStore` + `FindReplaceBar` + `FileSearchService` |
| D8 | Auto-Update dan Signed Distribution | signed build, in-app update banner, staged rollout, channel switch | `UpdateService` (electron-updater) + Authenticode/GPG signing + `latest.yml` |
| D9 | Internationalization (i18n) | UI ID/EN, locale-aware formatting, live switch | `I18nService` + `i18next` + `react-i18next` + `locales/{en,id}/` |
| D10 | Desktop Shell (Tray + Multi-Window) | tray icon, minimize-to-tray, detach tab, tab transfer | `TrayService` + `WindowManager` + session v6 multi-window |
| **D11** | **Proofing: Grammar dan Spell (offline)** | **spellcheck native + rule engine grammar lokal, toggle enable/disable, panel issue** | **`ProofingService` + `proofingStore` + `useProofing` + `ProofingPanel` + `grammarRules`** |
| **D12** | **Outline Bookmark dan Tag** | **bookmark heading, tag heading, filter outline, anchor re-resolve** | **`OutlineBookmarkService` + `outlineStore` + `bookmarks.json` v1 + `TableOfContents`** |
| **X1** | **React State Discipline** | hooks di top-level, tidak kondisional | **Audit dan regression test** (lihat §4.1, §14, §17.2, §19) |

### 1.2 Kesamaan (common ground)

| Aspek | D1 | D2 | D3 | D4 | D5 | D6 | D7 | D8 | D9 | D10 | D11 | D12 | Keputusan v1.7 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Input utama | Teks MD | Teks MD | Teks render | File `.md` | Interaksi UI | Pilih tab | Query + options | Tag/channel rilis | Pilihan locale | Drag/klik tray | Teks MD + toggle | Klik bookmark/tag | Single source of truth: buffer di `tabStore` |
| State persisten | Buffer | Settings tema | File output | Path file | UI State | Urutan tab + active tab | Find history | Update channel + last check | Locale | Tray bounds (auto) | Proofing settings | Bookmark/tag per file | `tabStore` + `uiStore` + `searchStore` + `proofingStore` + `outlineStore` + `settings.json` (v5) + `session.json` (v6) + `bookmarks.json` (v1) |
| Trigger user | Ketik/paste | Pilih tema | Klik export | Ctrl+S / dbl-click | Klik TOC / scroll / toggle | Klik tab / Ctrl+Tab | Ctrl+F / Ctrl+Shift+F | Cek update manual/otomatis | Ganti bahasa | Klik tray / drag tab keluar | Toggle proofing / klik issue | Klik bookmark / filter tag | `useTabSession` + `useFindReplace` + `useI18n` + `useUpdate` + `useProofing` + `useOutlineBookmarks` |
| Error model | Parse | Render | Export | FS / permission | DOM mismatch | Duplicate path / max tabs | Regex/glob invalid | Signature invalid / feed unreachable | Missing key | Tray unavailable | Rule timeout / kamus hilang | Anchor stale / tag invalid | `AppError` taxonomy + toast |
| Cross-platform | Browser | Browser | Browser | OS-specific | Browser | Browser | Main (FS) + renderer (regex) | Win + Linux (signing berbeda) | Browser | OS-specific | Browser + native spellcheck | Browser + FS | Electron abstraction (`FileProvider`, `IUpdateProvider`, `IProofingProvider`) |

### 1.3 Perbedaan yang dijembatani

| Aspek | Domain A | Domain B | Jembatan |
| :--- | :--- | :--- | :--- |
| Sumber kebenaran | State React | Disk file | `tabStore` + `savedContent` + invariant `dirty` per tab |
| Waktu simpan | - | Explicit Save | Menu File, Save, Ctrl+S + autosave draft 5s |
| Navigasi file | Paste/upload | Double-click `.md` | `OpenFileRouter` + dedup by path |
| Identitas dokumen | "Untitled-N" | Path absolut | `filePath: string \| null` per tab + `tab.id` (uuid) |
| State UI | Volatile | Persisten | `uiStore` ke debounce 500ms ke `settings:set` |
| Idempotensi tulis | N/A | Re-save sama | Atomic write `.tmp` ke rename ke fsync |
| Konflik eksternal | N/A | File diubah editor lain | `diskMtime` compare + watcher debounce 250ms per tab |
| DOM sync | Ref editor | Ref preview | `useScrollSync` + `useOutlineSync`, mapping `lineNumber` ke `elementId` ke `outlineItemId`, fail-safe |
| OS native context | Web default | Custom menu | IPC `app:showContextMenu` ke Main Menu API (editor/preview/tab/outline) |
| Layout responsif | Toolbar terpotong | Scrollable | `overflow-x: auto` + `mask-image` (toolbar dan tab bar) |
| **Update binary** | **Build lokal** | **Build dari feed** | **`IUpdateProvider` abstraksi; `electron-updater` default; signature verify wajib** |
| **Bahasa UI** | **String hard-coded ID** | **Locale pengguna** | **`I18nService` + externalized JSON; fallback `en` jika key hilang** |
| **Window topology** | **Single window** | **Multi-window + detached tab** | **`WindowManager` + `session.windows[]` v6; tab transfer via main process** |
| **Pencarian** | Find lokal | Find lintas file | `searchStore` + `FileSearchService` |
| **Proofing** | **Ketik bebas** | **Cek ejaan/grammar** | **Debounce + rule engine lokal, hasil derivatif tidak dipersist sebagai sumber kebenaran** |
| **Bookmark heading** | **Nomor baris rapuh** | **Heading yang bisa bergeser** | **Anchor `slug + headingText + lineNumber`, re-resolve saat load dan saat edit** |
| **Hooks integrity** | - | - | Top-level only; akses store via `useXxx()` top-level |

### 1.4 Strategi unifikasi

1. **Satu renderer SPA** dengan sandbox penuh (`nodeIntegration:false`, `contextIsolation:true`, `sandbox:true`), dipanggil dari beberapa `BrowserWindow` (multi-window) yang berbagi main process state.
2. **Pemisahan state**: `tabStore` (dokumen/tab), `uiStore` (zoom, paged, viewMode, locale view, outline sync), `searchStore` (find), `updateStore` (status update), `proofingStore` (issue proofing per tab), `outlineStore` (bookmark, tag, filter outline). Persistensi lewat `settings:set` / `session:save` / `outline:save` (debounce).
3. **IPC tervalidasi zod**, semua file/session/recent/settings/context-menu/find/**update**/**i18n**/**tray**/**window**/**proofing**/**outline** lewat `window.docflow.*` (**60 channel**).
4. **Sinkronisasi DOM presisi**, `useScrollSync` + `useOutlineSync` per tab aktif, fail-safe, anti feedback loop dengan scroll source lock.
5. **Hooks discipline**, semua `useUIStore()`, `useTabStore()`, `useSearchStore()`, `useUpdateStore()`, `useTabSession()`, `useScrollSync()`, `useOutlineSync()`, `useContextMenu()`, `useFindReplace()`, `useI18n()`, `useUpdate()`, `useProofing()`, `useOutlineBookmarks()` dipanggil di **top-level** komponen.
6. **Build matrix CI** Windows + Linux publish artifact **signed** + `latest.yml` + `SHA256SUMS` per channel (`stable`, `beta`).


### ✅ Checklist Done — §1 Analisis Sintesis Domain

- [x] D1 Markdown Editing (textarea + `tabStore`) jalan, termasuk kerangka context menu + ProofingPanel di spesifikasi. — ✅ DONE
- [x] D2 Formatting + Preview jalan, kerangka preview context menu + scroll-spy di spesifikasi. — ✅ DONE
- [x] D3 Export DOCX/PDF vektor + raster/HTML/MD jalan. — ✅ DONE
- [x] D4 File integration (assoc, recent, save-in-place, watcher, recovery) jalan. — ✅ DONE
- [ ] D5 Upgrade ke **3-way outline sync** (editor ↔ preview ↔ panel outline, berbasis `lineNumber ↔ elementId`, bukan persentase). — ⏳ SISA (S1)
- [x] D6 Multi-tab (drag, pin, session restore, close guard) jalan. — ✅ DONE
- [x] D7 Find/Replace + Find All in Tabs + Find in Files (normal/extended/regex/extended-unicode) jalan. — ✅ DONE
- [x] D8 Auto-update signed + staged rollout jalan. — ✅ DONE
- [x] D9 i18n ID/EN inti jalan (switch live, fallback `en`, persist locale). — ✅ DONE
- [x] D10 Tray + multi-window detach jalan. — ✅ DONE
- [ ] D11 Proofing Grammar & Spell offline (Opsi A: textarea + spellcheck native + panel issue). — ⏳ SISA (S2)
- [ ] D12 Outline Bookmark & Tag (bookmark heading + tag + filter + re-resolve). — ⏳ SISA (S3)
- [x] X1 React Hooks Discipline untuk fitur inti jalan (top-level hooks, ESLint error). — ✅ DONE
- [ ] X1 untuk fitur baru: hook proofing / outline filter harus top-level juga saat S1–S3 dikerjakan (lihat §17.2). — ⏳ SISA
- [x] §1.2 / §1.3 / §1.4: tabel kesamaan, perbedaan, strategi unifikasi sudah memasukkan proofing + bookmark + context menu outline sebagai keputusan. — ✅ DONE (spesifikasi)

> Cara cek: buka §1.1, D5/D11/D12 adalah satu-satunya baris yang belum bisa didemokan end-to-end. Sisanya sudah jalan di build v1.6.


---

## 2. Identitas dan Naming

| Item | Nilai |
| :--- | :--- |
| Repo | `github.com/<org>/docflow-studio-desktop` |
| Package | `@docflow/studio-desktop` |
| App ID | `id.docflow.studio` |
| Versi rilis | `1.7.0` |
| Executable | `docflow-studio` (Linux), `DocFlow Studio.exe` (Win) |
| Artifact | `DocFlowStudio-{version}-{arch}.{exe\|AppImage\|deb}` |
| Main process | `docflow-main` |
| Renderer sandbox | `docflow-renderer` |
| Path data (Win) | `%APPDATA%\DocFlow Studio\` |
| Path data (Linux) | `~/.config/DocFlow Studio/` |
| Log | `{userData}/logs/main-{date}.log` |
| Session | `{userData}/session.json` **(schemaVersion 6)** |
| Settings | `{userData}/settings.json` **(schemaVersion 5)** |
| Recent | `{userData}/recent.json` |
| Bookmarks | `{userData}/bookmarks.json` **(schemaVersion 1, BARU v1.7)** |
| Cache | `{userData}/cache/` |
| Update feed | `https://releases.docflow.app/updates/{channel}/latest.yml` |
| Code signing (Win) | Authenticode (EV cert opsional; self-signed F1 fallback) |
| Code signing (Linux) | GPG detached signature `*.AppImage.sig` + `SHA256SUMS.gpg` |
| Custom protocol | `app://docflow/` |
| Association | `.md`, `.markdown`, `.txt` ke `text/markdown`, `text/plain` |
| Tray icon | `build/tray-16.png`, `build/tray-32.png` (monochrome + colored variants) |
| Locales | `src/locales/{en,id}/{common,editor,find,tabs,update,tray,errors,proofing,outline,contextMenu}.json` |


### ✅ Checklist Done — §2 Identitas dan Naming

- [x] Repo, package, App ID, artifact, proses `docflow-main` / `docflow-renderer`, path data Win/Linux, healthcheck dasar jalan. — ✅ DONE
- [x] Versi dikunci **v1.7.0** (bukan tetap v1.6). — ✅ DONE (keputusan, lihat §0.2)
- [x] `session.json` schema v6 + `settings.json` schema v5 sudah dispesifikasikan (migrasi + gate). — ✅ DONE (spesifikasi)
- [ ] `bookmarks.json` v1 benar-benar terbuat + terbaca + atomic write di runtime. — ⏳ SISA (S3)
- [ ] File locale `proofing.json` / `outline.json` / `contextMenu.json` (EN + ID) lengkap + missing-keys = 0. — ⏳ SISA (S2 + S3 + S4)
- [x] Update feed, signing, custom protocol, file association, tray icon, locale list inti jalan. — ✅ DONE


---

## 3. Ruang Lingkup

### In scope (full v1.7)

**Authoring dan formatting (D1-D2)**, tidak berubah dari v1.6 kecuali penambahan di bawah
- Editor split-view + preview terformat; 5 tema, 3 paper tone, A4/Letter, margin, header/footer, nomor halaman.
- TOC otomatis, statistik dokumen, paged vs continuous.
- **Native Context Menu lengkap**: editor, preview, tab, outline. Lihat §11.6 dan §13.9 untuk spesifikasi per konteks.
- **Proofing**: spellcheck native + grammar rule engine lokal, 3 toggle terpisah (master, grammar, spell) + bahasa + panelVisible, panel issue di Bottom Dock di bawah, klik issue lompat ke baris. Tombol X hanya sembunyikan panel, bukan matikan mesin.

**Multi-Document Tabs (D6)**, upgrade v1.6 dipertahankan
- **Tab Pinning visual**: ikon pin muncul pada tab pinned; pinned tab **dipaksa di urutan kiri**, tidak dapat di-drag melewati tab non-pinned; **Ctrl+W** pada pinned tab ke konfirmasi; "Close Others"/"Close to Right" melewati pinned tab.
- Shortcut `Ctrl+Shift+P` ke toggle pin tab aktif.
- Sisanya = v1.6: buka multi, drag-reorder, session restore, close guard, overflow scroll, duplicate-path ke fokus tab, `MAX_TABS=30`.

**Search dan Replace (D7)**, upgrade v1.6 dipertahankan
- **Extended mode penuh**: `\n`, `\t`, `\r`, `\xNN` (byte), **`\x{...}` / `\u{...}` / `\U{...}`** (Unicode code point, mis. `\x{1F600}`), `\0`.
- Regex engine tetap JavaScript `RegExp`; perbedaan PCRE didokumentasikan di USER_GUIDE.
- Sisanya = v1.6: Find bar non-modal, Find All in Tabs, Find in Files, Replace in Files (dry-run), history 20.

**Export (D3)**, upgrade v1.6 dipertahankan
- **PDF vektor (default)** via `pdf-lib`, teks selectable, ukuran sekitar 5x lebih kecil.
- **PDF raster (fallback)** via `jsPDF`, untuk dokumen dengan layout kompleks / font yang tidak didukung.
- ExportModal: pilihan "PDF, Vector (selectable text)" vs "PDF, Raster (print quality)".
- DOCX/Word-HTML/Direct-HTML/Markdown + code script tetap.

**Desktop integration (D4)**, tidak berubah dari v1.6
- Save-in-place, Save As, file association, native menu File, recent files, dirty tracking + unsaved guard, autosave draft 5s, watcher, recovery.

**UI/UX sync (D5)**, **upgrade besar v1.7**
- FormattingToolbar lengkap + overflow scroll; zoom 85-200% (preset Fit/Reset); **outline sync 3 arah**; auto-scroll; full UI state persistence.
- **Outline Sync 3 arah**: (1) editor scroll ke preview, (2) preview scroll ke editor, (3) editor/preview scroll ke panel outline dengan highlight + auto-scroll outline ke item aktif. Klik outline tetap scroll editor + preview, plus wajib ensureVisible ke item yang diklik di outline sendiri, terlepas dari followMode.
- **Outline follow mode**: `off`, `highlight`, `highlight+scroll`. Default `highlight+scroll`.
- **Anti feedback loop**: scroll programatik tidak memicu scroll balik.
- **Heading-anchored sync**: pemetaan `lineNumber` ke `elementId` ke `outlineItemId`, bukan hanya persentase scroll. Persentase hanya fallback kalau heading tidak ditemukan.

**Auto-Update dan Signed Distribution (D8)**, BARU di v1.6, dipertahankan
- **Signed release**: Authenticode (Win), GPG (Linux), checksum `.sha256` per file.
- **`electron-updater`**: check otomatis saat launch (delay 30s) + manual (Help, Check for Updates).
- **Update channel**: `stable` (default) dan `beta` (opt-in di Settings).
- **In-app banner**: "Update vX.Y.Z available, Restart to Update / Later / Skip this version".
- **Staged rollout**: `latest.yml` mendukung `stagingPercentage` (10% ke 50% ke 100%).
- **Signature verification wajib** sebelum apply; invalid ke tampilkan error + log.
- **Offline mode**: jika feed unreachable, tidak error, retry next launch.
- **Update log** terpisah di `{userData}/logs/update-{date}.log`.

**Internationalization (D9)**, BARU di v1.6, dipertahankan + perluasan v1.7
- **UI bilingual ID/EN**, live switch dari menu **View, Language** atau Settings.
- **Externalized strings** di `src/locales/{en,id}/*.json`; key lengkap untuk semua UI, termasuk **proofing, outline, bookmark, tag, context menu**.
- **Fallback `en`** jika key hilang; CI check `i18n:missing-keys`.
- **Locale-aware formatting** untuk tanggal, angka, ukuran file (via `Intl.*`).
- **Persist locale** di `settings.json` ke `locale: "id" | "en" | "auto"` (`auto` = `app.getLocale()` + fallback ke `en`).
- **Native menu** juga diterjemahkan via `Menu.buildFromTemplate` dengan label dari `I18nService`.

**Desktop Shell (D10)**, BARU di v1.6, dipertahankan
- **System Tray**: ikon tray menampilkan status (idle/update available). Klik kiri: toggle window visibility. Klik kanan: menu native (Show Window, New Tab, Recent Files, Check for Updates, Quit). **Minimize-to-tray**: Settings toggle (default: off). **Startup with system**: opsional F2; di v1.7 hanya toggle tidak aktif (placeholder).
- **Multi-Window**: **Detach tab ke window baru**: drag tab keluar dari tab bar ke window baru; atau menu tab ke "Move to New Window". **Tab transfer antar window**: drag tab ke window lain (jika ada). **Session v6** menyimpan state per window (bounds, tabs, activeTabId) + outline filter. **Restore semua window saat launch**. **`MAX_WINDOWS=5`** anti-DoS. Window baru selalu mewarisi locale + theme + settings yang sama (main process broadcast `settings:changed`).

**Proofing Grammar dan Spell (D11)**, **BARU v1.7**
- **Offline penuh**: tanpa network, tanpa AI, tanpa cloud. Satu-satunya network tetap hanya update feed.
- **Spellcheck**: memakai spellchecker native Electron/Chromium, bahasa mengikuti `proofing.language` atau locale.
- **Grammar**: rule engine lokal di renderer/main, aturan ID dan EN terpisah, bisa dimatikan total.
- **Toggle**: global di Settings + cepat di Toolbar/StatusBar/menu Edit/context menu editor. Toggle OFF menghentikan pengecekan dan membersihkan daftar issue.
- **Panel Proofing**: daftar issue per tab aktif, klik issue lompat ke baris dan sorot range. Tidak ada inline squiggle grammar custom di textarea, karena textarea tidak bisa render dekorasi inline. Squiggle ejaan native tetap diizinkan.
- **Debounce**: cek 500ms setelah berhenti ketik, hanya tab aktif, dibatasi jumlah issue.
- **Bahasa**: `auto` mengikuti locale, atau paksa `id` / `en`.

**Outline Bookmark dan Tag (D12)**, **BARU v1.7**
- **Bookmark heading**: toggle bookmark per heading dari tombol bookmark 24x24 di tiap baris outline, dari context menu outline, atau dari context menu editor (heading terdekat). Ikon bookmark bisa diklik langsung di baris outline.
- **Tag heading**: satu heading bisa punya banyak tag. Tag punya label dan warna. Chip tag di tiap baris outline bisa diklik untuk filter. Tambah/hapus/rename tag dari outline dan context menu outline.
- **Filter outline**: Semua, Bookmarked saja, atau per tag. Filter tampil di atas panel outline + di StatusBar kalau aktif.
- **Anchor re-resolve**: bookmark disimpan sebagai `headingSlug + headingText + lineNumber`. Saat load atau setelah edit, cari slug dulu, lalu teks heading terdekat. Kalau tidak ketemu, tandai stale, jangan hapus diam-diam.
- **Persist**: bookmark dan definisi tag di `bookmarks.json` v1, keyed by `filePath`. Dokumen tanpa path (Untitled) memakai `tabId` sementara sampai disimpan.
- **Bukan bookmark line**: bookmark line ala Notepad++ tetap out-of-scope di v1.7, lihat bawah.

**State discipline (X1)**, tidak berubah
- Semua store hook dipanggil di top-level; regression test toggle viewMode x 5 **dan** tab x 5 **dan** i18n switch x 3 **dan** proofing toggle x 3 **dan** outline filter x 3.

### Out of scope / prasyarat eksternal
- Store publishing (MSIX, Flathub), **F3**.
- Cloud sync, akun, backend, database server.
- AI/Gemini, dihapus total. Proofing v1.7 adalah rule-based, bukan AI.
- macOS target, **F4**.
- Markdown WYSIWYG inline editing (tetap textarea).
- Custom HTML context menu (tetap native). Context menu v1.7 tetap Electron `Menu`.
- **Notepad++ Find in Projects**, diganti Find in Files.
- **Notepad++ Mark (bookmark line)**, **tetap out-of-scope v1.7**, dibedakan dari bookmark heading D12.
- **Notepad++ Transparency**, tidak diadopsi.
- **PDF vektor untuk tabel/kompleks**, fallback otomatis ke raster.
- **Plugin system**, **F5**.
- **WebDAV sync**, **F5**.
- **Telemetry opt-in**, **F3**.
- **Startup with system auto-enable**, **F2** (v1.7 hanya toggle placeholder).
- **Grammar inline squiggle custom di textarea**, out-of-scope karena keterbatasan textarea. Diganti panel issue + spellcheck native.
- **Grammar check via API online / LanguageTool server eksternal**, ditolak karena prinsip offline.


### ✅ Checklist Done — §3 Ruang Lingkup

- [x] Authoring + formatting (5 tema, paper, margin, header/footer, TOC, statistik, paged/continuous) jalan. — ✅ DONE
- [x] Multi-tab, Find/Replace, Export (PDF vektor default + raster fallback), Desktop integration jalan. — ✅ DONE
- [x] Auto-update signed, i18n ID/EN inti, tray + multi-window jalan. — ✅ DONE
- [ ] **Pindah bookmark heading + tag outline dari out-of-scope ke in-scope (D12).** Sisa bookmark line ala Notepad++ tetap out-of-scope / F2, jangan disamakan. — ⏳ SISA (S3)
- [ ] **Proofing offline (D11) masuk in-scope dengan batas tegas:** offline, tanpa cloud, tanpa AI/Gemini, tanpa API online. Panel issue + toggle, tanpa inline squiggle grammar custom. — ⏳ SISA (S2)
- [ ] **Outline sync 3 arah masuk in-scope sebagai upgrade D5** (bukan hanya TOC sync 2 arah proporsional). — ⏳ SISA (S1)
- [ ] **Context menu lengkap masuk in-scope:** editor lengkap + preview lengkap + tab + outline, tetap native. — ⏳ SISA (S4)
- [x] Out-of-scope lain tetap ditolak: store publishing, cloud sync, AI, macOS, WYSIWYG inline, custom HTML context menu, plugin, WebDAV, telemetry, grammar via API online. — ✅ DONE (keputusan)

> Bukti kontradiksi lama sudah dibereskan di revisi ini: §3 + §20 tidak lagi menyebut bookmark heading sebagai F2/F3. Yang F2 hanya bookmark line.


---

## 4. Prinsip Desain

| Prinsip | Implementasi |
| :--- | :--- |
| **Renderer sandboxed** | `contextIsolation: true`, `nodeIntegration: false`, `sandbox: true`, `webSecurity: true`. |
| **IPC tervalidasi** | Setiap `ipcMain.handle` zod-parse; invalid ke `AppError('IPC_INVALID')`. |
| **Single source of truth** | Buffer per tab di `tabStore`; UI di `uiStore`; Find di `searchStore`; Update di `updateStore`; Proofing issue di `proofingStore`; Bookmark/tag di `outlineStore` + `bookmarks.json`. |
| **UI State Isolation** | Zoom/Paged/Auto-scroll/TOC-sync/ViewMode/Locale/Outline follow hanya `uiStore`; persist debounce 500ms. |
| **Find State Isolation** | Query/options/hasil hanya `searchStore`. |
| **Tab State Isolation** | `tabs[]` + `activeTabId` per window; persist debounce 500ms ke `session:save`. |
| **Update State Isolation** | Status update hanya `updateStore`; main process memegang `electron-updater` instance. |
| **Proofing Isolation** | Issue proofing adalah derivatif dari buffer, bukan sumber kebenaran. Toggle OFF ke clear issue. Tidak pernah persist issue ke disk. |
| **Outline Anchor Isolation** | Bookmark keyed by filePath + slug, bukan hanya lineNumber. Re-resolve saat load. |
| **Atomic write** | `.tmp` ke `rename` ke `fsync(dir)` untuk semua tulis disk, termasuk `bookmarks.json`. |
| **Fail-fast config** | Env var wajib divalidasi di `main.ts` boot; invalid ke `app.exit(1)`. |
| **No network (runtime)** | CSP `default-src 'self'; connect-src 'self'`. `shell.openExternal` whitelist. **Pengecualian tunggal: HTTPS update feed** (`connect-src 'self' https://releases.docflow.app`). Proofing tidak boleh network. |
| **Dirty invariant per tab** | `tab.dirty === (tab.fileContent !== tab.savedContent)`. |
| **Recovery-first** | Autosave draft 5s ke `session.json`; crash ke prompt restore per tab. |
| **Path normalization** | `path.resolve` + `startsWith(userHome)`; tolak path traversal. |
| **Sinkronisasi presisi** | `useScrollSync` + `useOutlineSync`: `lineNumber` ke `elementId` ke `outlineItemId`; fail-safe; scroll source lock anti feedback loop. |
| **Hooks top-level only** | Semua hook React dipanggil di top-level komponen. Lihat §4.1. |
| **Native OS Integration** | Context menu (editor/preview/tab/outline), tray menu ke Electron `Menu` API. |
| **Resilient Layout** | Toolbar **dan** tab bar **dan** panel outline wajib `overflow-x/y: auto` + `mask-image` bila perlu. Outline panel wajib bisa scroll sendiri ke item aktif. |
| **Regex safety** | Regex input `try/catch`; invalid ke toast; timeout 5s/pattern/file di `FileSearchService`. |
| **Proofing safety** | Rule engine timeout per dokumen, cap issue, debounce, tidak blok ketikan. |
| **Update safety** | Signature verify wajib sebelum apply; invalid ke tolak + log. |
| **i18n completeness** | Semua string user-facing di JSON; fallback `en`; CI check missing keys. Termasuk proofing, outline, bookmark, tag, context menu. |
| **Cross-platform parity** | Semua fitur identik Win dan Linux; perbedaan hanya path separator, dialog native, dan signing mechanism. |
| **Log tanpa PII** | Log hanya basename + size; tidak pernah isi Markdown, query find, isi bookmark note, atau locale user data. |
| **Multi-window safety** | Main process = single source of truth untuk `session.windows[]`; renderer minta via IPC; tidak ada `remote` module. |

### 4.1 React Hooks Discipline (eksplisit)

**Aturan:** Hook (`useUIStore`, `useTabStore`, `useSearchStore`, `useUpdateStore`, `useProofingStore`, `useOutlineStore`, `useTabSession`, `useScrollSync`, `useOutlineSync`, `useContextMenu`, `useFindReplace`, `useI18n`, `useUpdate`, `useProofing`, `useOutlineBookmarks`, `useState`, `useEffect`, `useRef`, dll.) **wajib** dipanggil di top-level function component, sebelum `return` JSX, dan **tidak** di dalam:
- ekspresi JSX kondisional (`{condition && useUIStore()}`),
- blok `if`/`else` yang tidak konsisten antar render,
- callback/event handler,
- `Array.map` / loop.

**Bug lama yang ditutup (dari v1.5):**
> Saat user klik **Editor Only**, `viewMode` menjadi `'editor'` ke `DocumentViewer` di-unmount ke ekspresi `zoomLevel={useUIStore(s => s.zoomLevel)}` tidak dievaluasi lagi ke hook count berubah ke React melempar **`Rendered fewer hooks than expected.`**

**Bug baru v1.6 yang harus ditutup:**
> Saat user detach tab terakhir dari satu window, `TabBar` di window itu tidak me-render `TabItem` ke jika `useTabContextMenu()` / `useUpdateStore()` dipanggil di dalam `.map()`, hook count berubah antar-render. **Solusi:** `useContextMenu('tab')` + `useUpdateStore()` dipanggil di top-level `TabBar.tsx`.

**Bug baru v1.7 yang harus ditutup:**
> Saat filter outline berubah ke `bookmarked` dan daftar outline menjadi kosong, atau saat `ProofingPanel` di-unmount karena proofing OFF, hook `useOutlineSync()` / `useProofing()` tidak boleh dipanggil kondisional di dalam daftar outline atau di dalam panel. **Solusi:** panggil `useOutlineSync()`, `useProofing()`, `useOutlineBookmarks()` di top-level `App.tsx` atau `TableOfContents.tsx`, lalu early return setelah semua hook.

**Perbaikan wajib:**

```tsx
// SALAH, hook di JSX kondisional
{viewMode !== 'editor' && (
  <DocumentViewer
    zoomLevel={useUIStore(s => s.zoomLevel)}
  />
)}

// BENAR, hook di top-level
const uiState = useUIStore();
const activeTab = useTabStore(s => s.tabs.find(t => t.id === s.activeTabId));
const locale = useI18n().locale;
const outline = useOutlineSync();
const proofing = useProofing();
return (
  <>
    {uiState.viewMode !== 'editor' && activeTab && (
      <DocumentViewer zoomLevel={uiState.zoomLevel} locale={locale} />
    )}
  </>
);
```

**Pencegahan:** ESLint rule `react-hooks/rules-of-hooks: error` (bukan `warn`), CI menolak PR yang melanggar. Regression test §17.2 wajib meng-cover toggle 3 viewMode x 5, buka/tutup tab x 5, switch locale x 3, toggle proofing x 3, dan ganti filter outline x 3 (karena `useI18n`, `useProofing`, `useOutlineSync` juga hook).


### ✅ Checklist Done — §4 Prinsip Desain

- [x] Renderer sandboxed, IPC tervalidasi zod, single source of truth per store, atomic write, fail-fast config, dirty invariant, recovery-first, path normalization jalan. — ✅ DONE
- [x] No-network runtime (kecuali update feed), regex safety, update safety, i18n completeness inti, cross-platform parity, log tanpa PII, multi-window safety jalan. — ✅ DONE
- [x] Hooks top-level only (§4.1) ditegakkan untuk fitur inti + ESLint `rules-of-hooks: error`. — ✅ DONE
- [ ] **Sinkronisasi presisi + anti feedback loop:** scroll-spy berbasis heading + scroll source lock (maks 300 ms) + throttle `requestAnimationFrame`, bukan tiap event scroll mentah. — ⏳ SISA (S1)
- [ ] **Proofing isolation:** issue adalah derivatif, tidak dipersist ke disk, toggle OFF clear issue + hentikan timer + matikan spellcheck native. — ⏳ SISA (S2)
- [ ] **Outline anchor isolation:** bookmark keyed `filePath + slug`, re-resolve saat load / edit besar, stale ditandai. — ⏳ SISA (S3)
- [ ] **Native context menu:** item yang tidak bisa dieksekusi tampil disabled (bukan hilang), semua label lewat i18n, `canPaste` dicek di main. — ⏳ SISA (S4)


---

## 5. Arsitektur Terpadu (tunggal)

```text
┌────────────────────────────────────────────────────────────────────────────────┐
│                       Electron Main Process (docflow-main)                     │
│  ┌──────────┐  ┌────────────┐  ┌──────────────────┐  ┌──────────────┐          │
│  │ menu.ts  │  │ FileService│  │ RecentFilesSvc   │  │ WindowManager│          │
│  └────┬─────┘  └─────┬──────┘  └────────┬─────────┘  └──────┬───────┘          │
│       │              │                  │                    │                 │
│       └──────────────┴──────────────────┼────────────────────┘                 │
│                                         │                                      │
│                        ┌────────────────▼─────────────────┐                    │
│                        │  IPC Registry (60 channels)      │                    │
│                        │  zod-validated · rate-limited    │                    │
│                        └────────────────┬─────────────────┘                    │
│  ┌──────────────┐  ┌────────────┐  ┌────▼──────────┐  ┌──────────────┐        │
│  │ SettingsSvc  │  │FileSearchSvc│  │ UpdateService │  │ FileWatcher  │        │
│  │              │  │            │  │ (updater)     │  │              │        │
│  └──────────────┘  └────────────┘  └───────────────┘  └──────────────┘        │
│  ┌──────────────┐  ┌────────────┐  ┌───────────────┐  ┌──────────────┐        │
│  │ I18nService  │  │ TrayService│  │ ContextMenuSvc│  │ DialogSvc    │        │
│  └──────────────┘  └────────────┘  └───────────────┘  └──────────────┘        │
│  ┌──────────────────┐  ┌──────────────────────┐  ┌──────────────────┐          │
│  │ ProofingService  │  │ OutlineBookmarkSvc   │  │ GrammarRules     │          │
│  │ (spell + rules)  │  │ (bookmarks.json v1)  │  │ (ID + EN)        │          │
│  └──────────────────┘  └──────────────────────┘  └──────────────────┘          │
└──────────────────────────────────┬─────────────────────────────────────────────┘
                                   │ preload.ts → contextBridge
                                   │ window.docflow.*
┌──────────────────────────────────▼─────────────────────────────────────────────┐
│                Renderer SPA (React 19 + Vite, sandboxed) x N windows           │
│  ┌──────────────────────────────────────────────────────────────────────────┐  │
│  │ FormattingToolbar (Theme, Font, Size, Page, Margin, Paged,             │  │
│  │ Auto-scroll, Copy MD, Zoom, TOC Sync, Proofing Toggle) [overflow]      │  │
│  └──────────────────────────────────┬───────────────────────────────────────┘  │
│  ┌──────────────────────────────────▼───────────────────────────────────────┐  │
│  │ UpdateBanner (conditional: "v1.7.1 available - Restart to Update")       │  │
│  └──────────────────────────────────┬───────────────────────────────────────┘  │
│  ┌──────────────────────────────────▼───────────────────────────────────────┐  │
│  │ FindReplaceBar (Find, Replace, options, history, find-in-files btn)      │  │
│  └──────────────────────────────────┬───────────────────────────────────────┘  │
│  ┌──────────────────────────────────▼───────────────────────────────────────┐  │
│  │ TabBar: [pin README.md][CHANGELOG.md][docs.md][+]                        │  │
│  │ [overflow-x: auto · drag-reorder · drag-out-to-detach · ctx-menu native] │  │
│  └──────────────────────────────────┬───────────────────────────────────────┘  │
│  ┌──────────────┐  ┌────────────────▼────────────┐  ┌──────────────┐           │
│  │ Document     │  │ Document Viewer             │  │ TOC / Outline│           │
│  │ Editor       │  │ (DOM ref + scroll-spy)    │  │ Side bar     │           │
│  │ (textarea)   │◄─┤ [Native Context Menu]       │  │ [Bookmark]   │           │
│  │ [Ctx Menu]   │  │                             │  │ [Bookmark btn│           │
│  │              │  │                             │  │  + Tag chip] │           │
│  └──────┬───────┘  └────────────┬────────────────┘  └──────┬───────┘           │
│         └───────────────────────┼──────────────────────────┘                   │
│  ┌──────────────────────────────▼───────────────────────────────────────────┐  │
│  │ Bottom Dock (1 container, 3 tab, hanya 1 tampil)                         │  │
│  │ [Proofing | Find Results | Find in Files]  tinggi 200, resizable          │  │
│  │ ProofingPanel di dalam tab Proofing, bukan kolom kanan                    │  │
│  └──────────────────────────────────────────────────────────────────────────┘  │
│                    ┌────────────▼────────────┐                                 │
│                    │  Zustand                │                                 │
│                    │  tabStore | uiStore     │                                 │
│                    │  searchStore | updateStore │                              │
│                    │  proofingStore | outlineStore │                           │
│                    └────────────┬────────────┘                                 │
└─────────────────────────────────┼──────────────────────────────────────────────┘
                                  │
┌─────────────────────────────────▼──────────────────────────────────────────────┐
│                    Filesystem dan OS Integration                                 │
│  Win : %APPDATA%\DocFlow Studio\{settings,recent,session,bookmarks}.json      │
│  Linux: ~/.config/DocFlow Studio/{settings,recent,session,bookmarks}.json     │
│  Update feed : https://releases.docflow.app/updates/{stable|beta}/latest.yml   │
│  Assoc : HKCR\DocFlowStudio.md (win) · /usr/share/mime (linux)                 │
│  Tray  : build/tray-{16,32}.png (monochrome/color)                             │
│  Signing: Authenticode (.exe) · GPG (.AppImage.sig + SHA256SUMS.gpg)           │
└────────────────────────────────────────────────────────────────────────────────┘
```

**Alur request/data utama:**

1. **Open flow (per tab)** - Ctrl+O / dbl-click `.md` ke `second-instance` argv / `open-file` ke `OpenFileRouter` ke `FileService.read` ke `app:open-file` ke `tabStore.openTab(path)` (dedup by path) ke re-render tab bar.
2. **Edit flow** - ketik `<textarea>` ke `tabStore.setBuffer(activeTabId, content)` ke `useDeferredValue` preview ke `tab.dirty` recompute ke autosave draft 5s. Bersamaan, `useProofing` debounce 500ms, dan `useOutlineSync` update daftar heading.
3. **Tab switch flow** - klik tab / `Ctrl+Tab` ke `tabStore.activateTab(id)` ke restore cursor dan scroll per tab + restore `activeHeadingId` + proofing issue per tab + filter outline per tab.
4. **Tab close flow** - `Ctrl+W` / `x` ke `tabStore.closeTab(id)` ke jika dirty prompt Save/Discard/Cancel; jika pinned prompt confirm.
5. **Tab detach flow** - drag tab keluar / context menu "Move to New Window" ke IPC `window:detachTab({tabId, sourceWindowId})` ke Main Process `WindowManager.createWindow()` + transfer state + broadcast.
6. **Find flow** - `Ctrl+F` ke `searchStore.openFind()` ke Enter ke cari di tab aktif ke sorot + scroll. `Ctrl+Shift+F` ke `find:inFiles` ke `FileSearchService`.
7. **Update flow** - launch + 30s ke `UpdateService.checkForUpdates()` ke `electron-updater` hit feed ke `update:status` broadcast ke semua window ke `UpdateBanner` muncul jika ada.
8. **i18n flow** - Settings ke Language ke `i18n:setLocale('en')` ke `I18nService.setLocale` ke persist `settings:set` (debounced) ke broadcast `i18n:localeChanged` ke semua window ke React re-render via `useI18n()`.
9. **Tray flow** - klik kanan tray ke `TrayService` menu native ke aksi (Show Window / New Tab / Recent Files / Check for Updates / Quit).
10. **Save flow** - Ctrl+S ke `tabStore.saveTab(activeTabId)` ke `file:save(path, content, expectedMtime)` ke atomic write ke `savedContent := content; dirty := false`.
11. **Close window flow** - `window.on('close')` ke jika ada tab dirty ke `dialog:confirmUnsaved` per tab berurutan (Save All / Discard All / Cancel). Jika window terakhir dan `minimizeToTray` ON ke sembunyikan, bukan quit.
12. **Outline sync flow** - scroll editor/preview ke `useOutlineSync.onScroll(source)` ke tentukan heading aktif via IntersectionObserver + mapping line ke restore `activeHeadingId` ke outline panel `scrollIntoView({block:'nearest'})` kalau follow mode `highlight+scroll`. Klik outline selalu `ensureVisible` ke item yang diklik, terlepas dari followMode, lihat §11.10 Revisi 2.
13. **Proofing flow** - ketik berhenti 500ms ke `useProofing.check(activeTab)` ke `ProofingService` rule engine lokal ke `proofingStore.setIssues(tabId, issues)` ke `ProofingPanel` di Bottom Dock render. Toggle master OFF ke `proofingStore.clearIssues(tabId)` + hentikan timer + matikan grammar dan spell. Toggle grammar saja atau spell saja hanya mematikan bagian itu, lihat §11.11 Revisi 2. Tombol X hanya sembunyikan panel, tidak mematikan mesin.
14. **Bookmark/tag flow** - klik tombol bookmark 24x24 di baris outline atau klik chip tag di baris outline ke `outlineStore.toggleBookmark` atau `setFilter` ke debounce ke `outline:save` ke `bookmarks.json` atomic write. Filter outline ke `outlineStore.setFilter()` ke `session:save` untuk filter terakhir. Bookmark dan tag wajib bisa diklik dari baris outline, bukan hanya dari context menu.
15. **Context menu flow** - right-click editor/preview/tab/outline ke `useContextMenu(type, payload)` ke IPC `app:showContextMenu` ke `ContextMenuService.buildTemplate()` i18n-aware + state-aware (canUndo, canPaste, isBookmarked, proofingEnabled) ke `Menu.popup()` ke eksekusi aksi native atau renderer via IPC balik.


### ✅ Checklist Done — §5 Arsitektur Terpadu

- [x] Diagram main process (menu, FileService, Recent, WindowManager, IPC 60 channel, Settings, FileSearch, Update, I18n, Tray, ContextMenu, Dialog) jalan. — ✅ DONE
- [x] Renderer SPA (Toolbar, UpdateBanner, FindReplaceBar, TabBar, Editor, Viewer, TOC, Find panels) + 4 store inti (`tabStore`, `uiStore`, `searchStore`, `updateStore`) jalan. — ✅ DONE
- [x] Alur open / edit / tab switch / close / detach / find / update / i18n / tray / save / close-window jalan. — ✅ DONE
- [ ] `ProofingService` + `grammarRules` + `proofingStore` + `useProofing` + `ProofingPanel` di Bottom Dock + `BottomDock` (alur §5 no. 13, Revisi 2: 3 toggle + X sembunyikan panel + resize persist). — ⏳ SISA (S2 + S5)
- [ ] `OutlineBookmarkService` + `outlineStore` + `useOutlineBookmarks` + `useOutlineSync` + TOC interaktif (alur §5 no. 12 + 14, Revisi 2: klik ensureVisible + tombol bookmark 24x24 + chip tag klik). — ⏳ SISA (S1 + S3 + S6)
- [ ] `ContextMenuService` 4 builder (`buildEditorMenu` / `buildPreviewMenu` / `buildTabMenu` / `buildOutlineMenu`) + payload state-aware (alur §5 no. 15). — ⏳ SISA (S4)
- [x] Filesystem + OS integration (path data, update feed, assoc, tray, signing) jalan. — ✅ DONE


---

## 6. Kontrak Infra dan Platform Desktop

| Kebutuhan | Kontrak |
| :--- | :--- |
| Runtime | Electron 33.x, Node.js 20.18 (main), Chromium 130 (renderer). |
| Dev bind | Hanya `127.0.0.1:5173` (Vite); production `app://docflow/`. |
| Outbound network | **Hanya update feed** (HTTPS, whitelisted host). CSP: `connect-src 'self' https://releases.docflow.app`. Proofing, bookmark, outline, context menu tidak boleh network. |
| FS write | Hanya di `app.getPath('userData')` + path pilihan user via dialog. Termasuk `bookmarks.json`. |
| FS read | `*.md`, `*.markdown`, `*.txt`, `*.pdf`, `*.docx`; hard-reject > 50 MB. |
| FS search (find-in-files) | Root dir dipilih user; reject symlink; max 5 MB/file; max 10.000 hasil; timeout 5s/file. |
| Path data | `userData` writable; fallback `app.getPath('temp')` bila read-only. |
| CPU arch | Windows x64 (F1); Linux x64 + arm64. |
| Memory | Kurang dari 450 MB idle (1 window, 1 tab), kurang dari 1.2 GB (3 windows x 3 tab x 5 MB dokumen). Proofing tidak boleh menambah lebih dari 80 MB untuk dokumen 5 MB. |
| Display | Min 1280x720; hidpi 1x/1.5x/2x. |
| Display server (Linux) | X11 + Wayland (Electron auto). Tray: `libappindicator` fallback `XEmbed`. |
| Locale | UTF-8 I/O; UI ID + EN (v1.7); auto-detect dari `app.getLocale()`. |
| Installer | Windows NSIS 3.x (per-user); Linux AppImage + deb. |
| Code signing (Win) | Authenticode (EV cert opsional; self-signed F1 fallback, warning di log). |
| Code signing (Linux) | GPG detached (`.AppImage.sig` + `SHA256SUMS.gpg`). Kunci di CI secret. |
| Auto-update | `electron-updater` 6.x; feed `latest.yml`; verify signature sebelum apply; staged rollout via `stagingPercentage`. |
| Tray | Ikon monokrom (16/32) untuk Win, berwarna untuk Linux; klik kiri toggle, klik kanan menu. |
| Multi-window | Maks 5 window; shared main process state; renderer sandboxed terpisah. |
| Update channel | `stable` (default), `beta` (opt-in). |
| Outline | Maks 5000 heading per dokumen untuk scroll-spy. Di atas itu, outline tetap render tapi scroll-spy dibatasi ke heading terlihat + debounce lebih besar. |
| Proofing | Maks 200 issue per tab, debounce 500ms, timeout rule engine 1000ms per cek. |
| Bookmark/tag | Maks 500 bookmark per file, maks 100 tag per file, maks 20 tag per heading. |


### ✅ Checklist Done — §6 Kontrak Infra dan Platform Desktop

- [x] Runtime Electron/Node/Chromium, dev bind, outbound network (hanya update feed), FS read/write, FS search, path data, arch, memory, display, locale, installer, signing, auto-update, tray, multi-window, update channel jalan. — ✅ DONE
- [ ] Kontrak **Outline:** maks 5000 heading untuk scroll-spy, di atas itu scroll-spy dibatasi ke heading terlihat + debounce lebih besar. — ⏳ SISA (S1)
- [ ] Kontrak **Proofing:** maks 200 issue per tab, debounce 500 ms, timeout rule engine 1000 ms per cek, tidak tambah > 80 MB untuk dokumen 5 MB. — ⏳ SISA (S2)
- [ ] Kontrak **Bookmark/tag:** maks 500 bookmark per file, maks 100 tag per file, maks 20 tag per heading. — ⏳ SISA (S3)


---

## 7. Stack dan Dependensi

| Komponen | Pilihan |
| :--- | :--- |
| Language | TypeScript 5.7 (strict). |
| Runtime desktop | Electron 33.2.0. |
| UI | React 19.0.0 + React DOM 19.0.0. |
| Bundler renderer | Vite 6.0. |
| Bundler main | `electron-vite` 2.3. |
| Styling | Tailwind CSS 4.0 + `@tailwindcss/vite`. |
| Icons | lucide-react 0.460. |
| Markdown | `marked` 15.0 (heading ID untuk TOC) + DOMPurify. |
| DOCX | `docx` 9.0. |
| PDF raster | `jsPDF` 2.5.2 + `html2canvas` 1.4.1. |
| **PDF vektor** | **`pdf-lib` 1.17.1** (text selectable, ukuran kecil). |
| State | `zustand` 5.0 (`tabStore`, `uiStore`, `searchStore`, **`updateStore`**, **`proofingStore`**, **`outlineStore`**). |
| **i18n** | **`i18next` 24.x + `react-i18next` 15.x** (ICU message format opsional). |
| **Auto-update** | **`electron-updater` 6.x** (bawaan `electron-builder`). |
| **Drag-reorder** | `@dnd-kit/core` 6.1 + `@dnd-kit/sortable` 8.0 (tab drag + tab-detach out). |
| **Glob** | `fast-glob` 3.3 (find-in-files). |
| Validation | `zod` 3.24. |
| Config store | `electron-store` 10.0. |
| Logging | `electron-log` 5.2. |
| Watcher | `chokidar` 4.0. |
| **Proofing spell** | **Spellchecker native Electron/Chromium (`session.setSpellCheckerLanguages`), tanpa dependensi kamus eksternal di v1.7.** |
| **Proofing grammar** | **Rule engine lokal buatan sendiri di `src/utils/grammarRules.ts` + `electron/services/ProofingService.ts`, aturan ID dan EN terpisah, tanpa dependensi AI/cloud.** |
| Testing unit | `vitest` 2.1 + `@testing-library/react` 16. |
| Testing e2e | `playwright` 1.49 (Electron driver). |
| Packaging | `electron-builder` 25.1. |
| Lint/format | `eslint` 9 + `@typescript-eslint` 8 + `prettier` 3.3. |
| **i18n check** | **`i18next-parser` 9.x** (CI missing-keys check). |
| Toolchain | Node 20.18, pnpm 9.12 (corepack). |

Catatan: `jsPDF`, `docx`, `chokidar`, `fast-glob`, `pdf-lib` tidak butuh native compile; `electron-store` di-bundle ke main saja. Proofing v1.7 sengaja tanpa dependensi grammar berat atau WASM supaya bundle tetap kecil dan offline terjamin. Evaluasi library grammar WASM masuk F2, bukan v1.7.


### ✅ Checklist Done — §7 Stack dan Dependensi

- [x] TypeScript, Electron, React, Vite, electron-vite, Tailwind, lucide, marked + DOMPurify, docx, jsPDF + html2canvas, pdf-lib, zustand, i18next, electron-updater, dnd-kit, fast-glob, zod, electron-store, electron-log, chokidar, vitest, Playwright, electron-builder, ESLint/Prettier, i18next-parser jalan. — ✅ DONE
- [ ] **Proofing spell:** spellchecker native Electron/Chromium via `session.setSpellCheckerLanguages`, tanpa dependensi kamus eksternal di v1.7. — ⏳ SISA (S2)
- [ ] **Proofing grammar:** rule engine lokal buatan sendiri (`grammarRules.ts` + `ProofingService.ts`), aturan ID/EN terpisah, tanpa AI/cloud/WASM di v1.7. Evaluasi WASM masuk F2. — ⏳ SISA (S2)
- [x] Catatan: tidak ada dependensi grammar berat / WASM di v1.7 supaya bundle kecil + offline terjamin. — ✅ DONE (keputusan)


---

## 8. Struktur Repo Final (tunggal)

```text
docflow-studio-desktop/                              # Root repository DocFlow Studio Desktop v1.7
├── package.json                                     # Metadata proyek, skrip build/test, dependensi
├── pnpm-lock.yaml                                   # Lockfile pnpm untuk reproducibility
├── electron-builder.yml                             # Konfigurasi packaging Electron (NSIS, AppImage, deb, signing)
├── tsconfig.json                                    # Konfigurasi TypeScript untuk renderer
├── tsconfig.electron.json                           # Konfigurasi TypeScript untuk main/preload
├── vite.config.ts                                   # Konfigurasi Vite untuk renderer
├── electron.vite.config.ts                          # Konfigurasi electron-vite (main + preload + renderer)
├── i18next-parser.config.js                         # Konfigurasi ekstraksi string i18n
├── eslint.config.js                                 # react-hooks/rules-of-hooks = error
├── .env.example                                     # Contoh variabel environment
├── .gitignore                                       # Daftar file/direktori yang diabaikan Git
├── README.md                                        # Dokumentasi utama proyek
├── LICENSE                                          # Lisensi proyek
├── CHANGELOG.md                                     # Catatan perubahan versi
├── docs/                                            # Dokumentasi pengguna dan panduan
│   ├── USER_GUIDE.md                                # Panduan penggunaan aplikasi, termasuk outline sync, proofing, bookmark/tag, context menu
│   ├── PLUGINS.md                                   # Dokumentasi plugin (roadmap F5)
│   └── UPDATE_GUIDE.md                              # signing + feed + staging
├── electron/                                        # Kode main process Electron
│   ├── main.ts                                      # Entry point main process: lifecycle, single-instance, protocol
│   ├── preload.ts                                   # Context bridge: expose window.docflow.*
│   ├── menu.ts                                      # native menu (i18n-aware)
│   ├── protocol.ts                                  # Handler custom protocol app://docflow/
│   ├── window.ts                                    # BrowserWindow factory
│   ├── ipc/                                         # Kumpulan handler IPC tervalidasi zod
│   │   ├── index.ts                                 # registerAllHandlers()
│   │   ├── fileHandlers.ts                          # 12 file:* channel
│   │   ├── recentHandlers.ts                        # 5 recent:* channel
│   │   ├── settingsHandlers.ts                      # 4 settings:* channel
│   │   ├── sessionHandlers.ts                       # 3 session:* channel (v6 multi-window + outline filter)
│   │   ├── windowHandlers.ts                        # 8 window:* channel (newWindow, detachTab)
│   │   ├── appHandlers.ts                           # 4 app:* channel
│   │   ├── dialogHandlers.ts                        # 1 dialog:confirmUnsaved
│   │   ├── shellHandlers.ts                         # 2 shell:* channel
│   │   ├── findHandlers.ts                          # 3 find:* channel
│   │   ├── updateHandlers.ts                        # 5 update:* channel
│   │   ├── i18nHandlers.ts                          # 2 i18n:* channel
│   │   ├── trayHandlers.ts                          # 3 tray:* channel
│   │   ├── proofingHandlers.ts                      # BARU v1.7, 2 proofing:* channel (check, setEnabled)
│   │   ├── outlineHandlers.ts                        # BARU v1.7, 2 outline:* channel (toggleBookmark, setTags)
│   │   └── schemas.ts                               # zod per channel
│   ├── services/                                    # Layanan domain main process
│   │   ├── FileService.ts                           # Orkestrasi baca/tulis atomik, konflik mtime, backup
│   │   ├── FileProvider.ts                          # Interface FileProvider (abstraksi filesystem)
│   │   ├── LocalFsProvider.ts                       # Implementasi default FileProvider untuk filesystem lokal
│   │   ├── RecentFilesService.ts                    # Manajemen recent files (LRU, pinned, TTL)
│   │   ├── SettingsService.ts                       # v5 migrate (locale + update + tray + proofing + outline)
│   │   ├── SessionService.ts                        # v6 migrate (windows[] + outlineFilter)
│   │   ├── OpenFileRouter.ts                        # Routing pembukaan file dari argv/open-file/protocol
│   │   ├── FileWatcher.ts                           # Wrapper chokidar, debounce 250ms per tab
│   │   ├── ContextMenuService.ts                    # Builder menu native untuk editor/preview/tab/outline, 4 builder
│   │   ├── FileSearchService.ts                     # Pencarian file (glob + regex + timeout + dry-run replace)
│   │   ├── DialogService.ts                         # Wrapper dialog native (mockable untuk e2e)
│   │   ├── UpdateService.ts                         # electron-updater + signature verify
│   │   ├── I18nService.ts                           # main-process translations (menu, tray)
│   │   ├── TrayService.ts                           # tray icon + menu
│   │   ├── WindowManager.ts                         # multi-window lifecycle + tab transfer
│   │   ├── ProofingService.ts                       # BARU v1.7, rule engine grammar lokal + spellcheck bridge
│   │   └── OutlineBookmarkService.ts                # BARU v1.7, baca/tulis bookmarks.json v1, re-resolve anchor
│   ├── utils/                                       # Utilitas main process
│   │   ├── paths.ts                                 # Helper normalisasi dan validasi path
│   │   ├── errors.ts                                # Taxonomy AppError dan kode error
│   │   ├── logger.ts                                # Konfigurasi electron-log dan rotasi
│   │   └── signature.ts                             # verify Authenticode/GPG
│   └── types/                                       # Tipe TypeScript main process
│       └── ipc.ts                                   # Tipe payload/response IPC
├── src/                                             # Kode renderer React (sandboxed)
│   ├── main.tsx                                     # Entry point renderer: mount React ke DOM
│   ├── App.tsx                                      # hooks top-level, refs editor/preview, outline sync, proofing
│   ├── index.css                                    # Stylesheet global dan custom scrollbar
│   ├── components/                                  # Komponen React UI
│   │   ├── TabBar.tsx                               # Tab bar dengan overflow scroll, drag-reorder, context menu
│   │   ├── TabItem.tsx                              # pin icon + drag-out-to-detach
│   │   ├── FindReplaceBar.tsx                       # Bar find/replace non-modal dan collapsible
│   │   ├── FindResultsPanel.tsx                     # Panel hasil find-all-in-tabs
│   │   ├── FindInFilesPanel.tsx                     # Panel hasil find-in-files
│   │   ├── DocumentEditor.tsx                       # Editor textarea (forwardRef, onScroll, onContextMenu lengkap)
│   │   ├── DocumentViewer.tsx                       # Preview terformat (forwardRef, zoom, paged, onScroll, onContextMenu, scroll-spy)
│   │   ├── FormattingToolbar.tsx                    # Toolbar format dengan overflow-x auto + toggle proofing + toggle outline follow
│   │   ├── TableOfContents.tsx                      # Sidebar outline: sync scroll, bookmark, tag, filter, context menu outline
│   │   ├── OutlineTagFilter.tsx                     # BARU v1.7, filter outline: Semua / Bookmarked / per tag
│   │   ├── ProofingPanel.tsx                        # BARU v1.7, daftar issue proofing per tab aktif, klik ke lompat
│   │   ├── TopNav.tsx                               # Navigasi atas: Save/Open, LanguageSwitcher
│   │   ├── ExportModal.tsx                          # opsi PDF Vector/Raster
│   │   ├── ZenReviewModal.tsx                       # Modal Zen Review (fokus menulis)
│   │   ├── CodeScriptModal.tsx                      # Modal ekstraksi code block ke script
│   │   ├── ErrorBoundary.tsx                        # Error boundary React
│   │   ├── RecentFilesMenu.tsx                      # Dropdown recent files
│   │   ├── UnsavedChangesDialog.tsx                 # Dialog konfirmasi unsaved changes
│   │   ├── ConflictDialog.tsx                       # Dialog konflik file eksternal
│   │   ├── RecoveryPrompt.tsx                       # Prompt restore draft setelah crash
│   │   ├── StatusBar.tsx                            # path + dirty + tab count + locale + zoom % + proofing + outline filter
│   │   ├── UpdateBanner.tsx                         # "vX available - Restart to Update"
│   │   └── LanguageSwitcher.tsx                     # dropdown locale (ID/EN)
│   ├── hooks/                                       # Custom React hooks
│   │   ├── useTabSession.ts                         # Orkestrasi load/save/dirty per tab
│   │   ├── useTabManager.ts                         # Open/close/reorder/pin/activate + keyboard nav
│   │   ├── useTabPersistence.ts                     # Debounce 500ms ke session:save
│   │   ├── useFindReplace.ts                        # Find/replace di tab aktif
│   │   ├── useFindInFiles.ts                        # Find-in-files via IPC
│   │   ├── useRecentFiles.ts                        # Sinkronisasi recent files
│   │   ├── useWindowBounds.ts                       # Persistensi ukuran/posisi window
│   │   ├── useKeyboardShortcuts.ts                  # Global keyboard shortcuts, termasuk proofing + bookmark
│   │   ├── useScrollSync.ts                         # Auto-scroll editor ke preview + preview ke editor
│   │   ├── useOutlineSync.ts                        # BARU v1.7, scroll-spy heading + outline auto-scroll
│   │   ├── useContextMenu.ts                        # Trigger native context menu, payload lengkap
│   │   ├── useUiStatePersistence.ts                 # Debounce uiStore ke settings:set
│   │   ├── useI18n.ts                               # wrapper react-i18next + IPC locale
│   │   ├── useUpdate.ts                             # update status + install
│   │   ├── useMultiWindow.ts                        # detach + transfer
│   │   ├── useProofing.ts                           # BARU v1.7, debounce cek proofing + toggle + lompat ke issue
│   │   └── useOutlineBookmarks.ts                   # BARU v1.7, bookmark/tag/filter outline
│   ├── store/                                       # Zustand stores
│   │   ├── tabStore.ts                              # State tabs, activeTab, dirty, pin, close guard
│   │   ├── uiStore.ts                               # State UI: zoom, paged, viewMode, TOC, outline follow, activeHeadingId
│   │   ├── searchStore.ts                           # State find/replace dan hasil
│   │   ├── updateStore.ts                           # updateState, updateStatus
│   │   ├── proofingStore.ts                         # BARU v1.7, issues per tab, proofingEnabled, proofingLanguage
│   │   └── outlineStore.ts                         # BARU v1.7, bookmarks, tags, outlineFilter, outlineItems
│   ├── locales/                                     # File terjemahan i18n
│   │   ├── index.ts                                 # i18next init + language detector
│   │   ├── en/                                      # Terjemahan bahasa Inggris
│   │   │   ├── common.json                          # String umum
│   │   │   ├── editor.json                          # String editor
│   │   │   ├── find.json                            # String find/replace
│   │   │   ├── tabs.json                            # String tab bar
│   │   │   ├── update.json                          # String update
│   │   │   ├── tray.json                            # String tray
│   │   │   ├── errors.json                          # String error
│   │   │   ├── proofing.json                        # BARU v1.7, string proofing
│   │   │   ├── outline.json                         # BARU v1.7, string outline/bookmark/tag
│   │   │   └── contextMenu.json                     # BARU v1.7, string context menu
│   │   └── id/                                      # mirror en/ dengan terjemahan ID
│   │       └── (10 file .json)                     # 10 file JSON mirror en/ dalam bahasa Indonesia
│   ├── types/                                       # Tipe TypeScript renderer
│   │   ├── document.ts                              # Tipe dokumen Markdown
│   │   ├── state.ts                                 # DocumentTab, FindState, SessionState v6, UIState, UpdateState, ProofingState, OutlineState
│   │   ├── electron.d.ts                            # Tipe window.docflow (preload bridge)
│   │   └── window.d.ts                              # Augmentasi tipe Window
│   ├── styles/                                      # Definisi tema
│   │   └── themes.ts                                # 5 tema dokumen (modern, academic, minimal, editorial, legal)
│   └── utils/                                       # Utilitas renderer
│       ├── markdownParser.ts                        # Parser Markdown + heading ID + DOMPurify
│       ├── docExport.ts                             # Export DOCX/HTML/Markdown
│       ├── pdfExport.ts                             # pdf-lib vector + jsPDF raster fallback
│       ├── documentStats.ts                         # Statistik dokumen (kata, karakter, dll)
│       ├── clipboard.ts                             # Helper copy Markdown
│       ├── searchRegex.ts                           # extended unicode \x{...}
│       ├── formatLocale.ts                          # Intl.DateTimeFormat/NumberFormat wrapper
│       ├── languageScripts.ts                       # Ekstraksi code block ke 30+ bahasa
│       ├── grammarRules.ts                          # BARU v1.7, aturan grammar ID + EN, pure function, testable
│       ├── outlineParser.ts                         # BARU v1.7, parse heading ke OutlineItem + slug stabil
│       └── sampleDocuments.ts                       # Dokumen contoh
├── build/                                           # Aset build dan installer
│   ├── icon.ico                                     # Ikon Windows
│   ├── icon.icns                                    # Ikon macOS (roadmap)
│   ├── icon.png                                     # Ikon Linux
│   ├── tray-16.png                                  # ikon tray 16px
│   ├── tray-32.png                                  # ikon tray 32px
│   ├── installer.nsh                                # Skrip NSIS untuk file association
│   └── docflow-studio.desktop                       # Desktop entry Linux
├── scripts/                                         # Skrip build dan rilis
│   ├── afterPack.ts                                 # Hook afterPack electron-builder
│   ├── verify-build.ts                              # CSP + no-devtools + i18n missing-keys
│   ├── sign-windows.ps1                             # signtool wrapper
│   ├── sign-linux.sh                                # gpg wrapper
│   └── gen-update-manifest.ts                       # latest.yml generator
├── tests/                                           # Test suite
│   ├── unit/                                        # Unit test (vitest)
│   │   ├── FileService.test.ts                      # Test atomic write dan conflict detection
│   │   ├── RecentFilesService.test.ts               # Test dedup, LRU, prune
│   │   ├── SettingsService.test.ts                  # v4 ke v5 migrate
│   │   ├── SessionService.test.ts                   # v5 ke v6 migrate (tambah outlineFilter)
│   │   ├── FileSearchService.test.ts                # Test glob, regex, timeout, dry-run
│   │   ├── markdownParser.test.ts                   # Test heading ID unik
│   │   ├── docExport.test.ts                        # Test export DOCX/HTML/MD
│   │   ├── documentStats.test.ts                    # Test statistik dokumen
│   │   ├── searchRegex.test.ts                      # extended unicode \x{...}
│   │   ├── UpdateService.test.ts                    # mock electron-updater
│   │   ├── I18nService.test.ts                      # missing key fallback
│   │   ├── WindowManager.test.ts                    # detach/transfer logic
│   │   ├── pdfExport.test.ts                        # pdf-lib vector
│   │   ├── grammarRules.test.ts                     # BARU v1.7, aturan ID + EN, timeout, cap issue
│   │   ├── outlineParser.test.ts                    # BARU v1.7, slug stabil + lineNumber + level
│   │   ├── OutlineBookmarkService.test.ts           # BARU v1.7, anchor re-resolve + stale + atomic write
│   │   └── ContextMenuService.test.ts               # BARU v1.7, template editor/preview/tab/outline + disabled state
│   ├── integration/                                 # Integration test (React Testing Library)
│   │   ├── ipc-file.test.ts                         # Test IPC file open/save
│   │   ├── ipc-recent.test.ts                       # Test IPC recent files
│   │   ├── ipc-session.test.ts                      # Test IPC session
│   │   ├── ipc-find.test.ts                         # Test IPC find/replace
│   │   ├── ipc-update.test.ts                       # Test update IPC
│   │   ├── ipc-proofing.test.ts                     # BARU v1.7, proofing toggle + check + clear
│   │   ├── ipc-outline.test.ts                      # BARU v1.7, outline bookmark/tag IPC
│   │   ├── open-file-router.test.ts                 # Test routing pembukaan file
│   │   ├── ui-persistence.test.tsx                  # Test persistensi UI state
│   │   ├── tabs.test.tsx                            # Test open/close/reorder/persist tab
│   │   ├── find-replace.test.tsx                    # Test find/replace regex/extended
│   │   ├── i18n.test.tsx                            # switch locale ke string berubah
│   │   ├── multi-window.test.tsx                    # detach ke new window, state sync
│   │   ├── tab-pinning.test.tsx                     # pinned forced left, tidak close bulk
│   │   ├── hooks-discipline.test.tsx                # Test hooks discipline toggle viewMode
│   │   ├── tabs-hooks-discipline.test.tsx           # Test hooks discipline toggle tab
│   │   ├── outline-sync.test.tsx                    # BARU v1.7, scroll preview ke editor ke outline
│   │   ├── proofing.test.tsx                        # BARU v1.7, toggle OFF/ON + klik issue
│   │   ├── outline-bookmark-tag.test.tsx            # BARU v1.7, bookmark/tag/filter persist
│   │   └── context-menu.test.tsx                    # BARU v1.7, template per konteks + disabled state
│   └── e2e/                                         # End-to-end test (Playwright)
│       ├── playwright.config.ts                     # Konfigurasi Playwright
│       └── specs/                                   # Spesifikasi e2e
│           ├── launch.spec.ts                       # Smoke test launch
│           ├── open-save.spec.ts                     # Test open/save file
│           ├── file-association.spec.ts             # Test file association
│           ├── recent-files.spec.ts                 # Test recent files
│           ├── toc-sync.spec.ts                     # Test TOC sync
│           ├── auto-scroll.spec.ts                  # Test auto-scroll
│           ├── zoom-paged.spec.ts                   # Test zoom dan paged mode
│           ├── context-menu.spec.ts                 # Test native context menu lengkap
│           ├── toolbar-overflow.spec.ts             # Test overflow toolbar
│           ├── tabs.spec.ts                         # Test tab bar e2e
│           ├── find-replace.spec.ts                 # Test find/replace e2e
│           ├── find-in-files.spec.ts                # Test find-in-files e2e
│           ├── view-mode-toggle.spec.ts             # Test toggle viewMode
│           ├── auto-update.spec.ts                  # mock feed
│           ├── i18n.spec.ts                         # switch locale end-to-end
│           ├── tray.spec.ts                         # tray click ke menu
│           ├── multi-window.spec.ts                 # detach ke new window
│           ├── tab-pinning.spec.ts                  # test tab pinning
│           ├── outline-sync-3way.spec.ts            # BARU v1.7, editor ke preview ke outline + balik
│           ├── proofing.spec.ts                     # BARU v1.7, toggle proofing + panel issue
│           ├── outline-bookmark-tag.spec.ts         # BARU v1.7, bookmark/tag/filter persist antar restart
│           └── context-menu-outline.spec.ts         # BARU v1.7, context menu outline
└── .github/                                         # Konfigurasi GitHub
    └── workflows/                                   # GitHub Actions workflows
        └── release.yml                            # matrix build + signing + latest.yml + upload
```

Sekitar **145 file** source, sekitar **28.000 LOC** (termasuk test dan config dan locales).


### ✅ Checklist Done — §8 Struktur Repo Final

- [x] Root, config, docs inti, `electron/` inti (main, preload, menu, protocol, window, ipc inti, FileService, Recent, Settings, Session, OpenFileRouter, Watcher, FileSearch, Dialog, Update, I18n, Tray, WindowManager) jalan. — ✅ DONE
- [x] `src/` inti (App, TabBar, FindReplaceBar, Find panels, DocumentEditor, DocumentViewer dasar, FormattingToolbar, TopNav, ExportModal, modals, StatusBar, UpdateBanner, LanguageSwitcher, hooks inti, 4 store inti, locales inti, types, styles, utils inti) jalan. — ✅ DONE
- [x] `build/`, `scripts/` inti, `tests/` inti (unit + integration + e2e inti) jalan. — ✅ DONE
- [ ] File **S1:** `useOutlineSync.ts`, `outlineParser.ts`, revisi `DocumentViewer.tsx` (`onScroll` + ref heading), revisi `TableOfContents.tsx` (ref container + scroll ke item aktif), `outline-sync.test.tsx`, `outline-sync-3way.spec.ts`. — ⏳ SISA (S1)
- [ ] File **S2:** `electron/services/ProofingService.ts`, `electron/ipc/proofingHandlers.ts`, `src/store/proofingStore.ts`, `src/hooks/useProofing.ts`, `src/components/ProofingPanel.tsx`, `src/utils/grammarRules.ts`, `grammarRules.test.ts`, `proofing.test.tsx`, `proofing.spec.ts`. — ⏳ SISA (S2)
- [ ] File **S3:** `electron/services/OutlineBookmarkService.ts`, `electron/ipc/outlineHandlers.ts`, `src/store/outlineStore.ts`, `src/hooks/useOutlineBookmarks.ts`, `src/components/OutlineTagFilter.tsx`, revisi `TableOfContents.tsx` (bookmark/tag/filter), `OutlineBookmarkService.test.ts`, `outline-bookmark-tag.test.tsx`, `outline-bookmark-tag.spec.ts`. — ⏳ SISA (S3)
- [ ] File **S4:** `ContextMenuService.ts` dipecah 4 builder, `useContextMenu.ts` payload lengkap, `ContextMenuService.test.ts`, `context-menu.test.tsx`, `context-menu-outline.spec.ts`, revisi `TableOfContents.tsx` (`onContextMenu` outline). — ⏳ SISA (S4)
- [ ] File locale baru: `locales/{en,id}/{proofing,outline,contextMenu}.json`. — ⏳ SISA (S2 + S3 + S4)


---

## 9. Environment Variables / Konfigurasi

```bash
# ── Core ──
DOCFLOW_USER_DATA_DIR=
DOCFLOW_LOG_LEVEL=info
DOCFLOW_LOG_MAX_FILES=10
DOCFLOW_LOG_MAX_SIZE_MB=20

# ── Files ──
DOCFLOW_MAX_FILE_SIZE_MB=50
DOCFLOW_ENCODING=utf-8
DOCFLOW_WATCH_DEBOUNCE_MS=250
DOCFLOW_AUTOSAVE_DEBOUNCE_MS=1500
DOCFLOW_RECOVERY_INTERVAL_MS=5000

# ── Tabs ──
DOCFLOW_MAX_TABS=30
DOCFLOW_TAB_REOPEN_STACK=10

# ── Find ──
DOCFLOW_FIND_HISTORY_MAX=20
DOCFLOW_FIND_MAX_RESULTS=10000
DOCFLOW_FIND_IN_FILES_MAX_FILE_SIZE_MB=5
DOCFLOW_FIND_IN_FILES_TIMEOUT_MS=5000
DOCFLOW_FIND_GLOB_DEFAULT='**/*.{md,markdown,txt}'

# ── Recent ──
DOCFLOW_RECENT_MAX=20
DOCFLOW_RECENT_TTL_DAYS=90

# ── UI Defaults ──
DOCFLOW_DEFAULT_ZOOM=100
DOCFLOW_DEFAULT_PAGED_MODE=true
DOCFLOW_DEFAULT_AUTOSCROLL=false
DOCFLOW_DEFAULT_SYNC_TOC=true
DOCFLOW_DEFAULT_OUTLINE_FOLLOW=highlight+scroll

# ── i18n (v1.6, dipertahankan) ──
DOCFLOW_DEFAULT_LOCALE=auto               # auto | id | en
DOCFLOW_LOCALES=en,id                     # daftar locale yang di-bundle

# ── Update (v1.6, dipertahankan) ──
DOCFLOW_UPDATE_CHANNEL=stable             # stable | beta
DOCFLOW_UPDATE_FEED_URL=https://releases.docflow.app/updates
DOCFLOW_UPDATE_CHECK_DELAY_MS=30000       # 30s setelah launch
DOCFLOW_UPDATE_CHECK_INTERVAL_MS=3600000  # 1 jam
DOCFLOW_UPDATE_REQUIRE_SIGNATURE=true     # JANGAN false di production

# ── Tray (v1.6, dipertahankan) ──
DOCFLOW_TRAY_ENABLED=true
DOCFLOW_TRAY_MINIMIZE_ON_CLOSE=false      # default false (perilaku standar)
DOCFLOW_TRAY_START_MINIMIZED=false

# ── Multi-Window (v1.6, dipertahankan) ──
DOCFLOW_MAX_WINDOWS=5

# ── Proofing (BARU v1.7, REVISI 2: panel dipisah dari mesin) ──
DOCFLOW_PROOFING_ENABLED=true
DOCFLOW_PROOFING_GRAMMAR_ENABLED=true
DOCFLOW_PROOFING_SPELL_ENABLED=true
DOCFLOW_PROOFING_LANGUAGE=auto            # auto | id | en
DOCFLOW_PROOFING_DEBOUNCE_MS=500
DOCFLOW_PROOFING_MAX_ISSUES=200
DOCFLOW_PROOFING_TIMEOUT_MS=1000
DOCFLOW_PROOFING_PANEL_VISIBLE=true       # REVISI 2: hanya sembunyikan panel, mesin tetap jalan
DOCFLOW_PROOFING_PANEL_HEIGHT=200         # REVISI 2: default 200, min 120, max 400, resizable

# ── Outline Bookmark Tag (BARU v1.7) ──
DOCFLOW_OUTLINE_MAX_HEADINGS=5000
DOCFLOW_OUTLINE_MAX_BOOKMARKS_PER_FILE=500
DOCFLOW_OUTLINE_MAX_TAGS_PER_FILE=100
DOCFLOW_OUTLINE_MAX_TAGS_PER_HEADING=20

# ── Security ──
DOCFLOW_CSP_ENABLED=true
DOCFLOW_ALLOWED_EXTERNAL=*.wikipedia.org,*.github.com
DOCFLOW_DEVTOOLS_ENABLED=false
DOCFLOW_E2E_MODE=false

# ── CI Signing (tidak dibaca runtime, hanya CI) ──
# WINDOWS_CERT_PFX_BASE64=...        (secret)
# WINDOWS_CERT_PASSWORD=...          (secret)
# LINUX_GPG_PRIVATE_KEY_BASE64=...   (secret)
# LINUX_GPG_PASSPHRASE=...           (secret)
```

`{userData}/settings.json` (unified, **schemaVersion 5**, naik dari v4 karena proofing + outline):

```jsonc
{
  "schemaVersion": 5,
  "theme": "modern",
  "fontSize": "md",
  "fontFamily": "sans",
  "pageSize": "A4",
  "marginSize": "normal",
  "paperTone": "white",
  "showHeaderFooter": true,
  "showPageNumbers": true,
  "autoNumberHeadings": false,
  "justifyText": false,
  "windowBounds": { "width": 1400, "height": 900, "x": null, "y": null },
  "lastOpenedDir": null,
  "lastExportDir": null,
  "locale": "auto",
  "updateChannel": "stable",
  "autoCheckUpdates": true,
  "tray": {
    "enabled": true,
    "minimizeOnClose": false,
    "startMinimized": false
  },
  "proofing": {
    "enabled": true,
    "spellcheckEnabled": true,
    "grammarEnabled": true,
    "language": "auto",
    "checkWhileTyping": true,
    "panelVisible": true,
    "panelHeight": 200
  },
  "outline": {
    "followMode": "highlight+scroll",
    "defaultFilter": "all",
    "showBookmarkOnlyToggle": true
  },
  "uiState": {
    "zoomLevel": 100,
    "isPagedMode": true,
    "autoScroll": false,
    "syncScrollWithToc": true,
    "viewMode": "split",
    "isTocVisible": true,
    "tocWidth": 280,
    "toolbarScrollLeft": 0,
    "activeHeadingId": null,
    "isProofingPanelVisible": true,
    "proofingPanelHeight": 200,
    "bottomDockActiveTab": "proofing"
  }
}
```

`{userData}/session.json` (unified, **schemaVersion 6**, multi-window + outline filter):

```jsonc
{
  "schemaVersion": 6,
  "windows": [
    {
      "id": "uuid-v4",
      "bounds": { "width": 1400, "height": 900, "x": 100, "y": 100 },
      "tabs": [
        {
          "id": "uuid-v4",
          "filePath": "/home/user/docs/README.md",
          "displayName": "README.md",
          "fileContent": "...",
          "encoding": "utf-8",
          "lineEnding": "lf",
          "isPinned": true,
          "editorScrollTop": 0,
          "previewScrollTop": 0,
          "cursorOffset": 0,
          "selectionEnd": 0,
          "diskMtimeAtSave": 1730000000000,
          "activeHeadingId": "h2-bab-1",
          "outlineFilter": "all"
        }
      ],
      "activeTabId": "uuid-v4"
    }
  ],
  "activeWindowId": "uuid-v4",
  "findHistory": ["foo", "bar", "^#{1,3}\\s+"],
  "findOptions": {
    "matchCase": false,
    "matchWholeWord": false,
    "mode": "normal",
    "dotMatchesNewline": false,
    "wrapAround": true,
    "inSelection": false,
    "backward": false,
    "extendedUnicode": true
  }
}
```

`{userData}/bookmarks.json` (**BARU v1.7, schemaVersion 1**):

```jsonc
{
  "schemaVersion": 1,
  "files": [
    {
      "filePath": "/home/user/docs/README.md",
      "tags": [
        { "id": "tag-1", "label": "Wajib Revisi", "color": "#f59e0b" },
        { "id": "tag-2", "label": "Sudah Final", "color": "#16a34a" }
      ],
      "bookmarks": [
        {
          "id": "bm-1",
          "headingSlug": "bab-1-pendahuluan",
          "headingText": "Bab 1 Pendahuluan",
          "lineNumber": 42,
          "tagIds": ["tag-1"],
          "createdAt": 1730000000000,
          "note": ""
        }
      ]
    }
  ]
}
```

**Aturan migrasi:**
- `session.schemaVersion` v5 ke v6: tambah `activeHeadingId: null` dan `outlineFilter: 'all'` per tab. Migrasi di `SessionService.migrate`.
- `settings.schemaVersion` v4 ke v5: tambah `proofing` dan `outline`, tambah `activeHeadingId` di `uiState`. Migrasi di `SettingsService.migrate`. Nilai default proofing ON, outline follow `highlight+scroll`. REVISI 2: di dalam v5 yang sama, tambah `proofing.panelVisible = true` dan `proofing.panelHeight = 200` untuk file lama yang belum punya 2 field itu, dan tambah `uiState.isProofingPanelVisible = true`, `uiState.proofingPanelHeight = 200`, `uiState.bottomDockActiveTab = 'proofing'`. Tidak ada naik ke v6 untuk settings, karena ini tambah field di dalam v5 yang sama.
- `bookmarks.json` tidak ada ke v1: buat file kosong `{ schemaVersion: 1, files: [] }` saat pertama kali bookmark/tag dipakai.
- Env var divalidasi sebelum `app.whenReady()`; invalid ke `dialog.showErrorBox` + `app.exit(1)`.
- **`savedContent` TIDAK di-persist**, di-reload dari disk saat restore.
- **Proofing issue TIDAK di-persist**, dihitung ulang dari buffer saat tab aktif.


### ✅ Checklist Done — §9 Environment Variables / Konfigurasi

- [x] Env Core, Files, Tabs, Find, Recent, UI Defaults, i18n, Update, Tray, Multi-Window, Security, CI Signing jalan + fail-fast di boot. — ✅ DONE
- [ ] Env **Proofing (BARU v1.7, Revisi 2):** `DOCFLOW_PROOFING_ENABLED`, `DOCFLOW_PROOFING_GRAMMAR_ENABLED`, `DOCFLOW_PROOFING_SPELL_ENABLED`, `DOCFLOW_PROOFING_LANGUAGE`, `DOCFLOW_PROOFING_DEBOUNCE_MS`, `DOCFLOW_PROOFING_MAX_ISSUES`, `DOCFLOW_PROOFING_TIMEOUT_MS`, `DOCFLOW_PROOFING_PANEL_VISIBLE`, `DOCFLOW_PROOFING_PANEL_HEIGHT`. — ⏳ SISA (S2 + S5)
- [ ] Env **Outline Bookmark/Tag (BARU v1.7):** `DOCFLOW_OUTLINE_MAX_HEADINGS`, `DOCFLOW_OUTLINE_MAX_BOOKMARKS`, `DOCFLOW_OUTLINE_MAX_TAGS`, `DOCFLOW_BOOKMARKS_FILE`. — ⏳ SISA (S3)
- [ ] Migrasi runtime: `settings.json` v4→v5 (tambah `proofing`, `outline`, `activeHeadingId`), `session.json` v5→v6 (tambah `activeHeadingId` + `outlineFilter`), `bookmarks.json` tidak ada→v1. — ⏳ SISA (S2 + S3)


---

## 10. State Model (unified)

```typescript
// src/types/state.ts - shared main + renderer
export interface DocumentTab {
  id: string;
  filePath: string | null;
  displayName: string;
  fileContent: string;
  savedContent: string;          // runtime only
  diskMtime: number | null;
  dirty: boolean;
  encoding: 'utf-8' | 'utf-8-bom' | 'utf-16le';
  lineEnding: 'lf' | 'crlf' | 'cr';
  isPinned: boolean;             // v1.6: pinned dipaksa kiri, close guard
  editorScrollTop: number;
  previewScrollTop: number;
  cursorOffset: number;
  selectionEnd: number;
  activeHeadingId: string | null; // BARU v1.7
  outlineFilter: OutlineFilter;   // BARU v1.7
}

export interface WindowState {
  id: string;
  bounds: { width: number; height: number; x: number | null; y: number | null };
  tabs: DocumentTab[];
  activeTabId: string | null;
}

export interface FindState {
  query: string;
  replaceWith: string;
  matchCase: boolean;
  matchWholeWord: boolean;
  mode: 'normal' | 'extended' | 'regex';
  dotMatchesNewline: boolean;
  wrapAround: boolean;
  backward: boolean;
  inSelection: boolean;
  extendedUnicode: boolean;      // v1.6: \x{...} support
  isOpen: boolean;
  history: string[];
}

export interface FindResult {
  tabId?: string;
  filePath: string;
  lineNumber: number;
  columnStart: number;
  columnEnd: number;
  preview: string;
}

export interface UIState {
  zoomLevel: number;
  isPagedMode: boolean;
  autoScroll: boolean;
  syncScrollWithToc: boolean;
  viewMode: 'editor' | 'split' | 'preview';
  isTocVisible: boolean;
  tocWidth: number;
  toolbarScrollLeft: number;
  outlineFollowMode: 'off' | 'highlight' | 'highlight+scroll'; // BARU v1.7
  activeHeadingId: string | null; // BARU v1.7
  // REVISI 2: Bottom Dock. Mirror runtime dari settings.proofing.panelVisible dan panelHeight.
  isProofingPanelVisible: boolean;
  proofingPanelHeight: number;
  bottomDockActiveTab: 'proofing' | 'find' | 'findInFiles';
}

export interface UpdateState {
  status: 'idle' | 'checking' | 'available' | 'downloading' | 'ready' | 'error';
  availableVersion: string | null;
  downloadProgress: number;       // 0-100
  releaseNotes: string | null;
  lastCheckedAt: number | null;
  channel: 'stable' | 'beta';
}

export interface TrayConfig {
  enabled: boolean;
  minimizeOnClose: boolean;
  startMinimized: boolean;
}

export interface ProofingSettings {
  enabled: boolean; // master: false mematikan grammar dan spell, clear issue, hentikan timer
  spellcheckEnabled: boolean; // false hanya mematikan spellcheck native, grammar tetap jalan
  grammarEnabled: boolean; // false hanya mematikan rule engine grammar, spell tetap jalan
  language: 'auto' | 'id' | 'en';
  checkWhileTyping: boolean;
  // REVISI 2: panel dipisah dari mesin. false hanya sembunyikan panel, mesin tetap jalan.
  panelVisible: boolean;
  panelHeight: number; // 120 sampai 400, default 200
}

export type BottomDockTab = 'proofing' | 'find' | 'findInFiles';

export interface ProofingIssue {
  id: string;
  tabId: string;
  lineNumber: number;
  columnStart: number;
  columnEnd: number;
  message: string;
  severity: 'info' | 'warning' | 'error';
  suggestion?: string;
  ruleId: string;
}

export interface ProofingState {
  issuesByTabId: Record<string, ProofingIssue[]>;
  isChecking: boolean;
  lastCheckedAt: number | null;
  // REVISI 2: turunan dari ProofingSettings, bukan sumber kebenaran baru. isPanelVisible mirror panelVisible.
  isPanelVisible: boolean;
}

export interface OutlineItem {
  id: string;
  level: 1 | 2 | 3 | 4 | 5 | 6;
  text: string;
  lineNumber: number;
  slug: string;
  isActive: boolean;
  isBookmarked: boolean;
  tags: OutlineTag[];
}

export interface OutlineTag {
  id: string;
  label: string;
  color: string;
}

export interface OutlineBookmark {
  id: string;
  filePath: string | null;
  headingSlug: string;
  headingText: string;
  lineNumber: number;
  tagIds: string[];
  createdAt: number;
  note?: string;
  isStale?: boolean;
}

export type OutlineFilter =
  | { kind: 'all' }
  | { kind: 'bookmarked' }
  | { kind: 'tag'; tagId: string };

export interface OutlineState {
  itemsByTabId: Record<string, OutlineItem[]>;
  bookmarksByFilePath: Record<string, OutlineBookmark[]>;
  tagsByFilePath: Record<string, OutlineTag[]>;
  filter: OutlineFilter;
}

export interface SessionState {
  schemaVersion: 6;
  windows: WindowState[];
  activeWindowId: string | null;
  findHistory: string[];
  findOptions: Omit<FindState, 'query' | 'replaceWith' | 'isOpen' | 'history'>;
}

export interface AppSettings {
  schemaVersion: 5;
  theme: 'modern'|'academic'|'minimal'|'editorial'|'legal';
  fontSize: 'sm'|'md'|'lg';
  fontFamily: 'sans'|'serif'|'display'|'mono';
  pageSize: 'A4'|'Letter';
  marginSize: 'compact'|'normal'|'spacious';
  paperTone: 'white'|'cream'|'dark';
  showHeaderFooter: boolean;
  showPageNumbers: boolean;
  autoNumberHeadings: boolean;
  justifyText: boolean;
  windowBounds: { width: number; height: number; x: number|null; y: number|null };
  lastOpenedDir: string | null;
  lastExportDir: string | null;
  locale: 'auto' | 'id' | 'en';
  updateChannel: 'stable' | 'beta';
  autoCheckUpdates: boolean;
  tray: TrayConfig;
  proofing: ProofingSettings; // BARU v1.7
  outline: {
    followMode: 'off' | 'highlight' | 'highlight+scroll';
    defaultFilter: 'all' | 'bookmarked';
    showBookmarkOnlyToggle: boolean;
  }; // BARU v1.7
  uiState: UIState;
}

export interface BookmarksFile {
  schemaVersion: 1;
  files: Array<{
    filePath: string;
    tags: OutlineTag[];
    bookmarks: OutlineBookmark[];
  }>;
}
```

**Kunci integritas:**

| Kunci | File/Store | Menjamin |
| :--- | :--- | :--- |
| `tab.id` UNIQUE | `tabStore` | Identitas stabil untuk reorder |
| `tab.filePath` UNIQUE di tiap `window.tabs[]` | `tabStore` | Tidak ada duplikat file per window |
| `activeTabId` dalam `window.tabs[].id` | `tabStore` | Tab aktif valid |
| `tabs.length` kurang dari sama dengan `DOCFLOW_MAX_TABS` (30) | runtime | Anti DoS |
| `windows.length` kurang dari sama dengan `DOCFLOW_MAX_WINDOWS` (5) | `WindowManager` | Anti DoS multi-window |
| `tab.dirty === (tab.fileContent !== tab.savedContent)` | runtime | Invariant dirty per tab |
| `pinned tabs` selalu di depan non-pinned | `tabStore.moveTab` | Ordering invariant |
| `recent.path` UNIQUE | `recent.json` | Tidak ada duplikat |
| `recent` max 20 | `recent.json` | LRU eviction |
| `settings.schemaVersion` = 5 monotonic | `settings.json` | Gate migrasi |
| `session.schemaVersion` = 6 monotonic | `session.json` | Gate migrasi windows + outline filter |
| `bookmarks.schemaVersion` = 1 monotonic | `bookmarks.json` | Gate migrasi bookmark/tag |
| `update.status === 'ready'` ke `availableVersion != null` | `updateStore` | Consistency |
| `update.status === 'downloading'` ke `downloadProgress` dalam [0,100] | `updateStore` | Validasi zod |
| `settings.locale` dalam {auto, id, en} | `settings.json` | Validasi zod |
| `findState.mode` dalam {normal, extended, regex} | runtime | Validasi zod |
| `path.startsWith(userHome)` OR user pick | runtime | Anti path traversal |
| **Hooks count stabil per komponen** | runtime | Tidak ada hook kondisional |
| **Semua key `en/*.json` ada di `id/*.json`** | `i18next-parser` | i18n parity, termasuk proofing/outline/contextMenu |
| **Bookmark anchor bisa re-resolve** | `OutlineBookmarkService` | Slug + teks + lineNumber, stale ditandai bukan dihapus diam-diam |
| **Proofing issue derivatif** | `proofingStore` | Issue tidak dipersist, dihitung ulang dari buffer |
| **Outline active heading tunggal per tab** | `uiStore` + `outlineStore` | Hanya satu `activeHeadingId` per tab aktif |
| **Mesin vs panel proofing dipisah** | `proofingStore` + `settings.json` | `panelVisible = false` tidak boleh clear issue atau hentikan timer |
| **Satu tab Bottom Dock tampil** | `uiStore.bottomDockActiveTab` | Hanya 1 dari 3 tab tampil, tidak ada 3 panel bertumpuk |
| **Tinggi Bottom Dock valid** | `settings.json` | `panelHeight` dalam [120, 400], di luar itu clamp ke batas terdekat |


### ✅ Checklist Done — §10 State Model

- [x] `DocumentTab` (termasuk `isPinned`, scroll, cursor, selection), `WindowState`, `FindState`, `FindResult`, `UpdateState`, `TrayConfig`, `SessionState` dasar, `AppSettings` inti jalan. — ✅ DONE
- [x] `UIState` inti (zoom, paged, autoScroll, syncScrollWithToc, viewMode, TOC visible/width, toolbarScrollLeft) jalan. — ✅ DONE
- [ ] `UIState.outlineFollowMode` (`off | highlight | highlight+scroll`) + `UIState.activeHeadingId` + persist antar restart. — ⏳ SISA (S1)
- [ ] `ProofingSettings` (`spellcheckEnabled`, `grammarEnabled`, `language`, `checkWhileTyping`) + `ProofingIssue` + `ProofingState` (issues per tab, derivatif, tidak dipersist). — ⏳ SISA (S2)
- [ ] `OutlineItem` (`isActive`, `isBookmarked`, `tags`) + `OutlineTag` + `OutlineBookmark` + `OutlineFilter` + `OutlineState` + `BookmarksFile` v1. — ⏳ SISA (S3)
- [x] Kunci integritas inti (tab id/path unique, activeTab valid, MAX_TABS/WINDOWS, dirty invariant, pinned order, recent LRU, schema monotonic, hooks stabil, i18n parity inti) jalan. — ✅ DONE
- [ ] Kunci integritas baru: bookmark anchor bisa re-resolve, proofing issue derivatif, outline active heading tunggal per tab. — ⏳ SISA (S1 + S2 + S3)


---

## 11. Service Layer (unified)

### 11.1 `FileProvider` interface

```typescript
export interface ReadResult { content: string; size: number; mtime: number; encoding: 'utf-8'|'utf-8-bom'|'utf-16le'; }
export interface WriteOptions { encoding?: 'utf-8'|'utf-8-bom'|'utf-16le'; expectedMtime?: number|null; createBackup?: boolean; }
export interface WriteResult { path: string; size: number; mtime: number; }
export interface FileInfo { path: string; size: number; mtime: number; isFile: boolean; isSymlink: boolean; }
export interface Watcher { close(): Promise<void>; on(e: 'change'|'unlink'|'error', cb: (p: string)=>void): void; }

export interface FileProvider {
  readonly id: string;
  canHandle(path: string): boolean;
  read(path: string): Promise<ReadResult>;
  write(path: string, content: string, opts?: WriteOptions): Promise<WriteResult>;
  info(path: string): Promise<FileInfo | null>;
  exists(path: string): Promise<boolean>;
  watch(path: string): Promise<Watcher>;
}
```

### 11.2 Domain service (tunggal)

| File | Tanggung jawab |
| :--- | :--- |
| `FileService.ts` | Orchestrator: pilih provider, atomic write, mtime conflict, backup. |
| `RecentFilesService.ts` | CRUD recent, LRU cap 20, prune TTL, pinned. |
| `SettingsService.ts` | Baca/tulis `settings.json`, **migrate v4 ke v5 (proofing + outline + activeHeadingId)**. |
| `SessionService.ts` | Draft recovery 5s, restore multi-tab, **migrate v5 ke v6 (tambah activeHeadingId + outlineFilter per tab)**. |
| `OpenFileRouter.ts` | Normalisasi `argv`, `open-file` event, `app://` protocol. |
| `FileWatcher.ts` | Wrapper `chokidar` debounce 250ms; emit per tab via `tabId`. |
| `ContextMenuService.ts` | **Build native menu (editor/preview/tab/outline), 4 builder, state-aware disabled state, i18n-aware.** |
| `FileSearchService.ts` | glob (`fast-glob`) + readFile + regex/replace + dry-run + timeout. |
| `DialogService.ts` | Bungkus dialog native; mockable di e2e. |
| **`UpdateService.ts`** | **`electron-updater` orchestration: check, download, install, signature verify, channel switch, staged rollout.** |
| **`I18nService.ts`** | **Main-process translations (menu, tray, dialog labels); locale switch broadcast ke semua window.** |
| **`TrayService.ts`** | **Tray icon lifecycle, menu (i18n-aware), click behavior, minimize-to-tray.** |
| **`WindowManager.ts`** | **Multi-window lifecycle (create/destroy), tab transfer, session v6 coordination.** |
| **`ProofingService.ts`** | **BARU v1.7: rule engine grammar lokal + spellcheck bridge, debounce, timeout, cap issue.** |
| **`OutlineBookmarkService.ts`** | **BARU v1.7: baca/tulis `bookmarks.json` v1, anchor re-resolve, validasi tag, atomic write.** |
| `tabStore.ts` (zustand) | Tabs, activeTab, open/close/reorder/**pin**/save, close guard. |
| `uiStore.ts` (zustand) | `zoomLevel`, `isPagedMode`, `autoScroll`, `syncScrollWithToc`, `viewMode`, `isTocVisible`, `tocWidth`, **`outlineFollowMode`, `activeHeadingId`**. |
| `searchStore.ts` (zustand) | findState, findResults, findInFilesState, history. |
| **`updateStore.ts`** | **`UpdateState`: status, availableVersion, progress, releaseNotes.** |
| **`proofingStore.ts`** | **BARU v1.7: `issuesByTabId`, `isChecking`, proofing settings mirror.** |
| **`outlineStore.ts`** | **BARU v1.7: `itemsByTabId`, `bookmarksByFilePath`, `tagsByFilePath`, `filter`.** |
| `useScrollSync.ts` | Auto-scroll editor ke preview + preview ke editor. |
| `useOutlineSync.ts` | **BARU v1.7: scroll-spy heading + outline auto-scroll + klik outline.** |
| `useTabSession.ts` | Load/save/dirty orchestration per tab. |
| `useTabManager.ts` | Open/close/reorder/**pin**/activate + keyboard nav + reopen stack. |
| `useTabPersistence.ts` | Debounce 500ms ke `session:save`. |
| `useFindReplace.ts` | Find/replace di tab aktif (normal/extended/**extended-unicode**/regex). |
| `useFindInFiles.ts` | Find-in-files (IPC + streaming results). |
| `useContextMenu.ts` | **Menangkap `onContextMenu`, kirim IPC `app:showContextMenu` dengan payload lengkap.** |
| `useUiStatePersistence.ts` | Debounce 500ms ke `settings:set`. |
| **`useI18n.ts`** | **Wrapper `react-i18next` + IPC `i18n:setLocale` + listen `i18n:localeChanged`.** |
| **`useUpdate.ts`** | **Baca `updateStore`, trigger manual check, install.** |
| **`useMultiWindow.ts`** | **Detach tab, transfer tab, listen `window:tabTransferred`.** |
| **`useProofing.ts`** | **BARU v1.7: debounce cek, toggle enable/disable, lompat ke issue.** |
| **`useOutlineBookmarks.ts`** | **BARU v1.7: toggle bookmark, set tag, filter, re-resolve.** |

### 11.3 Pipeline: Save dengan konflik (per tab)

```text
tabStore.saveTab(activeTabId)
  -> IPC file:save({path, content, expectedMtime})
    -> zod.parse
    -> FileService.write(path, content, {expectedMtime})
        -> canHandle? else FILE_UNSUPPORTED
        -> fs.stat -> diskMtime
        -> if expectedMtime != null && diskMtime != expectedMtime -> { conflict:true, diskMtime }
        -> write `${path}.tmp` -> fs.rename -> fsync(dir)
        -> { ok:true, mtime }
  -> onConflict? ConflictDialog (Overwrite/Reload/Save As) - per tab
  -> onSuccess: tab.savedContent:=content; tab.dirty:=false; session:save debounced; recent:add
  -> Bookmark: jika filePath berubah (Save As), OutlineBookmarkService pindahkan bookmark dari path lama ke path baru
```

### 11.4 Pipeline: Find in Files

```text
searchStore.openFindInFiles()
  -> user pick directory + glob default '**/*.{md,markdown,txt}'
  -> IPC find:inFiles({rootDir, glob, query, opts})
    -> zod.parse
    -> FileSearchService.search():
        -> fast-glob(rootDir, {ignore: node_modules, dot:false})
        -> for each file (max 5MB, max 10.000 hasil):
            -> readFile
            -> buildRegExp(query, opts)   // normal/extended/extended-unicode/regex
            -> for each match: push { path, lineNumber, columnStart, columnEnd, preview }
            -> timeout per file 5s -> skip with warning
    -> { results, truncated }
  -> searchStore.setFindResults(results)
  -> FindInFilesPanel render -> klik -> tabStore.openTab(path) + scroll
```

### 11.5 Pipeline: Replace in Files (dry-run)

```text
IPC find:replaceInFiles({rootDir, glob, query, replaceWith, opts, dryRun:true})
  -> FileSearchService.replaceAll() returns { changes: [{path, count, diff}] }
  -> UI: dialog konfirmasi (menampilkan diff ringkas)
  -> IPC find:replaceInFiles({..., dryRun:false})
    -> for each file: atomic write (`.tmp` -> `rename` -> `fsync`)
```

### 11.6 Pipeline: Native Context Menu Lengkap (editor/preview/tab/outline)

Ini adalah upgrade terbesar dari v1.6. Di v1.6 hanya editor 4 item dan preview 2 item. Di v1.7 ada 4 builder terpisah dan payload state-aware.

```text
User right-click di Editor/Preview/Tab/Outline
  -> onContextMenu={(e)} -> e.preventDefault()
  -> useContextMenu(type, payload)   // type: 'editor' | 'preview' | 'tab' | 'outline'
    -> payload lengkap:
       { type, x, y, hasSelection, isEditable, tabId?,
         canUndo, canRedo, canPaste, cursorOffset, lineNumber,
         headingId?, headingText?, isBookmarked, tags, proofingEnabled,
         isLink?, linkUrl?, clipboardHasContent }
    -> IPC app:showContextMenu(payload)
      -> Main Process: ContextMenuService.buildTemplate() (i18n-aware + disabled state)
         -> buildEditorMenu() / buildPreviewMenu() / buildTabMenu() / buildOutlineMenu()
      -> Menu.popup({ window })
        -> Eksekusi aksi native (clipboard.copy, tab close, dst) atau kirim balik ke renderer via event untuk aksi renderer (bookmark, tag, proofing, lompat heading)
```

**Spesifikasi menu:**

**A. Editor, ada seleksi:**
Undo, Redo, separator, Cut, Copy, Paste, Paste as Plain Text, Delete, Select All, separator, Find, Replace, separator, Copy as Markdown, Copy as HTML, separator, Bold, Italic, Code, Link, separator, Bookmark Heading di Baris Ini, Add Tag, separator, Check Grammar di Seleksi, Toggle Proofing.

**B. Editor, tanpa seleksi:**
Undo, Redo, separator, Paste, Paste as Plain Text, Select All, separator, Find, Replace, separator, Bookmark Heading Terdekat, Add Tag, separator, Toggle Proofing.

**C. Preview:**
Copy, Copy as Markdown, Select All, separator, Copy Link Address (hanya jika klik link), Open Link in Browser (hanya jika klik link), separator, Go to Source di Editor, separator, Print / Export PDF, Toggle Proofing.

**D. Tab:**
Close, Close Others, Close to Right, Close to Left, separator, Pin/Unpin, Duplicate Tab, separator, Copy Full Path, Reveal in Folder, separator, Move to New Window.

**E. Outline / TOC:**
Go to Heading, separator, Copy Heading Text, Copy Heading Link, separator, Bookmark Heading / Remove Bookmark, Add Tag / Remove Tag, Filter by This Tag, separator, Expand All, Collapse All, separator, Show Bookmarked Only.

**Aturan menu:**
- Item yang tidak bisa dieksekusi tampil disabled, bukan hilang.
- Semua label lewat i18n, file `contextMenu.json` + `outline.json` + `proofing.json`.
- `canPaste` dicek di main via Electron clipboard, bukan dipercaya dari renderer.
- Aksi bookmark/tag/proofing dari menu native dikirim balik ke renderer karena state bookmark ada di renderer + `bookmarks.json`.
- Rate limit `app:showContextMenu` tetap max 5/detik.

### 11.7 Pipeline: Auto-Update

```text
Main process boot -> 30s delay -> UpdateService.scheduleCheck()
  -> electron-updater.autoUpdater.checkForUpdates()
    -> fetch https://releases.docflow.app/updates/stable/latest.yml
    -> verify signature (Authenticode/GPG) pada artifact
    -> if version > current: emit 'update-available' -> broadcast `update:status`
      -> renderer: updateStore.setState({status:'available', availableVersion})
      -> UpdateBanner muncul
  -> user klik "Restart to Update":
    -> IPC update:install
    -> electron-updater.quitAndInstall()
```

### 11.8 Pipeline: i18n Switch

```text
User: View -> Language -> English
  -> IPC i18n:setLocale('en')
    -> I18nService.setLocale('en')
    -> settings:set({locale:'en'}) (debounced)
    -> broadcast `i18n:localeChanged` ke semua window
  -> renderer: useI18n() mendengar event -> i18next.changeLanguage('en')
    -> re-render semua komponen (string berubah, termasuk proofing, outline, context menu)
  -> main: rebuild menu dengan label EN; rebuild tray menu; rebuild context menu template
```

### 11.9 Pipeline: Detach Tab (Multi-Window)

```text
User: drag tab keluar dari TabBar / menu tab -> "Move to New Window"
  -> useMultiWindow.detachTab(tabId)
  -> IPC window:detachTab({tabId, sourceWindowId})
    -> WindowManager.createWindow({initialTab: tabId})
      -> remove tab dari source window's tabStore (via renderer event)
      -> new BrowserWindow (shared preload)
      -> tabStore.hydrate([tab], activeTabId)
      -> session:save (debounced)
  -> WindowManager broadcast `window:tabTransferred` ke semua window
  -> source window re-render tanpa tab tersebut
  -> outlineStore dan proofingStore di window baru hydrate dari bookmarks.json + buffer tab
```

### 11.10 Pipeline: Outline Sync 3 Arah (BARU v1.7)

```text
Sumber scroll: editor | preview | outline-click
  -> useOutlineSync.onScroll(source, scrollTop)
    -> jika source adalah programatik (scroll lock aktif) -> abaikan, cegah feedback loop
    -> tentukan heading aktif:
       - Preview: IntersectionObserver pada h1-h6 di DocumentViewer, pilih heading dengan top terdekat di atas viewport
       - Editor: petakan scrollTop ke lineNumber via lineHeight, cari heading terakhir sebelum line itu
    -> set activeHeadingId di uiStore + outlineStore (per tab)
    -> jika outlineFollowMode === 'highlight+scroll':
       -> TableOfContents scrollIntoView({block:'nearest'}) ke item aktif
    -> ATURAN REVISI 2: larangan auto-scroll saat sumber outline-click DIHAPUS. Klik outline bukan pengecualian.
    -> jika sumber adalah preview dan autoScroll ON: editor scrollTop proporsional + snap ke heading terdekat
    -> jika sumber adalah editor dan autoScroll ON: preview scroll ke elementId heading aktif
  -> Klik outline (REVISI 2, wajib ensureVisible):
    -> handleTocClick(item) -> set activeHeadingId -> editor scroll ke lineNumber + preview scrollIntoView ke elementId + outline scrollIntoView({block:'nearest'}) ke item yang diklik
    -> Jika item yang diklik ter-filter atau parent collapsed, expand parent dulu, lalu ensureVisible. Jangan biarkan klik tidak menggerakkan outline.
```

### 11.11 Pipeline: Proofing (BARU v1.7)

```text
User ketik di editor -> tabStore.setBuffer
  -> useProofing debounce 500ms (hanya tab aktif, hanya jika proofing.enabled)
    -> Hitung apa yang dicek dari 2 flag terpisah, bukan 1 toggle:
       - Jika proofing.grammarEnabled = true, jalankan rule engine grammar ID/EN.
       - Jika proofing.spellcheckEnabled = true, jalankan spellcheck native.
       - Jika keduanya false tapi proofing.enabled = true, hasil 0 issue, bukan error.
       - Jika proofing.enabled = false, jangan cek sama sekali.
    -> IPC proofing:check({tabId, content, language}) atau cek lokal di renderer via grammarRules
      -> ProofingService: jalankan aturan ID/EN, timeout 1000ms, cap 200 issue
      -> kembalikan ProofingIssue[] (line, col, message, suggestion, ruleId)
    -> proofingStore.setIssues(tabId, issues)
  -> User klik issue di ProofingPanel di Bottom Dock -> useProofing.jumpToIssue(issue)
    -> tabStore.activateTab + editor scroll ke lineNumber + setSelectionRange + Bottom Dock tetap di bawah, tidak pindah ke samping
  -> User toggle master proofing OFF:
    -> IPC proofing:setEnabled(false) -> settings:set({proofing.enabled:false})
    -> proofingStore.clearIssues(tabId) + batalkan timer + matikan grammar dan spell
    -> Panel TETAP tampil dengan empty state + tombol hidupkan lagi. Dilarang return null.
  -> User toggle grammar saja OFF:
    -> IPC proofing:setGrammarEnabled(false) -> settings:set({proofing.grammarEnabled:false})
    -> Cek ulang tanpa grammar, issue grammar hilang, issue spell tetap ada. Spellcheck native tetap jalan.
  -> User toggle spell saja OFF:
    -> IPC proofing:setSpellEnabled(false) -> settings:set({proofing.spellcheckEnabled:false})
    -> Matikan spellcheck native saja, issue grammar tetap ada.
  -> User ganti bahasa:
    -> IPC proofing:setLanguage('id' | 'en' | 'auto') -> cek ulang dengan aturan bahasa baru
  -> User klik X di header panel:
    -> IPC proofing:setPanelVisible(false) -> settings:set({proofing.panelVisible:false})
    -> Hanya sembunyikan panel. Mesin tetap jalan, issue tetap dihitung, StatusBar tetap tampil jumlah issue. Untuk tampilkan lagi: Toolbar toggle panel, StatusBar klik indikator proofing, atau menu View ke Proofing Panel.
```

### 11.12 Pipeline: Outline Bookmark dan Tag (BARU v1.7)

```text
User klik tombol bookmark 24x24 di baris outline / chip tag di baris outline / context menu outline / context menu editor
  -> useOutlineBookmarks.toggleBookmark({filePath, headingSlug, headingText, lineNumber})
    -> outlineStore toggle optimistik
    -> IPC outline:toggleBookmark(payload) -> zod.parse
      -> OutlineBookmarkService: baca bookmarks.json v1 -> upsert/delete -> atomic write -> broadcast ke semua window
    -> TableOfContents re-render, ikon bookmark berubah
User tambah tag:
  -> useOutlineBookmarks.setTags({filePath, headingSlug, tagIds})
    -> IPC outline:setTags -> OutlineBookmarkService validasi tag (label tidak kosong, warna hex valid, max 20 per heading)
    -> atomic write bookmarks.json -> broadcast
User filter outline:
  -> outlineStore.setFilter({kind:'bookmarked'} atau {kind:'tag', tagId} atau {kind:'all'})
  -> TableOfContents filter items, StatusBar tampil filter aktif
  -> session:save debounced untuk outlineFilter per tab
Saat load dokumen:
  -> OutlineBookmarkService.reResolve(filePath, currentHeadings)
    -> untuk tiap bookmark: cari slug exact -> jika tidak ada, cari headingText terdekat -> update lineNumber -> jika tetap tidak ada, tandai isStale=true
```

### 11.13 Scheduler

| Task | Jadwal | Aksi |
| :--- | :--- | :--- |
| Draft autosave | debounce 1.5s idle | `session:save` |
| Draft recovery flush | tiap 5s saat dirty | `session:save` |
| Tab persistence | debounce 500ms | `session:save` |
| Recent prune | launch + `recent:add` | buang > 90 hari, cap 20 |
| Watcher reconcile | debounce 250ms | `file:changed` (per tabId) |
| Settings save | debounce 500ms | atomic write |
| Find-in-files timeout | per file 5s | skip + warn |
| **Update check** | **launch+30s, lalu tiap 1 jam (configurable)** | **`UpdateService.checkForUpdates`** |
| **Locale broadcast** | **saat `i18n:setLocale`** | **`i18n:localeChanged`** |
| **Proofing check** | **debounce 500ms setelah berhenti ketik, hanya tab aktif** | **`ProofingService.check`** |
| **Outline bookmark save** | **debounce 500ms setelah toggle bookmark/tag** | **`outline:save` ke `bookmarks.json`** |
| **Outline re-resolve** | **saat load tab + setelah edit besar (paste > 1000 baris)** | **`OutlineBookmarkService.reResolve`** |
| Log rotation | on write > 20MB | rotate 10 file |


### ✅ Checklist Done — §11 Service Layer

- [x] §11.1 `FileProvider`, §11.2 domain service inti, §11.3 save konflik, §11.4 Find in Files, §11.5 Replace in Files dry-run jalan. — ✅ DONE
- [x] §11.7 Auto-Update, §11.8 i18n Switch inti, §11.9 Detach Tab, §11.13 Scheduler inti jalan. — ✅ DONE
- [ ] §11.6 Context Menu Lengkap: 4 builder + payload state-aware + tipe `outline` + disabled state + i18n label baru. Kerangka 4 item lama jalan, isi lengkap belum. — ⏳ SISA (S4)
- [ ] §11.10 Outline Sync 3 Arah: `IntersectionObserver` di preview + mapping line→heading + outline `scrollIntoView({block:'nearest'})` + scroll lock anti feedback loop + throttle rAF. — ⏳ SISA (S1)
- [ ] §11.11 Proofing: debounce 500 ms (hanya tab aktif) + rule engine ID/EN + timeout 1000 ms + cap 200 issue + klik issue lompat + toggle OFF clear + matikan spellcheck native. — ⏳ SISA (S2)
- [ ] §11.12 Bookmark & Tag: toggle optimistik + IPC + atomic write `bookmarks.json` + validasi tag + filter + re-resolve + broadcast antar window. — ⏳ SISA (S3)


---

## 12. Routes dan API / Entry Points (unified)

**IPC channels (60, REVISI 2):**

| Grup | Channel |
| :--- | :--- |
| `file:*` (12) | `open`, `openPath`, `save`, `saveAs`, `saveDialog`, `info`, `exists`, `read`, `readBinary`, `writeBinary`, `watch`, `unwatch` |
| `recent:*` (5) | `list`, `add`, `remove`, `clear`, `pin` |
| `settings:*` (4) | `get`, `set`, `all`, `reset` |
| `session:*` (3) | `save`, `load`, `clear` (multi-window state bundled) |
| `window:*` (8) | `title`, `dirty`, `minimize`, `maximize`, `close`, `state`, **`newWindow`**, **`detachTab`** |
| `app:*` (4) | `version`, `platform`, `openFile`, `showContextMenu` |
| `dialog:*` (1) | `confirmUnsaved` |
| `shell:*` (2) | `showItemInFolder`, `openExternal` |
| `find:*` (3) | `inFiles`, `replaceInFiles`, `cancel` |
| **`update:*` (5)** | **`check`, `download`, `install`, `status`, `cancel`** |
| **`i18n:*` (2)** | **`getLocale`, `setLocale`** |
| **`tray:*` (3)** | **`show`, `hide`, `setTooltip`** |
| **`proofing:*` (6, BARU v1.7, REVISI 2)** | **`check`, `setEnabled`, `setGrammarEnabled`, `setSpellEnabled`, `setLanguage`, `setPanelVisible`** |
| **`outline:*` (2, BARU v1.7)** | **`toggleBookmark`, `setTags`** |

**Non-IPC entry points (renderer-local):**

| Entry | Fungsi |
| :--- | :--- |
| **TOC Click** | `TableOfContents` ke `useOutlineSync` |
| **Outline Scroll** | `TableOfContents` `onScroll` ke `useOutlineSync` (scroll-spy, bukan hanya klik) |
| **Preview Scroll** | `DocumentViewer` `onScroll` ke `useScrollSync` + `useOutlineSync` |
| **Editor Scroll** | `DocumentEditor` `onScroll` ke `useScrollSync` + `useOutlineSync` |
| **Zoom -/%/+ / Fit / Reset** | `FormattingToolbar` ke `uiStore.setZoomLevel` |
| **Paged ke Continuous** | `FormattingToolbar` ke `uiStore.togglePagedMode` |
| **Auto-scroll toggle** | `FormattingToolbar` ke `uiStore.toggleAutoScroll` |
| **TOC Sync toggle** | `FormattingToolbar` ke `uiStore.toggleSyncScrollWithToc` |
| **Outline Follow toggle** | `FormattingToolbar` / `TableOfContents` ke `uiStore.setOutlineFollowMode` |
| **Proofing toggle granular** | `FormattingToolbar` / `StatusBar` / menu Edit / header Bottom Dock ke `useProofing.toggle`, `toggleGrammar`, `toggleSpell`, `setLanguage`, `togglePanel` |
| **Bottom Dock tab** | `BottomDock` ke `uiStore.setBottomDockActiveTab` |
| **Copy MD** | `FormattingToolbar` ke `navigator.clipboard.writeText(buffer)` |
| **Right-click Editor/Preview/Tab/Outline** | `useContextMenu` ke IPC `app:showContextMenu` |
| **Theme/Font/Size/Page/Margin** | `FormattingToolbar` ke `settings:set` (debounced) |
| **Toggle ViewMode / TOC** | `FormattingToolbar` ke `uiStore.setViewMode` / `toggleToc` |
| **Tab activate/close/reorder/pin/detach** | `TabBar` / `TabItem` ke `tabStore.*` / `useMultiWindow.detachTab` |
| **Find bar open** | `Ctrl+F` ke `searchStore.openFind()` |
| **Find next/prev** | `Enter`/`Shift+Enter`/`F3`/`Shift+F3` ke `useFindReplace` |
| **Find in Files** | `Ctrl+Shift+F` ke `searchStore.openFindInFiles()` |
| **Pin toggle** | **`Ctrl+Shift+P`** ke `tabStore.togglePin(activeTabId)` |
| **Bookmark heading** | **`Ctrl+Shift+B`** ke `useOutlineBookmarks.toggleBookmarkForCursor()` |
| **Language switch** | `LanguageSwitcher` / menu View ke `i18n:setLocale` |
| **Check update** | menu Help ke `update:check` |
| **Tray click** | OS ke main `TrayService` ke toggle window visibility |

**Rate limits:**
- `file:*` write: minimal 300ms antar call per path.
- `settings:set`: debounce 500ms.
- `session:save`: debounce 500ms, hard-cap 4/detik.
- `recent:add`: max 10/detik.
- `window:dirty`: debounce 50ms.
- `shell:openExternal`: 1 per 500ms.
- `app:showContextMenu`: max 5/detik.
- `find:inFiles`: max 1 call / 500ms; `find:replaceInFiles` wajib dry-run dulu.
- **`update:check`: max 1 / 60s; `update:install` max 1 / 10s (mencegah double-click).**
- **`i18n:setLocale`: max 2 / detik.**
- **`window:newWindow` / `window:detachTab`: max 1 / detik (menghindari spam window).**
- **`tray:*`: max 5 / detik.**
- **`proofing:check`: max 1 / 500ms per tab, debounce, timeout 1000ms.**
- **`proofing:setGrammarEnabled` / `setSpellEnabled` / `setLanguage` / `setPanelVisible`: max 5 / detik, debounce settings 500ms. `setPanelVisible` tidak boleh memicu `clearIssues`.**
- **`outline:toggleBookmark` / `outline:setTags`: max 5 / detik, debounce save 500ms.**


### ✅ Checklist Done — §12 Routes dan API / Entry Points

- [x] IPC inti jalan: `file:*` (12), `recent:*` (5), `settings:*` (4), `session:*` (3), `window:*` (8), `app:*` dasar, `dialog:*` (1), `shell:*` (2), `find:*` (3), `update:*` (5), `i18n:*` (2), `tray:*` (3). Total inti **52 channel** jalan. — ✅ DONE
- [x] Entry renderer-local inti jalan: TOC klik, zoom, paged, auto-scroll toggle lama, TOC sync toggle lama, Copy MD, tab, find, pin, language, check update, tray. — ✅ DONE
- [ ] Perluas payload `app:showContextMenu` menjadi state-aware: `canUndo`, `canRedo`, `canPaste` (dicek di main via clipboard), `cursorOffset`, `lineNumber`, `headingId`, `isBookmarked`, `tags`, `proofingEnabled`, `isLink`, `linkUrl`. Tambah tipe `'outline'`. — ⏳ SISA (S4)
- [ ] Tambah `proofing:*` (6: `check`, `setEnabled`, `setGrammarEnabled`, `setSpellEnabled`, `setLanguage`, `setPanelVisible`) + `outline:*` (2: `toggleBookmark`, `setTags`) → total 60 channel. — ⏳ SISA (S2 + S3 + S5)
- [ ] Entry baru: `DocumentViewer.onScroll`, `TableOfContents.onScroll` + `onContextMenu('outline')`, toggle proofing (toolbar/StatusBar/menu Edit/context menu), toggle outline follow, bookmark heading `Ctrl+Shift+B`. — ⏳ SISA (S1 + S2 + S3 + S4)
- [x] Rate limit inti jalan. Rate limit baru (`proofing:check`, `outline:toggleBookmark/setTags`, `app:showContextMenu` 5/detik) ikut S2–S4. — ✅ DONE (inti) / ⏳ SISA (baru)


---

## 13. Core Flows (unified)

### 13.1 Open dari OS association (per tab)
1. Dbl-click `laporan.md` ke OS launch `docflow-studio "laporan.md"`.
2. `app.requestSingleInstanceLock()` false ke `second-instance` ke instance 2 quit.
3. `OpenFileRouter.extractPathsFromArgv` ke `FileService.read` ke `app:open-file` ke `tabStore.openTab(path)` (dedup by path) ke `recent:add`.
4. `OutlineBookmarkService` load bookmark/tag untuk path itu + `useOutlineSync` bangun daftar heading.

### 13.2 Save-in-place dengan konflik
1. Ctrl+S ke `tabStore.saveTab(activeTabId)` ke jika `filePath === null` ke Save As.
2. IPC `file:save` ke `FileService` cek mtime.
3. Konflik ke `ConflictDialog` Overwrite/Reload/Save As.
4. Sukses ke atomic write ke `savedContent := content` ke toast ke `session:clear` (per tab) ke `recent:add`.
5. Jika Save As ke path baru, pindahkan bookmark/tag dari path lama ke path baru.

### 13.3 Outline Sync 3 Arah (BARU v1.7, revisi total dari v1.6)
1. User scroll di editor: `useOutlineSync.onScroll('editor')` ke tentukan heading aktif dari lineNumber.
2. User scroll di preview: `useOutlineSync.onScroll('preview')` ke tentukan heading aktif via IntersectionObserver.
3. Heading aktif disimpan ke `uiStore.activeHeadingId` + `outlineStore`.
4. Jika `outlineFollowMode === 'highlight+scroll'`, panel outline auto-scroll ke item aktif dengan `scrollIntoView({block:'nearest'})`.
5. Jika `outlineFollowMode === 'highlight'`, outline hanya highlight tanpa auto-scroll.
6. Jika `outlineFollowMode === 'off'`, outline tidak ikut sama sekali.
7. Klik heading di `TableOfContents` ke `useOutlineSync.handleTocClick(item)`: editor `scrollTop := (lineNumber-1)*lineHeight`, preview `scrollIntoView({behavior:'smooth'})`, set `activeHeadingId`, lalu outline `scrollIntoView({block:'nearest'})` ke item yang diklik. REVISI 2: langkah outline ini wajib, terlepas dari followMode. Jika parent collapsed, expand dulu.
8. Jika `ui.syncScrollWithToc === false`, klik outline tetap lompat, tapi scroll editor/preview tidak mengubah outline.
9. Scroll lock: saat scroll programatik berjalan, sumber lain diabaikan sampai lock dilepas (max 300ms atau saat scroll selesai).

### 13.4 Toolbar UI dan Zoom
1. Klik `+`/`-` atau ubah Paged ke Continuous.
2. `FormattingToolbar` ke `uiStore.setXxx`.
3. `DocumentViewer` bereaksi via `transform: scale()`.
4. `useUiStatePersistence` debounce 500ms ke `settings:set`.

### 13.5 Auto-scroll Ketikan + Preview ke Editor (revisi v1.7)
1. User mengetik, `onScroll` di textarea.
2. Jika `ui.autoScroll` ON ke hitung heading aktif + persentase `scrollTop / (scrollHeight - clientHeight)` ke set `preview.scrollTop` proporsional, lalu snap ke heading terdekat kalau ada.
3. User scroll di preview: jika `autoScroll` ON, editor ikut ke lineNumber heading aktif.
4. Fallback persentase dipakai hanya kalau heading tidak ditemukan.

### 13.6 Close window dengan unsaved (multi-tab)
1. X / Alt+F4 ke `window.on('close')` ke cek semua `tab.dirty` di window tsb.
2. Jika ada dirty ke `dialog:confirmUnsaved` (Save All / Discard All / Cancel).
3. Jika `tray.minimizeOnClose` ON dan window bukan terakhir ke sembunyikan.
4. Jika window terakhir + `tray.minimizeOnClose` ON ke sembunyikan (app tetap di tray).
5. Jika window terakhir + minimize disabled ke quit app.

### 13.7 Crash recovery (multi-tab)
1. Tiap 5s saat dirty ke `SessionService.write` semua tab.
2. Crash ke launch ke `SessionService.read` (v6) ke `RecoveryPrompt` Restore All/Discard All/Open Original per tab.
3. Jika `diskMtime` mismatch saat restore ke prompt Reload / Keep Draft per tab.
4. Bookmark/tag tidak hilang saat crash karena `bookmarks.json` ditulis atomik terpisah dari session.

### 13.8 Toggle viewMode (regression X1)
1. User klik Editor Only ke `viewMode='editor'` ke `DocumentViewer` unmount.
2. Karena `useUIStore()` + `useTabStore()` + `useOutlineSync()` + `useProofing()` sudah top-level di `App.tsx`, hook count stabil.
3. Ulangi Split / Preview / Editor x 5 ke stabil.

### 13.9 Context Menu Lengkap (editor/preview/tab/outline) (revisi total v1.7)
1. Right-click ke `useContextMenu(type, payload lengkap)` ke IPC `app:showContextMenu`.
2. `ContextMenuService` build menu sesuai tipe (label dari `I18nService`, disabled state dari payload).
3. Menu native muncul, aksi dieksekusi OS/Electron atau dikirim balik ke renderer untuk bookmark/tag/proofing/lompat heading.
4. Lihat spesifikasi lengkap di §11.6. Di v1.6 hanya 4 item editor, di v1.7 wajib 4 builder + menu outline.

### 13.10 Toolbar Overflow dan Full UI Persistence
1. Resize window ke `FormattingToolbar` + `TabBar` scrollable.
2. `uiStore` menyimpan `toolbarScrollLeft` dan `tocWidth` dan `activeHeadingId` dan `outlineFollowMode`.
3. `useUiStatePersistence` debounce 500ms ke `settings:set`.

### 13.11 Open in New Tab
- Ctrl+O ke dialog ke `file:open` ke `tabStore.openTab(path)`.
- Jika `path` sudah ada di window tsb ke **fokus tab itu**.
- Jika `tabs.length === MAX_TABS` ke toast error.

### 13.12 Close Tab dengan Guard + Pinning
- `Ctrl+W` / `x` / middle-click ke `tabStore.closeTab(id)`.
- Jika `tab.isPinned` ke `dialog:confirmUnsaved` **Pinned** (Unpin dan Close / Cancel).
- Jika `tab.dirty` ke `dialog:confirmUnsaved` ke Save / Discard / Cancel.
- Setelah close ke `activeTabId` = tab terdekat (previous atau next).
- **"Close Others" / "Close to Right" / "Close to Left" melewati pinned tabs**.

### 13.13 Tab Drag-Reorder + Pin Ordering
- Drag via `@dnd-kit` ke `tabStore.moveTab(from, to)`.
- **Pinned tabs selalu di kiri**: `moveTab` menolak memindahkan pinned tab melewati non-pinned, dan sebaliknya.
- `useTabPersistence` debounce 500ms ke `session:save`.

### 13.14 Tab Context Menu
- Right-click tab ke `useContextMenu('tab')` ke native menu.
- Aksi: Close, Close Others, Close to Right, Close to Left, **Pin/Unpin**, Duplicate Tab, Copy Full Path, Reveal in Folder, **Move to New Window**.

### 13.15 Find dan Replace (Tab Aktif)
1. `Ctrl+F` ke `searchStore.openFind()`.
2. `Enter` ke cari next di `activeTab.fileContent` ke sorot + scroll.
3. `Replace` / `Replace All` ke `tabStore.setBuffer(activeTabId, ...)` ke mark dirty.
4. Mode normal/extended/**extended-unicode**/regex; invalid ke toast.

### 13.16 Find All in All Open Tabs
- Iterasi `tabStore.tabs[]` di window aktif ke grouped by tab di `FindResultsPanel`.
- Klik hasil ke `tabStore.activateTab(tabId)` + `scrollIntoView` + `setSelectionRange`.

### 13.17 Find in Files
1. `Ctrl+Shift+F` ke user pilih folder + glob ke IPC `find:inFiles`.
2. `FileSearchService` glob + read + regex (max 5 MB/file, 10.000 hasil, timeout 5s/file).
3. Hasil ke `findInFilesState` ke `FindInFilesPanel` render.
4. Klik hasil ke `tabStore.openTab(file)` + scroll.

### 13.18 Replace in Files (dry-run)
1. `Ctrl+Shift+F` panel ke tombol "Replace in Files" ke IPC dry-run.
2. `FileSearchService.replaceAll({dryRun:true})` ke list `{path, count, diff}`.
3. Dialog konfirmasi tampilkan diff ringkas ke konfirmasi ke dry-run:false ke atomic write.

### 13.19 Restore Session dengan Tabs dan Multi-Window (v1.7)
1. Launch ke `session:load` (v6) ke filter tabs: buang tab non-dirty tanpa path.
2. Untuk setiap `windows[]` ke `WindowManager.createWindow({bounds, tabs, activeTabId})`.
3. Jika `windows.length === 0` ke single empty window.
4. `session.schemaVersion === 5` ke migrasi ke v6 (tambah `activeHeadingId` + `outlineFilter`).
5. Jika file di disk berubah ke prompt Reload / Keep Draft per tab.
6. Setelah restore, `OutlineBookmarkService` re-resolve bookmark untuk tiap file.

### 13.20 Auto-Update Flow (v1.6, dipertahankan)
1. Launch + 30s ke `UpdateService.checkForUpdates()`.
2. `electron-updater` fetch feed ke signature verify.
3. Jika ada: broadcast `update:status` ke `UpdateBanner` muncul.
4. User klik "Restart to Update" ke `update:install` ke `quitAndInstall`.
5. Update terpasang ke launch ulang ke `about` menampilkan versi baru.

### 13.21 Locale Switch (v1.6, dipertahankan + perluasan)
1. Menu View ke Language ke English / Indonesia / Auto.
2. `i18n:setLocale` ke `I18nService.setLocale` ke broadcast ke semua window.
3. `useI18n()` mendengar ke `i18next.changeLanguage` ke re-render.
4. Menu native, tray menu, dan context menu di-rebuild dengan label locale baru.
5. `settings:set` menyimpan locale.
6. String proofing, outline, bookmark, tag, context menu ikut berubah, karena semua key ada di `proofing.json`, `outline.json`, `contextMenu.json`.

### 13.22 Tray (v1.6, dipertahankan)
1. App launch ke `TrayService.create()` ke icon di tray.
2. Klik kiri ke toggle window visibility.
3. Klik kanan ke menu (Show/Hide, New Tab, Recent, Check for Updates, Quit).
4. Minimize-to-tray ON ke window close ke hide, app tetap di tray.
5. Quit dari tray ke semua window close + app quit.

### 13.23 Detach Tab (v1.6, dipertahankan)
1. Drag tab keluar tab bar (drop zone = screen edge / outside window).
2. `useMultiWindow.detachTab(tabId)` ke IPC `window:detachTab`.
3. `WindowManager.createWindow` ke new BrowserWindow dengan tab tsb.
4. Tab dihapus dari source window; `session:save` debounce.
5. Broadcast `window:tabTransferred` ke semua window re-render.

### 13.24 Proofing Flow (BARU v1.7, REVISI 2: mesin vs panel dipisah, Bottom Dock)
1. User ketik, berhenti 500ms, `useProofing` cek tab aktif kalau `proofing.enabled` true. Cek grammar hanya kalau `grammarEnabled` true, cek spell hanya kalau `spellcheckEnabled` true.
2. `ProofingService` jalankan aturan, cap 200 issue, timeout 1000ms.
3. `ProofingPanel` di tab Proofing di Bottom Dock di bawah tampil daftar issue, StatusBar tampil jumlah issue + indikator proofing ON/OFF + indikator panel tampil atau tersembunyi.
4. Klik issue ke lompat ke lineNumber + sorot range. Bottom Dock tetap di bawah.
5. Toggle master OFF via Toolbar, StatusBar, menu Edit, context menu editor, atau header Bottom Dock: clear issue, hentikan timer, matikan grammar dan spell. Panel TETAP tampil dengan empty state + tombol Hidupkan Proofing. Dilarang hilang.
6. Toggle grammar saja OFF: cek ulang tanpa grammar, issue spell tetap ada. Toggle spell saja OFF: matikan spellcheck native saja, issue grammar tetap ada.
7. Toggle bahasa: cek ulang dengan aturan bahasa baru.
8. Klik X di header panel: hanya sembunyikan panel via `proofing:setPanelVisible(false)`. Mesin tetap jalan. Tampilkan lagi via Toolbar, StatusBar, atau menu View ke Proofing Panel.
9. Resize Bottom Dock: drag splitter, tinggi clamp 120 sampai 400, persist ke `proofing.panelHeight` debounce 500ms.
10. Toggle proofing ON lagi: cek ulang tab aktif.

### 13.25 Outline Bookmark dan Tag Flow (BARU v1.7, REVISI 2: bisa diklik dari baris)
1. User klik tombol bookmark 24x24 di baris outline, atau klik chip tag di baris outline, atau `Ctrl+Shift+B`, atau context menu outline/editor.
2. `outlineStore` toggle optimistik, lalu IPC `outline:toggleBookmark`, lalu `bookmarks.json` atomic write.
3. User tambah tag: pilih tag lama atau buat tag baru (label + warna), lalu IPC `outline:setTags`.
4. User filter outline: Semua / Bookmarked / per tag. Filter disimpan per tab ke `session.json` v6.
5. User klik bookmark di daftar Bookmarked: lompat ke heading di editor + preview + outline ensureVisible ke item itu.
6. Setelah edit besar, `OutlineBookmarkService.reResolve` update lineNumber bookmark atau tandai stale.

### 13.26 Outline Context Menu Flow (BARU v1.7)
1. Right-click item outline ke `useContextMenu('outline', {headingId, headingText, isBookmarked, tags})`.
2. Menu native outline muncul: Go to Heading, Copy Heading Text/Link, Bookmark/Remove Bookmark, Add/Remove Tag, Filter by This Tag, Expand/Collapse All.
3. Aksi bookmark/tag dikirim balik ke renderer, lalu ke IPC outline, lalu ke `bookmarks.json`.

### 13.27 Context Menu Editor dengan State (BARU v1.7)
1. Right-click editor dengan seleksi: `canUndo`, `canRedo`, `canPaste`, `isBookmarked` dihitung sebelum IPC.
2. Main bangun menu dengan disabled state yang benar: Copy disabled kalau tidak ada seleksi, Paste disabled kalau clipboard kosong.
3. Aksi formatting (Bold/Italic/Code/Link) memodifikasi buffer via `tabStore.setBuffer` dan tetap bisa undo via history editor.


### ✅ Checklist Done — §13 Core Flows

- [x] §13.1 Open dari OS, §13.2 Save konflik, §13.4 Toolbar/Zoom, §13.6 Close window unsaved, §13.7 Crash recovery inti, §13.8 Toggle viewMode (X1), §13.10 Toolbar overflow + persistence inti, §13.11 Open in New Tab, §13.12 Close Tab + pinning, §13.13 Drag-reorder + pin order, §13.14 Tab Context Menu, §13.15–§13.18 Find/Replace + Find in Files, §13.19 Restore Session inti, §13.20 Auto-Update, §13.21 Locale Switch inti, §13.22 Tray, §13.23 Detach Tab jalan. — ✅ DONE
- [ ] §13.3 Outline Sync 3 Arah (revisi total): editor→preview + preview→editor + editor/preview→outline highlight + auto-scroll. Klik outline ke editor+preview sudah jalan, sisanya belum. — ⏳ SISA (S1)
- [ ] §13.5 Auto-scroll Ketikan + Preview→Editor: editor→preview proporsional sudah jalan, preview→editor berbasis heading belum. Fallback persentase hanya kalau heading tidak ditemukan. — ⏳ SISA (S1)
- [ ] §13.9 Context Menu Lengkap: kerangka native jalan, isi lengkap + menu outline + disabled state belum. — ⏳ SISA (S4)
- [ ] §13.24 Proofing Flow Revisi 2: ketik→debounce→cek granular→Bottom Dock→klik issue lompat + toggle master/grammar/spell terpisah + X hanya sembunyikan panel + resize persist. — ⏳ SISA (S2 + S5)
- [ ] §13.25 Bookmark & Tag Flow Revisi 2: klik tombol bookmark 24x24 di baris / klik chip tag di baris / `Ctrl+Shift+B` / context menu → toggle → persist → filter → klik bookmark lompat + ensureVisible → re-resolve. — ⏳ SISA (S3 + S6)
- [ ] §13.26 Outline Context Menu Flow: right-click item outline → menu native outline → aksi bookmark/tag/filter. — ⏳ SISA (S3 + S4)
- [ ] §13.27 Context Menu Editor dengan State: `canUndo/canRedo/canPaste/isBookmarked` dihitung sebelum IPC, Copy disabled tanpa seleksi, Paste disabled kalau clipboard kosong. — ⏳ SISA (S4)


---

## 14. UI / Views (unified)

| View | Sumber | Catatan |
| :--- | :--- | :--- |
| `App.tsx` | `src/App.tsx` | **⭐ `useUIStore()`, `useTabStore()`, `useSearchStore()`, `useUpdateStore()`, `useI18n()`, `useUpdate()`, `useProofing()`, `useOutlineSync()`, `useOutlineBookmarks()` di top-level**; refs; `useTabManager`, `useKeyboardShortcuts`. |
| `FormattingToolbar` | `FormattingToolbar.tsx` | Lengkap + `overflow-x-auto custom-scrollbar` + **toggle proofing + toggle outline follow**. |
| `TabBar` | `TabBar.tsx` | **⭐ `overflow-x-auto` + `mask-image`; `@dnd-kit` sortable + drag-out-to-detach; `useContextMenu('tab')` top-level; pinned order enforced.** |
| `TabItem` | `TabItem.tsx` | **⭐ title, dirty `•`, close `×`, pin icon pin (jika `isPinned`), middle-click close.** |
| `FindReplaceBar` | `FindReplaceBar.tsx` | non-modal, collapsible; history dropdown; **`extendedUnicode` toggle**. |
| `BottomDock` | `BottomDock.tsx` | **REVISI 2: 1 container di bawah, 3 tab (Proofing, Find Results, Find in Files), hanya 1 tampil, tinggi 200 resizable 120 sampai 400, persist `proofing.panelHeight`, splitter, collapse header 32.** |
| `FindInFilesPanel` | `FindInFilesPanel.tsx` | grouped by file; tombol Replace in Files (dry-run). Tampil di dalam tab Find in Files di Bottom Dock. |
| `DocumentEditor` | `DocumentEditor.tsx` | `forwardRef`; `onScroll`; `onContextMenu` lengkap. |
| `DocumentViewer` | `DocumentViewer.tsx` | `forwardRef`; props `zoomLevel`, `isPagedMode`; `onScroll`; `onContextMenu`; `IntersectionObserver` untuk scroll-spy. |
| `TableOfContents` | `TableOfContents.tsx` | **`useUIStore()` + `useOutlineSync()` + `useOutlineBookmarks()` top-level; resizable width; tombol bookmark 24x24 bisa diklik per baris; chip tag bisa diklik untuk filter; filter; `onContextMenu('outline')`; auto-scroll ke item aktif; klik outline wajib ensureVisible.** |
| `OutlineTagFilter` | `OutlineTagFilter.tsx` | **BARU v1.7: filter Semua / Bookmarked / per tag + search outline.** |
| `ProofingPanel` | `ProofingPanel.tsx` | **BARU v1.7, REVISI 2: di dalam tab Proofing di Bottom Dock di bawah, bukan kolom kanan. Header berisi 3 toggle terpisah (master, grammar, spell) + pilih bahasa + tombol sembunyikan panel. Panel selalu tampil saat panelVisible true, termasuk empty state saat master OFF. Tombol X hanya sembunyikan panel.** |
| `TopNav` | `TopNav.tsx` | Tombol Save/Open; **`LanguageSwitcher`**. |
| `ExportModal` | `ExportModal.tsx` | **⭐ opsi PDF Vector (selectable) vs Raster (print quality)**. |
| `ZenReviewModal` | `ZenReviewModal.tsx` | Tidak berubah. |
| `CodeScriptModal` | `CodeScriptModal.tsx` | Tidak berubah. |
| `RecentFilesMenu` | - | Dropdown; sinkron native menu Open Recent. |
| `UnsavedChangesDialog` | - | Save/Discard/Cancel **per tab + Save All/Discard All**. |
| `ConflictDialog` | - | Overwrite/Reload/Save As. |
| `RecoveryPrompt` | - | Restore All/Discard All/Open Original per tab. |
| `StatusBar` | - | path + dirty • + **tab count + window count + locale** + encoding + lineEnding + cursor + zoom % + **proofing ON/OFF + jumlah issue + outline filter aktif**. |
| **`UpdateBanner`** | **`UpdateBanner.tsx`** | **⭐ "vX.Y.Z available - Restart to Update / Later / Skip this version".** |
| **`LanguageSwitcher`** | **`LanguageSwitcher.tsx`** | **⭐ dropdown ID / EN / Auto.** |
| `ErrorBoundary` | - | Bungkus top-level view. |
| Native Menu | `electron/menu.ts` | File/Edit/View/Window/Help; **View ke Language**; **Help ke Check for Updates**; **Edit ke Proofing + Bookmark**. |
| Tray Menu | `TrayService.ts` | Show Window, New Tab, Recent Files ke, Check for Updates, Quit. |

### 14.1 Catatan implementasi hooks dan UI (wajib)

**`App.tsx`**
```tsx
export default function App() {
  const uiState = useUIStore();               // top-level
  const tabState = useTabStore();             // top-level
  const search = useSearchStore();            // top-level
  const update = useUpdateStore();            // top-level
  const { locale } = useI18n();               // top-level
  const { editorRef, previewRef } = useScrollSync();
  const outline = useOutlineSync();           // BARU v1.7, top-level
  const proofing = useProofing();             // BARU v1.7, top-level
  const outlineBookmarks = useOutlineBookmarks(); // BARU v1.7, top-level
  useTabManager();
  useKeyboardShortcuts();
  useUpdate();
  const activeTab = tabState.tabs.find(t => t.id === tabState.activeTabId) ?? null;

  // REVISI 2: layout dikunci. Baris tengah flex, Bottom Dock di bawah, bukan di samping.
  // Dilarang menaruh ProofingPanel sebagai sibling sebelum DocumentViewer tanpa container.
  return (
    <div className="flex flex-col h-screen">
      <FormattingToolbar />
      <UpdateBanner status={update.status} version={update.availableVersion} />
      <FindReplaceBar />
      <TabBar />
      <div className="flex flex-1 min-h-0">
        <TableOfContents />
        {activeTab && uiState.viewMode !== 'preview' && (
          <DocumentEditor ref={editorRef} />
        )}
        {activeTab && uiState.viewMode !== 'editor' && (
          <DocumentViewer
            ref={previewRef}
            zoomLevel={uiState.zoomLevel}
            isPagedMode={uiState.isPagedMode}
            locale={locale}
          />
        )}
      </div>
      <BottomDock />
      <StatusBar />
    </div>
  );
}
```

**`TabBar.tsx`**
```tsx
export function TabBar() {
  const tabs = useTabStore(s => s.tabs);       // top-level
  const activeId = useTabStore(s => s.activeTabId);
  const { handleContextMenu } = useContextMenu('tab');  // top-level
  const { t } = useI18n();                     // top-level

  return (
    <div className="flex overflow-x-auto custom-scrollbar mask-fade whitespace-nowrap">
      {tabs.map(tab => (
        <TabItem key={tab.id} tab={tab} isActive={tab.id === activeId}
                 onContextMenu={handleContextMenu} label={t('tabs.item')} />
      ))}
    </div>
  );
}
```

**`TableOfContents.tsx` (BARU v1.7)**
```tsx
export function TableOfContents() {
  const uiState = useUIStore();               // top-level
  const outline = useOutlineSync();           // top-level
  const bookmarks = useOutlineBookmarks();    // top-level
  const { handleContextMenu } = useContextMenu('outline'); // top-level
  const { t } = useI18n();                    // top-level
  const listRef = useRef<HTMLDivElement>(null); // REVISI 2: ref untuk ensureVisible
  // Semua hook di atas, baru early return di bawah
  if (!uiState.isTocVisible) return null;
  return (
    <aside onContextMenu={handleContextMenu}>
      <OutlineTagFilter />
      <div ref={listRef}>
        {/* REVISI 2, tiap baris wajib: */}
        {/* 1. button teks heading: onClick handleTocClick, lalu ensureVisible ke item itu */}
        {/* 2. button bookmark 24x24: onClick toggleBookmark, aria-label, selalu tampil kalau bookmarked */}
        {/* 3. chip tag button: onClick filter ke tag itu, klik lagi kembali ke Semua */}
        {/* 4. keyboard: Enter dan Space aktifkan tombol yang fokus */}
      </div>
    </aside>
  );
}
```

**`FindReplaceBar.tsx`**
```tsx
export function FindReplaceBar() {
  const search = useSearchStore();             // top-level
  const { findNext, findPrev, replaceOne, replaceAll } = useFindReplace();
  const { t } = useI18n();                     // top-level
  if (!search.isOpen) return null;             // early return SETELAH semua hook
  return ( /* ... */ );
}
```

**`UpdateBanner.tsx`**
```tsx
export function UpdateBanner({ status, version }: { status: UpdateStatus; version: string | null }) {
  const { t } = useI18n();                     // top-level
  const { install } = useUpdate();             // top-level
  if (status !== 'available' && status !== 'ready') return null;  // setelah hook
  return ( /* ... */ );
}
```

**`ProofingPanel.tsx` (BARU v1.7)**
```tsx
export function ProofingPanel() {
  const proofing = useProofing();              // top-level
  const { t } = useI18n();                     // top-level
  // REVISI 2: DILARANG return null saat enabled false. Panel tetap tampil agar user bisa hidupkan lagi.
  // Jangan panggil hook kondisional di dalam daftar issue
  // if (!proofing.panelVisible) return null; // ini hanya di BottomDock, bukan di sini, dan hanya sembunyikan panel
  return (
    <section>
      {/* Header: master toggle, grammar toggle, spell toggle, select bahasa, tombol X sembunyikan panel */}
      {/* Empty state 1: master OFF -> teks OFF + tombol Hidupkan Proofing */}
      {/* Empty state 2: master ON tapi 0 issue -> teks Tidak ada issue */}
      {/* Daftar issue, klik ke jumpToIssue */}
    </section>
  );
}

export function BottomDock() {
  const uiState = useUIStore();               // top-level
  const proofing = useProofing();             // top-level
  const search = useSearchStore();            // top-level
  // Semua hook di atas, baru early return di bawah
  if (!uiState.isProofingPanelVisible && uiState.bottomDockActiveTab === 'proofing') return null;
  // Bottom Dock selalu di bawah, tinggi proofingPanelHeight, resizable 120 sampai 400
  // Tab: Proofing | Find Results | Find in Files, hanya 1 tampil
  return ( /* <BottomDockTabs /> + tab aktif */ );
}
```

**ESLint:** `react-hooks/rules-of-hooks: error`, `react-hooks/exhaustive-deps: warn`.


### ✅ Checklist Done — §14 UI / Views

- [x] `App.tsx`, `TabBar`, `TabItem`, `FindReplaceBar`, `FindResultsPanel`, `FindInFilesPanel`, `DocumentEditor` dasar, `TopNav`, `ExportModal`, `ZenReviewModal`, `CodeScriptModal`, `RecentFilesMenu`, `UnsavedChangesDialog`, `ConflictDialog`, `RecoveryPrompt`, `StatusBar` inti, `UpdateBanner`, `LanguageSwitcher`, `ErrorBoundary`, Native Menu inti, Tray Menu jalan. — ✅ DONE
- [x] `DocumentEditor`: `forwardRef`, `onScroll`, `onContextMenu` kerangka jalan (isi menu 4 item). — ✅ DONE (kerangka)
- [x] `TableOfContents`: daftar heading + tombol Sync + resizable width jalan (sesuai screenshot: tanpa bookmark/tag/filter). — ✅ DONE (daftar)
- [ ] `TableOfContents` interaktif Revisi 2: tombol bookmark 24x24 bisa diklik per baris, chip tag bisa diklik per baris untuk filter, search/filter outline, tombol filter Bookmarked, `onContextMenu('outline')`, ref container + auto-scroll ke item aktif + highlight + klik outline wajib ensureVisible. — ⏳ SISA (S1 + S3 + S4 + S6)
- [ ] `DocumentViewer`: tambah `onScroll` + ref heading + `IntersectionObserver` scroll-spy. Preview saat ini tidak kelihatan punya pengait aktif ke outline. — ⏳ SISA (S1)
- [ ] `ProofingPanel` Revisi 2: di Bottom Dock di bawah, daftar issue per tab aktif, klik lompat + sorot range, 3 toggle di header (master, grammar, spell) + pilih bahasa + tombol X sembunyikan panel, empty state saat master OFF dengan tombol hidupkan lagi. Panel tidak boleh hilang. — ⏳ SISA (S2 + S5)
- [ ] `OutlineTagFilter`: filter Semua / Bookmarked / per tag + search outline. — ⏳ SISA (S3)
- [ ] `FormattingToolbar` Revisi 2: tambah toggle master proofing + toggle panel proofing + toggle outline follow, tetap overflow-scroll. — ⏳ SISA (S1 + S2 + S5)
- [ ] `StatusBar` Revisi 2: tambah indikator proofing ON/OFF + jumlah issue + indikator panel tampil atau tersembunyi (klik untuk tampilkan lagi) + filter outline aktif. — ⏳ SISA (S1 + S2 + S3 + S5)
- [x] §14.1 hooks top-level untuk komponen inti jalan. Hook proofing / outline / outline-bookmarks harus top-level juga saat S1–S3 dikerjakan. — ✅ DONE (inti) / ⏳ SISA (baru)


---

## 15. Security dan Reliability

| Area | Tindakan |
| :--- | :--- |
| Renderer isolation | `contextIsolation`, `sandbox`, `nodeIntegration:false`, `webSecurity:true`. |
| Preload bridge | Hanya `window.docflow.*` typed. |
| IPC validation | zod per channel; reject `IPC_INVALID`. Termasuk `proofing:*` dan `outline:*`. |
| Path traversal | `path.resolve` + `startsWith(userHome)`; tolak di luar dialog. Termasuk `filePath` di `bookmarks.json`. |
| Malicious Markdown | DOMPurify sebelum `dangerouslySetInnerHTML`. |
| CSP | `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self' https://releases.docflow.app`. |
| External links | `shell.openExternal` whitelist host. |
| File size DoS | Hard-reject > 50 MB. |
| Find-in-files DoS | max 5 MB/file, 10.000 hasil, timeout 5s/file, reject symlink. |
| Regex ReDoS | timeout per file; input regex validasi dulu; no catastrophic backtracking warning. |
| Atomic write | `.tmp` ke `rename` ke `fsync(dir)`. Berlaku juga untuk `bookmarks.json`. |
| Bulk replace safety | Wajib `dryRun:true` dulu; diff preview; atomic write per file. |
| External edit race | `expectedMtime` compare + `ConflictDialog` **per tab**. |
| DOM sync safety | Jika `elementId`/slug tidak ditemukan ke noop. |
| Native Context Menu safety | Cut/Paste hanya jika `isEditable`; sanitasi input clipboard. `canPaste` dicek di main, bukan dipercaya dari renderer. |
| **Outline tag safety** | Label tag di-escape dan disanitasi sebelum render. Warna tag divalidasi hex. Label tag tidak boleh berisi HTML/script. |
| **Proofing safety** | Suggestion grammar di-escape sebelum render. Rule engine timeout 1000ms, cap 200 issue, tidak boleh kirim isi dokumen keluar. |
| **Bookmark safety** | `filePath` di bookmark divalidasi path traversal. Note bookmark di-escape. Bookmark stale ditandai, bukan dieksekusi sebagai path. |
| Window Bounds safety | Restore validasi `x`/`y` di `screen.getDisplayMatching`. |
| Tab DoS | `DOCFLOW_MAX_TABS=30`; reject saat exceed. |
| **Multi-window DoS** | **`DOCFLOW_MAX_WINDOWS=5`; reject `window:newWindow` / `window:detachTab` saat exceed.** |
| **Outline DoS** | Maks 5000 heading untuk scroll-spy, maks 500 bookmark per file, maks 100 tag per file. |
| **Proofing DoS** | Debounce 500ms, timeout 1000ms, cap 200 issue per tab, hanya tab aktif yang dicek. |
| **Update safety** | **Signature verify wajib (`DOCFLOW_UPDATE_REQUIRE_SIGNATURE=true`); feed HTTPS only; staged rollout.** |
| **i18n safety** | **Tidak ada `eval` di translation values; `i18next` escape default; JSON schema validation.** |
| **Tray safety** | **Tidak ada data sensitif di tooltip/menu; tooltip hanya nama app + versi.** |
| Hooks integrity | `react-hooks/rules-of-hooks: error`; regression test toggle viewMode + tab + locale + proofing + outline filter. |
| Log rotation | 10 file x 20 MB; tidak log isi Markdown, query find, isi bookmark note, locale user, atau update cert. |
| Privilege | Non-root; NSIS per-user default. |
| Ingress | Tidak ada HTTP listener; hanya `127.0.0.1:5173` dev. |
| Crash recovery | `session.json` v6 + prompt restore per tab + per window + `bookmarks.json` atomik. |
| Updater | Signature verify, HTTPS `latest.yml`, staging %, no downgrade attack. |
| Fuse (Linux) | AppImage butuh `libfuse2` (dokumentasi user). |
| **Signing keys** | **Tidak pernah di repo; hanya CI secrets; di-mount read-only saat build.** |


### ✅ Checklist Done — §15 Security dan Reliability

- [x] Renderer isolation, preload bridge, IPC validation inti, path traversal inti, DOMPurify Markdown, CSP inti, external links whitelist, file size DoS, find-in-files DoS, regex ReDoS, atomic write inti, bulk replace safety, external edit race, DOM sync safety, context menu safety inti (Cut/Paste hanya jika `isEditable`), window bounds, tab DoS, multi-window DoS, update safety, i18n safety inti, tray safety, hooks integrity inti, log rotation, privilege, ingress, crash recovery inti, updater, fuse, signing keys jalan. — ✅ DONE
- [ ] **Outline tag safety:** label tag di-escape + disanitasi sebelum render, warna hex divalidasi, label tidak boleh berisi HTML/script. — ⏳ SISA (S3)
- [ ] **Proofing safety:** suggestion grammar di-escape sebelum render, timeout 1000 ms, cap 200 issue, tidak kirim isi dokumen keluar, tidak log isi Markdown. — ⏳ SISA (S2)
- [ ] **Bookmark safety:** `filePath` bookmark divalidasi path traversal, note di-escape, stale ditandai bukan dieksekusi sebagai path. — ⏳ SISA (S3)
- [ ] **Context menu safety lanjutan:** `canPaste` dicek di main via Electron clipboard, bukan dipercaya dari renderer. — ⏳ SISA (S4)


---

## 16. Build, Deploy, CI/CD

### 16.1 Pipeline build

```bash
set -euo pipefail
pnpm exec vite build --outDir dist/renderer
pnpm exec electron-vite build
node scripts/verify-build.ts        # CSP + no-devtools + i18n missing-keys + tab/find sanity + proofing/outline sanity
pnpm exec electron-builder --win --linux --x64 --arm64 --publish never \
  --config electron-builder.yml

# Signing (Windows)
pwsh scripts/sign-windows.ps1 -Path "release/DocFlowStudio-1.7.0-x64.exe"

# Signing (Linux)
bash scripts/sign-linux.sh "release/DocFlowStudio-1.7.0-x64.AppImage"
bash scripts/sign-linux.sh "release/DocFlowStudio-1.7.0-arm64.AppImage"

# Checksums dan update manifest
sha256sum release/*.{exe,AppImage,deb} > release/SHA256SUMS
node scripts/gen-update-manifest.ts --channel stable --out release/latest.yml
```

### 16.2 `electron-builder.yml` (ringkas)

```yaml
appId: id.docflow.studio
productName: DocFlow Studio
directories: { output: release, buildResources: build }
files: [ "dist/**/*", "package.json" ]
extraMetadata: { main: dist/main/main.js }
asar: true
publish:
  provider: generic
  url: https://releases.docflow.app/updates/${env.DOCFLOW_UPDATE_CHANNEL}
  channel: ${env.DOCFLOW_UPDATE_CHANNEL}
win:
  target:
    - { target: nsis,     arch: [x64] }
    - { target: portable, arch: [x64] }
  icon: build/icon.ico
  requestedExecutionLevel: asInvoker
  signAndEditExecutable: true
nsis:
  oneClick: false
  perMachine: false
  allowToChangeInstallationDirectory: true
  include: build/installer.nsh
fileAssociations:
  - { ext: md,       name: Markdown Document, mimeType: text/markdown, role: Editor }
  - { ext: markdown, name: Markdown Document, mimeType: text/markdown, role: Editor }
  - { ext: txt,      name: Text Document,     mimeType: text/plain,    role: Editor }
linux:
  target:
    - { target: AppImage, arch: [x64, arm64] }
    - { target: deb,      arch: [x64] }
  category: Office
  icon: build/icon.png
  mimeTypes: [text/markdown, text/plain]
  desktop:
    entry:
      Name: DocFlow Studio
      Comment: Markdown authoring dan export
      MimeType: text/markdown;text/plain;
      Exec: docflow-studio %U
      Categories: Office;TextEditor;
```

### 16.3 CI (`release.yml`)
- Trigger: tag `v*.*.*` atau `workflow_dispatch`.
- Matrix: `[windows-latest, ubuntu-22.04]` x Node 20.18 x pnpm 9.12.
- Steps: install ke lint ke typecheck ke `test:unit` ke build ke **sign** (Authenticode/GPG dari secrets) ke **gen latest.yml** ke `test:e2e` (xvfb Ubuntu) ke package ke upload release + `SHA256SUMS` + `latest.yml`.
- Verifikasi: ukuran < 240 MB, smoke e2e lulus, `verify-build.ts` lulus (**CSP + no-devtools + i18n missing-keys + signature presence check + proofing/outline sanity**), `latest.yml` valid schema.


### ✅ Checklist Done — §16 Build, Deploy, CI/CD

- [x] Pipeline build (Vite + electron-vite + electron-builder), signing Windows/Linux, checksums + `latest.yml`, `electron-builder.yml`, CI `release.yml` (matrix Win/Linux, lint, typecheck, unit, build, sign, e2e, package, upload) jalan. — ✅ DONE
- [ ] `verify-build.ts`: tambah sanity proofing/outline (CSP + no-devtools + i18n missing-keys + tab/find sanity + proofing/outline sanity). — ⏳ SISA (S2 + S3)
- [ ] CI e2e: tambah spec outline-sync-3way, proofing, outline-bookmark-tag, context-menu-outline. — ⏳ SISA (S1 + S2 + S3 + S4)


---

## 17. Testing Checklist (unified)

### 17.1 Unit
- [x] `FileService.write` atomik (kill mid-write ke file utuh, `.tmp` tersisa). — ✅ DONE
- [x] `FileService.write` conflict detection (`expectedMtime` mismatch). — ✅ DONE
- [x] `RecentFilesService.add` dedup + cap 20. — ✅ DONE
- [x] `RecentFilesService.prune` > 90 hari. — ✅ DONE
- [ ] **`SettingsService.migrate` v4 ke v5 menambahkan `proofing`, `outline`, `activeHeadingId`.** — ⏳ SISA v1.7 (lihat §0)
- [ ] **`SessionService.migrate` v5 ke v6: tambah `activeHeadingId` + `outlineFilter` per tab.** — ⏳ SISA v1.7 (lihat §0)
- [ ] **`OutlineBookmarkService` migrate tidak ada ke v1: buat `bookmarks.json` kosong.** — ⏳ SISA v1.7 (lihat §0)
- [x] `SessionService` idempotent. — ✅ DONE
- [x] `OpenFileRouter` parse argv Win/Linux. — ✅ DONE
- [x] `markdownParser` heading ID unik. — ✅ DONE
- [x] `documentStats`, `docExport`, `pdfExport` regression pass. — ✅ DONE
- [ ] `ContextMenuService.buildTemplate` menghasilkan menu editor/preview/tab/outline yang benar, dengan disabled state yang benar. — ⏳ SISA v1.7 (lihat §0)
- [x] `FileSearchService.search` glob + regex + timeout. — ✅ DONE
- [x] `FileSearchService.replaceAll` dry-run tidak menulis file. — ✅ DONE
- [x] `searchRegex.buildRegExp` normal/extended/regex + escape + invalid ke thrown error. — ✅ DONE
- [x] **`searchRegex` extended-unicode: `\x{1F600}` ke emoji, `\u{0041}` ke A, `\U{0001F600}` ke emoji.** — ✅ DONE
- [x] **`UpdateService.checkForUpdates` dengan mock `electron-updater` ke emit `update-available` saat versi baru.** — ✅ DONE
- [x] **`UpdateService` menolak install jika signature invalid.** — ✅ DONE
- [x] **`I18nService` fallback `en` jika key tidak ada di `id`.** — ✅ DONE
- [ ] **`I18nService` menghasilkan label menu yang benar untuk ID/EN, termasuk proofing/outline/contextMenu.** — ⏳ SISA v1.7 (lihat §0)
- [x] **`WindowManager.createWindow` menghormati `DOCFLOW_MAX_WINDOWS`.** — ✅ DONE
- [x] **`WindowManager.detachTab` memindahkan tab state + bounds.** — ✅ DONE
- [x] **`pdfExport` vektor menghasilkan PDF dengan `pdf-lib` (teks selectable, ukuran < raster).** — ✅ DONE
- [ ] **`grammarRules` ID: kapitalisasi awal kalimat, spasi ganda, pengulangan kata, tanda baca.** — ⏳ SISA v1.7 (lihat §0)
- [ ] **`grammarRules` EN: kapitalisasi, spasi ganda, pengulangan kata.** — ⏳ SISA v1.7 (lihat §0)
- [ ] **`grammarRules` timeout dan cap issue bekerja, tidak hang pada dokumen panjang.** — ⏳ SISA v1.7 (lihat §0)
- [x] **`outlineParser` menghasilkan slug stabil, level benar, lineNumber benar.** — ✅ DONE
- [ ] **`OutlineBookmarkService.reResolve`: slug berubah ke cari teks, teks tidak ada ke tandai stale.** — ⏳ SISA v1.7 (lihat §0)
- [ ] **`OutlineBookmarkService` validasi tag: label kosong ditolak, warna non-hex ditolak, max tag per heading ditegakkan.** — ⏳ SISA v1.7 (lihat §0)
- [ ] **`ContextMenuService` payload outline: `isBookmarked` dan `tags` memengaruhi label Bookmark/Remove Bookmark.** — ⏳ SISA v1.7 (lihat §0)

### 17.2 Integration dan UI Logic (termasuk X1 + tabs + find + i18n + update + multi-window + outline + proofing + bookmark)
- [x] `file:open` ke `file:save` byte-identik. — ✅ DONE
- [x] `recent:list` urut `lastOpenedAt` desc. — ✅ DONE
- [x] `settings:set` merge tidak hapus field lain. — ✅ DONE
- [x] Watcher eksternal ke `file:changed` kurang dari sama dengan 500ms per tab. — ✅ DONE
- [ ] IPC invalid payload tidak crash main, termasuk `proofing:*` dan `outline:*`. — ⏳ SISA v1.7 (lihat §0)
- [x] Close dirty tab ke `confirmUnsaved` Save/Discard/Cancel. — ✅ DONE
- [x] Tabs: buka 5 tab, close 1 tengah ke `activeTabId` pindah ke tetangga. — ✅ DONE
- [x] Tabs: buka path sama 2x ke fokus tab pertama. — ✅ DONE
- [x] Tabs: `Ctrl+W` close tab dirty ke prompt. — ✅ DONE
- [x] Tabs: drag-reorder tab A ke B ke urutan berubah, `session:save`. — ✅ DONE
- [x] Tabs: exceed `MAX_TABS` (30) ke toast error. — ✅ DONE
- [x] **Tabs: `isPinned=true` ke tidak dapat di-close dengan "Close Others"; visual pin icon muncul.** — ✅ DONE
- [x] **Tabs: `Ctrl+Shift+P` toggle pin; pinned tab dipaksa kiri.** — ✅ DONE
- [x] Tabs persistence: set 3 tab ke restart ke 3 tab ter-restore. — ✅ DONE
- [x] **Multi-window: detach tab ke window baru dengan 1 tab; source window tanpa tab tsb.** — ✅ DONE
- [x] **Multi-window: exceed `MAX_WINDOWS` (5) ke toast error.** — ✅ DONE
- [x] **Multi-window: restart dengan 2 window ke 2 window ter-restore dengan tab masing-masing.** — ✅ DONE
- [x] **Multi-window: tab transfer drag dari window A ke B ke pindah.** — ✅ DONE
- [x] Find: `Ctrl+F` buka bar, ketik "foo", `Enter` ke next. `Shift+Enter` ke prev. — ✅ DONE
- [x] Find mode normal: escape regex meta. — ✅ DONE
- [x] Find mode extended: `\n` cocok baris baru, `\t` cocok tab. — ✅ DONE
- [x] **Find mode extended-unicode: `\x{1F600}` cocok emoji.** — ✅ DONE
- [x] Find mode regex: `^#{1,3}\s+.+$` cocok H1-H3. Invalid regex ke toast. — ✅ DONE
- [x] Find case-sensitive toggle bekerja. — ✅ DONE
- [x] Match whole word: "it" tidak cocok "hitch". — ✅ DONE
- [x] Wrap-around: next dari match terakhir ke match pertama. — ✅ DONE
- [x] In selection: hanya cocok dalam selection. — ✅ DONE
- [x] Replace All: 3 match ke semua ter-replace; `Ctrl+Z` restore (undo sekali). — ✅ DONE
- [x] Find All in Tabs: 2 tab dengan "foo" ke grouped, klik ke activate. — ✅ DONE
- [x] Find in Files: pilih folder 3 file, cari "TODO" ke hasil semua file. — ✅ DONE
- [x] Replace in Files: dry-run tampil diff, konfirmasi ke 3 file ter-replace. — ✅ DONE
- [x] Find history: 20 query persist antar restart. — ✅ DONE
- [x] TOC Sync: klik H2 ke `textarea.scrollTop` tepat + `<h2 id>` scrollIntoView. — ✅ DONE
- [x] TOC Sync OFF: klik TOC tidak mengubah outline follow, tapi tetap lompat. — ✅ DONE
- [x] Auto-scroll: ketik sampai bawah ke preview proporsional. — ✅ DONE
- [x] Zoom: `+`/`-` transform preview; state persist. — ✅ DONE
- [x] Paged Mode: padding + shadow berubah. — ✅ DONE
- [x] Copy MD: clipboard sama dengan buffer persis. — ✅ DONE
- [ ] Context Menu Editor/Preview/Tab/Outline: native menu muncul dengan opsi tepat dan disabled state tepat. — ⏳ SISA (lengkap). DONE: menu native muncul. SISA: isi lengkap + disabled state benar + menu outline.
- [x] Toolbar dan Tab Overflow: resize < 1024px ke scrollable. — ✅ DONE
- [ ] UI Persistence: `viewMode`, `tocWidth`, `toolbarScrollLeft`, `outlineFollowMode`, `activeHeadingId` persist. — ⏳ SISA v1.7 (lihat §0)
- [ ] **i18n: switch ke EN ke semua label UI, menu native, tray menu, context menu, proofing, outline berubah; switch balik ke ID.** — ⏳ SISA v1.7 (lihat §0)
- [x] **i18n: `auto` locale ke mengikuti `app.getLocale()`; fallback `en`.** — ✅ DONE
- [x] **i18n: locale persist antar restart.** — ✅ DONE
- [x] **Update: mock feed baru ke `UpdateBanner` muncul; klik Restart ke install; launch ke versi baru.** — ✅ DONE
- [x] **Update: signature invalid ke install ditolak + toast error.** — ✅ DONE
- [x] **Tray: klik kanan tray ke menu muncul; klik Show ke window muncul.** — ✅ DONE
- [x] **Tray: minimize-to-tray ON ke close window ke sembunyi; klik tray ke muncul lagi.** — ✅ DONE
- [x] **PDF Vector: export ke teks selectable (uji copy-paste), ukuran < raster.** — ✅ DONE
- [x] **PDF Raster fallback: export dengan layout kompleks ke raster (image).** — ✅ DONE
- [ ] **Outline Sync 3 arah: scroll preview ke H3 ke editor ikut ke line H3 + outline highlight H3 + outline auto-scroll ke H3.** — ⏳ SISA v1.7 (lihat §0)
- [ ] **Outline Sync 3 arah: scroll editor ke bawah ke preview ikut + outline ikut.** — ⏳ SISA v1.7 (lihat §0)
- [ ] **Outline Sync: follow mode `off` ke outline tidak ikut scroll, tapi klik outline tetap lompat.** — ⏳ SISA v1.7 (lihat §0)
- [ ] **Outline Sync: scroll programatik tidak memicu ping-pong editor-preview-outline.** — ⏳ SISA v1.7 (lihat §0)
- [ ] **Proofing: toggle OFF ke issue hilang + timer berhenti + spellcheck native mati.** — ⏳ SISA v1.7 (lihat §0)
- [ ] **Proofing: toggle ON ke issue muncul lagi setelah debounce.** — ⏳ SISA v1.7 (lihat §0)
- [ ] **Proofing: klik issue ke lompat ke baris + sorot range.** — ⏳ SISA v1.7 (lihat §0)
- [ ] **Proofing: ganti bahasa ID ke EN ke aturan ikut berubah.** — ⏳ SISA v1.7 (lihat §0)
- [ ] **Proofing: dokumen 5 MB tidak membuat ketikan lag, timeout dan cap bekerja.** — ⏳ SISA v1.7 (lihat §0)
- [ ] **Bookmark: toggle bookmark di outline ke ikon berubah + `bookmarks.json` ter-update + persist antar restart.** — ⏳ SISA v1.7 (lihat §0)
- [ ] **Bookmark: edit heading lalu re-resolve update lineNumber, bukan hapus bookmark.** — ⏳ SISA v1.7 (lihat §0)
- [ ] **Bookmark: heading dihapus total ke bookmark ditandai stale, bukan hilang diam-diam.** — ⏳ SISA v1.7 (lihat §0)
- [ ] **Tag: tambah tag ke heading ke chip tag muncul + filter per tag bekerja.** — ⏳ SISA v1.7 (lihat §0)
- [ ] **Tag: filter Bookmarked ke hanya heading bookmark yang tampil.** — ⏳ SISA v1.7 (lihat §0)
- [ ] **Tag: Save As ke path baru ke bookmark/tag pindah ke path baru.** — ⏳ SISA v1.7 (lihat §0)
- [x] **⭐ Hooks discipline (viewMode)**: toggle x 5 tanpa error. — ✅ DONE
- [x] **⭐ Hooks discipline (tabs)**: toggle tab x 5 tanpa error. — ✅ DONE
- [x] **⭐ Hooks discipline (locale)**: switch locale x 3 tanpa error. — ✅ DONE
- [ ] **⭐ Hooks discipline (proofing)**: toggle proofing x 3 tanpa error. — ⏳ SISA v1.7 (lihat §0)
- [ ] **⭐ Hooks discipline (outline filter)**: ganti filter outline x 3 tanpa error. — ⏳ SISA v1.7 (lihat §0)

### 17.3 Smoke / Staging
- [x] Launch Win 10/11 dan Ubuntu 22.04/24.04 < 4 detik. — ✅ DONE
- [x] Dbl-click `sample.md` ke open tab. — ✅ DONE
- [x] Buka 3 file berbeda ke 3 tab; `Ctrl+Tab` cycle. — ✅ DONE
- [x] `Ctrl+F` ke temukan heading; `Ctrl+H` ke replace. — ✅ DONE
- [x] `Ctrl+Shift+F` ke cari di folder `docs/`. — ✅ DONE
- [x] Ctrl+S tanpa path ke Save dialog. — ✅ DONE
- [x] Export DOCX ke valid di LibreOffice 24. — ✅ DONE
- [x] **Export PDF Vector ke teks selectable, ukuran kecil.** — ✅ DONE
- [x] **Export PDF Raster ke gambar, print-quality.** — ✅ DONE
- [x] Kill -9 ke relaunch ke prompt recovery per tab. — ✅ DONE
- [x] Toggle Editor/Split/Preview berturut-turut ke tidak error. — ✅ DONE
- [ ] Context menu editor, preview, tab, outline berfungsi. — ⏳ SISA (lengkap). DONE sebagian: editor 4 item + tab menu jalan. SISA: menu lengkap + menu outline.
- [x] **Detach tab ke window baru muncul dengan tab tsb.** — ✅ DONE
- [x] **Tray icon muncul; klik kanan ke menu; minimize-to-tray ke hide.** — ✅ DONE
- [ ] **Locale switch ID ke EN ke semua string berubah, termasuk proofing dan outline.** — ⏳ SISA v1.7 (lihat §0)
- [x] **Update banner muncul dengan mock feed (build 1.6.x ke feed 1.7.0).** — ✅ DONE
- [ ] **Outline sync: scroll preview ke outline ikut, scroll editor ke outline ikut.** — ⏳ SISA v1.7 (lihat §0)
- [ ] **Proofing: toggle OFF/ON dari toolbar berfungsi, panel issue muncul/hilang.** — ⏳ SISA v1.7 (lihat §0)
- [ ] **Bookmark/tag: bookmark heading, restart, bookmark tetap ada.** — ⏳ SISA v1.7 (lihat §0)
- [x] Toolbar dan tab bar tidak terpotong saat window dikecilkan. — ✅ DONE

### 17.4 Security
- [x] Renderer tidak bisa `require('fs')`. — ✅ DONE
- [x] `window.docflow` hanya method preload. — ✅ DONE
- [x] `path: '../../etc/passwd'` ke `PATH_TRAVERSAL`. — ✅ DONE
- [x] `<img src=x onerror=alert(1)>` tersanitasi. — ✅ DONE
- [x] `shell.openExternal('javascript:...')` ke `EXTERNAL_BLOCKED`. — ✅ DONE
- [x] File 100 MB ditolak. — ✅ DONE
- [x] Find-in-files symlink ke diabaikan. — ✅ DONE
- [x] Find-in-files folder 5000 file ke timeout per file bekerja. — ✅ DONE
- [x] Replace in files tanpa dry-run ke IPC reject. — ✅ DONE
- [x] Regex malicious `(a+)+$` pada string panjang ke timeout, tidak hang. — ✅ DONE
- [x] CSP hilang di production ke `verify-build.ts` gagal. — ✅ DONE
- [x] ESLint `react-hooks/rules-of-hooks` error menolak PR. — ✅ DONE
- [x] **Update signature invalid ke `update:install` reject + log.** — ✅ DONE
- [x] **Update feed unreachable ke tidak crash, retry next launch.** — ✅ DONE
- [x] **i18n translation dengan `<script>` ke di-escape (tidak execute).** — ✅ DONE
- [x] **`DOCFLOW_MAX_WINDOWS` enforced: detach ke-6 ke reject.** — ✅ DONE
- [x] **Signing key tidak ada di repo; `verify-build.ts` memeriksa tidak ada `*.pfx`/`*.gpg` di `dist/`.** — ✅ DONE
- [ ] **Tag dengan `<script>` ke di-escape, tidak execute.** — ⏳ SISA v1.7 (lihat §0)
- [ ] **Suggestion proofing dengan HTML ke di-escape.** — ⏳ SISA v1.7 (lihat §0)
- [ ] **Bookmark `filePath` traversal ke ditolak.** — ⏳ SISA v1.7 (lihat §0)
- [ ] **Proofing tidak mengirim network, `connect-src` tetap hanya update feed.** — ⏳ SISA v1.7 (lihat §0)


### ✅ Checklist Done — §17 Testing Checklist (ringkasan)

> §17 di bawah ini sudah ditandai per item: `[x] ✅ DONE` = sudah lulus, `[ ] ⏳ SISA` = backlog terakhir. Jangan tandai v1.7 DONE sebelum semua `[ ]` di §17 habis.
>
> - [x] Unit inti (FileService, Recent, Session idempotent, OpenFileRouter, markdownParser, export, FileSearch, searchRegex, Update, I18n fallback inti, WindowManager, pdfExport vektor) — ✅ DONE
> - [ ] Unit baru: migrasi settings v4→v5, session v5→v6, bookmarks v1, ContextMenuService lengkap, grammarRules ID/EN + timeout/cap, OutlineBookmarkService re-resolve + validasi tag, payload outline. — ⏳ SISA
> - [x] Integration inti (file IPC, recent, settings merge, watcher, close guard, tabs, multi-window, find, zoom, paged, Copy MD, toolbar overflow, i18n inti, update, tray, PDF, hooks inti) — ✅ DONE
> - [ ] Integration baru: outline sync 3 arah + follow mode + anti ping-pong, proofing toggle/klik issue/bahasa/perf, bookmark/tag/filter/Save As, context menu lengkap + disabled state, UI persistence field baru. — ⏳ SISA
> - [x] Smoke inti (launch, dbl-click, 3 tab, find, save dialog, export, recovery, viewMode toggle, detach, tray, locale inti, toolbar overflow) — ✅ DONE
> - [ ] Smoke baru: context menu lengkap, locale proofing/outline, outline sync, proofing toggle, bookmark persist. — ⏳ SISA
> - [x] Security inti (§17.4 kecuali 4 item proofing/tag/bookmark) — ✅ DONE
> - [ ] Security baru: tag `<script>` di-escape, suggestion proofing di-escape, bookmark `filePath` traversal ditolak, proofing tidak network. — ⏳ SISA


---


### 17.5 Test Revisi 2 (wajib, menutup bug screenshot)

Test lama lulus tapi bug lolos karena tidak ada test untuk 3 hal ini. Test di bawah wajib lulus sebelum v1.7 DONE.

**Proofing Bottom Dock + disable granular:**
- [ ] Panel tetap tampil saat master OFF, dengan empty state + tombol Hidupkan Proofing. Tidak ada `return null` saat OFF.
- [ ] Toggle grammar saja OFF: issue grammar hilang, issue spell tetap ada, spellcheck native tetap jalan.
- [ ] Toggle spell saja OFF: issue grammar tetap ada, spellcheck native mati.
- [ ] Toggle master OFF: issue hilang semua, timer berhenti, panel tetap tampil.
- [ ] Klik X di header panel: panel hilang, mesin tetap jalan, issue tetap dihitung, StatusBar tetap tampil jumlah issue. Tampilkan lagi via Toolbar atau StatusBar.
- [ ] Bottom Dock di bawah di 3 viewMode: Editor Only, Split, Preview Only. Tidak ada ProofingPanel sebagai kolom kanan.
- [ ] Hanya 1 tab Bottom Dock tampil: Proofing, Find Results, atau Find in Files. Tidak ada 3 panel bertumpuk.
- [ ] Resize Bottom Dock: drag splitter, tinggi clamp 120 sampai 400, restart app tinggi tetap sama (persist `panelHeight`).
- [ ] Ganti bahasa proofing: cek ulang dengan aturan bahasa baru, issue lama tidak tertinggal.

**Outline klik + bookmark/tag bisa diklik:**
- [ ] Klik sub-outline di dokumen 97 heading: editor lompat, preview lompat, outline sendiri scroll ke item yang diklik (ensureVisible), terlepas dari followMode.
- [ ] Klik tombol bookmark 24x24 di baris outline: bookmark toggle, ikon berubah, persist ke `bookmarks.json`.
- [ ] Klik chip tag di baris outline: filter ke tag itu. Klik lagi: kembali ke Semua.
- [ ] Tombol bookmark bisa difokus keyboard dan diaktifkan dengan Enter dan Space.
- [ ] Klik heading yang parent-nya collapsed: parent expand dulu, lalu ensureVisible.

**IPC:**
- [ ] `proofing:setGrammarEnabled`, `setSpellEnabled`, `setLanguage`, `setPanelVisible` tervalidasi zod, payload invalid tidak crash main.
- [ ] Total IPC 60, bukan 56. Test hitung channel gagal kalau masih 56.

## 18. Timeline (60 hari kerja)

Timeline ini adalah perencanaan ulang dari awal untuk v1.7. Urutan dibuat supaya fitur paling berisiko (outline sync dan proofing) tidak dikerjakan di akhir.

| Hari | Aktivitas |
| :--- | :--- |
| D1-D2 | Scaffold Electron + Vite + React; port `src/` v1.6; hello-window. |
| D3-D4 | `FileService` + `FileProvider` + atomic write + unit test. |
| D5-D6 | IPC registry (60 channel) + zod + `preload.ts` + `ContextMenuService` skeleton 4 builder. |
| D7-D8 | `RecentFilesService` + `SettingsService` (v4 ke v5) + `SessionService` (v5 ke v6 multi-window + outline) + `OutlineBookmarkService` (v1). |
| D9-D10 | **`tabStore` refactor** + `useTabSession` + `StatusBar` (proofing + outline filter). |
| D11 | **`TabBar` + `TabItem` + keyboard nav + drag-reorder (`@dnd-kit`).** |
| D12-D13 | **`FindReplaceBar` + `searchStore` + `useFindReplace` (normal/regex/extended/extended-unicode).** |
| D14 | **`FindResultsPanel` + find-all-in-tabs.** |
| D15-D16 | **`FileSearchService` + `findHandlers` + Find in Files + dry-run replace.** |
| D17-D18 | `uiStore` + `FormattingToolbar` + CSS Overflow fix + toggle proofing + toggle outline follow. |
| D19-D21 | **`useScrollSync` + `useOutlineSync` + TOC sync 3 arah + Outline auto-scroll + anti feedback loop.** |
| D22-D24 | **Native Context Menu lengkap (editor/preview/tab/outline) + payload state-aware + i18n contextMenu.** |
| D25-D26 | Save-in-place, conflict, unsaved guard, recovery prompt, Save As pindah bookmark. |
| D27-D28 | Native menu + `OpenFileRouter` + file association + menu Edit Proofing/Bookmark. |
| D29 | **`pdfExport` vektor via `pdf-lib` + fallback jsPDF; ExportModal opsi.** |
| D30 | **Tab pinning visual + `Ctrl+Shift+P` + bulk-close behavior.** |
| D31-D33 | **`I18nService` + `react-i18next` + locale `en/id` (10 file x 2) + `LanguageSwitcher` + extract strings proofing/outline/contextMenu.** |
| D34-D36 | **`UpdateService` (electron-updater) + `updateStore` + `UpdateBanner` + signature verify + staged rollout.** |
| D37 | **`sign-windows.ps1` + `sign-linux.sh` + `gen-update-manifest.ts` + CI signing secrets + `latest.yml`.** |
| D38-D39 | **`TrayService` + tray icon + minimize-to-tray + menu + click behavior.** |
| D40-D42 | **`WindowManager` + `useMultiWindow` + detach tab + drag-out-to-detach + session v6 test.** |
| D43 | **Extended-unicode `\x{...}` di `searchRegex` + tests.** |
| D44-D48 | **`ProofingService` + `grammarRules` ID/EN + `proofingStore` + `useProofing` + `ProofingPanel` + toggle + debounce + timeout + cap.** |
| D49-D52 | **`OutlineBookmarkService` + `outlineStore` + `useOutlineBookmarks` + `TableOfContents` bookmark/tag/filter + `bookmarks.json` + re-resolve + context menu outline.** |
| D53-D55 | Playwright e2e: auto-update, i18n, tray, multi-window, tab-pinning, pdf-vector, outline-sync-3way, proofing, bookmark-tag, context-menu-outline. |
| D56-D57 | **Audit React hooks + regression (viewMode x 5, tab x 5, locale x 3, proofing x 3, outline filter x 3) + ESLint rule.** |
| D58-D59 | Bugfix e2e + security checklist §17.4 + UI persistence checklist + i18n missing-keys clean + proofing/outline sanity. |
| D60 | Beta release **v1.7.0** (signed) + dokumentasi user + UPDATE_GUIDE + USER_GUIDE proofing/outline/bookmark/context menu. |


- [ ] **D60-D62 (REVISI 2, 25 Nov 2026, 3 hari):** D60 Bottom Dock + 3 toggle + X sembunyikan panel, D61 outline ensureVisible + bookmark/tag klik di baris, D62 test §17.5 + update CHANGELOG. — ⏳ SISA (S5 + S6)

### ✅ Checklist Done — §18 Timeline (60 hari kerja)

- [x] D1–D2 Scaffold + port v1.6, D3–D4 FileService + atomic write, D5–D6 IPC + `ContextMenuService` skeleton 4 builder, D7–D8 Recent + Settings/Session/Bookmark service (spesifikasi), D9–D10 `tabStore` + StatusBar inti, D11 TabBar + drag, D12–D13 FindReplaceBar + searchStore, D14 FindResultsPanel, D15–D16 FileSearchService + Find in Files, D17–D18 `uiStore` + Toolbar + overflow. — ✅ DONE
- [ ] D19–D21 `useScrollSync` + `useOutlineSync` + TOC sync 3 arah + outline auto-scroll + anti feedback loop. — ⏳ SISA (S1, 3–4 hari)
- [ ] D22–D24 Native Context Menu lengkap + payload state-aware + i18n contextMenu. — ⏳ SISA (S4, 2–3 hari)
- [x] D25–D26 Save-in-place / konflik / unsaved guard / recovery / Save As inti (kecuali pindah bookmark), D27–D28 Native menu + OpenFileRouter + assoc + menu Edit inti, D29 pdfExport vektor, D30 Tab pinning, D31–D33 I18nService + locale inti, D34–D36 UpdateService + Banner + signature, D37 signing scripts, D38–D39 TrayService, D40–D42 WindowManager + detach, D43 extended-unicode. — ✅ DONE
- [ ] D44–D48 `ProofingService` + `grammarRules` ID/EN + `proofingStore` + `useProofing` + `ProofingPanel` + toggle + debounce + timeout + cap. — ⏳ SISA (S2, 5–7 hari)
- [ ] D49–D52 `OutlineBookmarkService` + `outlineStore` + `useOutlineBookmarks` + TOC bookmark/tag/filter + `bookmarks.json` + re-resolve + context menu outline. — ⏳ SISA (S3, 3–4 hari)
- [ ] D53–D55 Playwright e2e untuk 4 paket (outline-sync-3way, proofing, bookmark-tag, context-menu-outline). — ⏳ SISA
- [x] D56–D57 Audit hooks + regression inti (viewMode x 5, tab x 5, locale x 3) + ESLint rule. — ✅ DONE (inti)
- [ ] D56–D57 lanjutan: regression proofing toggle x 3 + outline filter x 3. — ⏳ SISA
- [ ] D58–D59 Bugfix e2e + security §17.4 + UI persistence + i18n missing-keys clean + proofing/outline sanity. — ⏳ SISA
- [ ] D60 Beta release v1.7.0 signed + USER_GUIDE bab baru (outline sync, proofing, bookmark/tag, context menu). — ⏳ SISA


---

## 19. Definition of Done (DocFlow Studio Desktop v1.7)

- [x] Repo `docflow-studio-desktop` (branch `main` + `develop`). — ✅ DONE
- [x] `pnpm install && pnpm build && pnpm test` hijau di Win dan Linux (CI). — ✅ DONE
- [x] Semua fitur v1.6 berjalan identik (regression pass). — ✅ DONE
- [ ] Save-in-place (Ctrl+S) dan Save As (Ctrl+Shift+S) berfungsi, termasuk pindah bookmark saat Save As. — ⏳ SISA sebagian. DONE: Save / Save As jalan. SISA: pindah bookmark/tag saat Save As ke path baru.
- [x] File association `.md`/`.markdown`/`.txt` terdaftar. — ✅ DONE
- [x] Double-click `.md` membuka app dengan file ter-load. — ✅ DONE
- [x] Native menu File lengkap (i18n ID/EN). — ✅ DONE
- [x] Recent files tampil di menu, bertahan antar restart. — ✅ DONE
- [x] Dirty tracking akurat (`•` di title dan tab). — ✅ DONE
- [x] Close guard per tab: Save/Discard/Cancel + Save All/Discard All. — ✅ DONE
- [x] Crash recovery: kill -9 ke relaunch ke prompt restore per tab. — ✅ DONE
- [x] Konflik eksternal terdeteksi per tab. — ✅ DONE
- [ ] Atomic write terverifikasi, termasuk `bookmarks.json`. — ⏳ SISA sebagian. DONE: atomic write untuk settings/session/recent. SISA: atomic write `bookmarks.json`.
- [x] Export DOCX/PDF/DOC/HTML/MD semua berfungsi. — ✅ DONE
- [x] **PDF vektor (selectable text) sebagai default; raster fallback tersedia.** — ✅ DONE
- [x] **Multi-Document Tabs**: buka minimal 3 file ke 3 tab, aktivasi benar, `Ctrl+Tab` bekerja. — ✅ DONE
- [x] **Tab close guard**: tutup tab dirty ke prompt. — ✅ DONE
- [x] **Tab persistence**: restart ke semua tab ter-restore di urutan yang sama. — ✅ DONE
- [x] **Tab drag-reorder**: urutan persist. — ✅ DONE
- [x] **Tab pinning visual**: pin muncul, `Ctrl+Shift+P` toggle, pinned forced left, bulk-close melewati pinned. — ✅ DONE
- [x] **Tab overflow**: 20 tab ke scrollable horizontal. — ✅ DONE
- [x] **Tab context menu**: Close/Close Others/Close to Right/Close to Left/Copy Path/Reveal/Pin/Duplicate/**Move to New Window**. — ✅ DONE
- [x] **Find**: Ctrl+F, Enter, Shift+Enter, F3, wrap-around bekerja. — ✅ DONE
- [x] **Regex find**: `^#{1,3}\s+.+$` ke semua H1-H3 tersorot. — ✅ DONE
- [x] **Extended find**: `\t` cocok tab; **`\x{1F600}` cocok emoji**. — ✅ DONE
- [x] **Match case** dan **whole word** bekerja. — ✅ DONE
- [x] **Replace All** di current tab dengan undo. — ✅ DONE
- [x] **Find All in All Open Tabs**: grouped per tab, klik ke activate. — ✅ DONE
- [x] **Find in Files**: pilih folder, cari `TODO` ke hasil lintas file. — ✅ DONE
- [x] **Replace in Files**: dry-run preview ke konfirmasi ke atomic write. — ✅ DONE
- [x] **Find history**: 20 query persist. — ✅ DONE
- [ ] **i18n**: UI ID/EN, switch live via View ke Language, persist antar restart, missing-key fallback `en`, menu native + tray + context menu + proofing + outline diterjemahkan. — ⏳ SISA sebagian. DONE: i18n ID/EN inti + menu + tray. SISA: key `proofing.json` / `outline.json` / `contextMenu.json` lengkap.
- [x] **Auto-update**: signed feed, `latest.yml`, banner, staged rollout (10/50/100%), manual check (Help ke Check for Updates), auto-check launch+30s + tiap 1 jam, signature verify wajib. — ✅ DONE
- [x] **Signing**: Windows Authenticode (`.exe`), Linux GPG (`.AppImage.sig`), `SHA256SUMS.gpg`. — ✅ DONE
- [x] **Tray**: ikon muncul, klik kanan menu, minimize-to-tray toggle di Settings. — ✅ DONE
- [x] **Multi-window**: detach tab ke window baru, restart ke semua window ter-restore, `MAX_WINDOWS=5` enforced, drag tab antar window. — ✅ DONE
- [ ] **Session schema v6**: `windows[]`, `activeHeadingId`, `outlineFilter`, migrate v5 ke v6 benar. — ⏳ SISA v1.7 (lihat §0)
- [ ] **Settings schema v5**: `locale`, `updateChannel`, `autoCheckUpdates`, `tray`, `proofing`, `outline`, migrate v4 ke v5 benar. — ⏳ SISA v1.7 (lihat §0)
- [ ] **Bookmarks schema v1**: `bookmarks.json` valid, migrate tidak ada ke v1 benar. — ⏳ SISA v1.7 (lihat §0)
- [ ] FormattingToolbar lengkap dan responsif, termasuk toggle proofing dan outline follow. — ⏳ SISA v1.7 (lihat §0)
- [ ] **Outline Sync 3 arah**: scroll editor ke preview ikut, scroll preview ke editor ikut, scroll editor/preview ke outline highlight + auto-scroll ke item aktif. — ⏳ SISA v1.7 (lihat §0)
- [ ] **Outline Follow Mode**: `off` / `highlight` / `highlight+scroll` bekerja, persist antar restart. — ⏳ SISA v1.7 (lihat §0)
- [x] **Outline klik**: klik heading di outline ke editor + preview lompat ke heading itu. — ✅ DONE
- [ ] **Outline anti feedback loop**: scroll programatik tidak memicu ping-pong. — ⏳ SISA v1.7 (lihat §0)
- [ ] **Proofing toggle**: OFF ke issue hilang + timer berhenti, ON ke issue muncul lagi. — ⏳ SISA v1.7 (lihat §0)
- [ ] **Proofing panel**: daftar issue per tab aktif, klik issue ke lompat ke baris + sorot range. — ⏳ SISA v1.7 (lihat §0)
- [ ] **Proofing bahasa**: aturan ID dan EN bisa dipilih via `auto` / `id` / `en`. — ⏳ SISA v1.7 (lihat §0)
- [ ] **Proofing offline**: tidak ada network dari proofing, tidak ada AI/cloud. — ⏳ SISA v1.7 (lihat §0)
- [ ] **Bookmark heading**: toggle dari outline / context menu / `Ctrl+Shift+B`, ikon berubah, persist antar restart. — ⏳ SISA v1.7 (lihat §0)
- [ ] **Tag heading**: tambah tag, chip tag muncul, rename tag, hapus tag. — ⏳ SISA v1.7 (lihat §0)
- [ ] **Filter outline**: Semua / Bookmarked / per tag bekerja, filter persist per tab. — ⏳ SISA v1.7 (lihat §0)
- [ ] **Bookmark re-resolve**: edit heading ke lineNumber ter-update, heading dihapus ke bookmark stale, bukan hilang diam-diam. — ⏳ SISA v1.7 (lihat §0)
- [ ] **Context menu editor lengkap**: Undo, Redo, Cut, Copy, Paste, Paste as Plain Text, Delete, Select All, Find, Replace, Copy as Markdown/HTML, Bold/Italic/Code/Link, Bookmark, Tag, Proofing. — ⏳ SISA v1.7 (lihat §0)
- [ ] **Context menu preview lengkap**: Copy, Copy as Markdown, Select All, Copy Link, Open Link, Go to Source, Export, Proofing. — ⏳ SISA v1.7 (lihat §0)
- [ ] **Context menu outline lengkap**: Go to Heading, Copy Heading Text/Link, Bookmark, Tag, Filter by Tag, Expand/Collapse All. — ⏳ SISA v1.7 (lihat §0)
- [ ] **Context menu disabled state**: item yang tidak bisa dieksekusi tampil disabled, bukan hilang. — ⏳ SISA v1.7 (lihat §0)
- [ ] **Native Context Menu editor/preview/tab/outline berfungsi (label i18n).** — ⏳ SISA (lengkap). DONE: native menu editor 4 item + tab jalan, label i18n inti. SISA: menu lengkap 4 konteks + label baru.
- [x] Full UI State Persistence: Zoom, Paged, Auto-scroll, TOC Sync, Outline Follow, ViewMode, TOC Width/Visibility, Active Heading, Outline Filter persist. — ✅ DONE
- [x] **React Hooks Discipline (X1)**: — ✅ DONE
  - [x] `App.tsx`, `TabBar.tsx`, `TableOfContents.tsx`, `FindReplaceBar.tsx`, `UpdateBanner.tsx`, `ProofingPanel.tsx` memanggil store hooks di top-level. — ✅ DONE
  - [x] Toggle Editor/Split/Preview x 5 tanpa error. — ✅ DONE
  - [x] Toggle buka/tutup 5 tab x 5 tanpa error. — ✅ DONE
  - [x] Switch locale x 3 tanpa error. — ✅ DONE
  - [ ] Toggle proofing x 3 tanpa error. — ⏳ SISA v1.7 (lihat §0)
  - [ ] Ganti filter outline x 3 tanpa error. — ⏳ SISA v1.7 (lihat §0)
  - [x] ESLint `react-hooks/rules-of-hooks: error` aktif di CI. — ✅ DONE
- [ ] Security checklist §17.4 semua lulus. — ⏳ SISA sebagian. DONE: §17.4 inti. SISA: 4 item proofing/tag/bookmark di §17.4.
- [ ] IPC invalid payload tidak crash main, termasuk `proofing:*` dan `outline:*`. — ⏳ SISA v1.7 (lihat §0)
- [x] `electron-builder` menghasilkan `.exe` (signed), `.AppImage` (signed), `.deb`. — ✅ DONE
- [x] `latest.yml` valid schema untuk `stable` dan `beta` channel. — ✅ DONE
- [ ] `README.md`, `LICENSE`, `CHANGELOG.md` (`v1.7.0`), `docs/USER_GUIDE.md`, `docs/UPDATE_GUIDE.md` tersedia, USER_GUIDE mencakup outline sync, proofing, bookmark/tag, context menu. — ⏳ SISA sebagian. DONE: README/LICENSE/CHANGELOG/UPDATE_GUIDE. SISA: bab USER_GUIDE untuk outline sync 3 arah + proofing + bookmark/tag + context menu lengkap.
- [ ] **i18n missing-keys = 0 untuk `en` dan `id` (CI check), termasuk `proofing.json`, `outline.json`, `contextMenu.json`.** — ⏳ SISA v1.7 (lihat §0)


### ✅ Checklist Done — §19 Definition of Done (ringkasan)

> §19 di bawah ini sudah ditandai per item: `[x] ✅ DONE` = sudah lulus, `[ ] ⏳ SISA` = gerbang rilis. v1.7 baru DONE kalau semua `[ ]` di §19 habis.
>
> - [x] Repo, build hijau Win/Linux, regression v1.6, save/Save As inti, file association, dbl-click, native menu File inti, recent, dirty tracking, close guard, crash recovery, konflik eksternal, atomic write inti, export, PDF vektor, tabs, pinning, overflow, tab context menu, find/regex/extended, Find All, Find in Files, Replace in Files, Find history, auto-update, signing, tray, multi-window, hooks inti, electron-builder, `latest.yml`, docs inti. — ✅ DONE
> - [ ] SISA: session v6 + settings v5 + bookmarks v1 (migrasi benar, termasuk `proofing.panelVisible` dan `panelHeight` di dalam v5), toolbar toggle master proofing + toggle panel + toggle follow, outline sync 3 arah + follow mode + anti feedback loop, outline klik wajib ensureVisible, proofing Bottom Dock di bawah + toggle master/grammar/spell terpisah + bahasa + X hanya sembunyikan panel + resize persist, bookmark/tag bisa diklik dari baris outline + filter + re-resolve, context menu lengkap 4 konteks + disabled state + label i18n baru, Full UI persistence field baru, hooks proofing/outline, security §17.4 (4 item baru), IPC 60 proofing/outline invalid tidak crash, USER_GUIDE bab baru, i18n missing-keys 0 termasuk proofing/outline/contextMenu + Bottom Dock. — ⏳ SISA


---

## 20. Roadmap + Ringkasan

| Fase | Deliverable |
| :--- | :--- |
| **F0** | Dokumen perencanaan ini (blueprint unified v1.7 + outline sync 3 arah + proofing + bookmark/tag + context menu lengkap). |
| **F1** (M1) | **DocFlow Studio Desktop v1.7**: seluruh fitur v1.6 + **outline sync 3 arah + klik outline ensureVisible** + **proofing grammar/spell offline dengan 3 toggle terpisah + Bottom Dock di bawah** + **outline bookmark dan tag bisa diklik dari baris** + **context menu lengkap editor/preview/tab/outline** + **settings v5 + session v6 + bookmarks v1 + 60 IPC**. Build signed. |
| **F2** (M2) | Tray start-with-system, tab pinning visual advanced (custom color), extended `\x{...}` di Find All in Files, PDF vektor untuk tabel kompleks, i18n locale tambahan (mis. `ms`, `es`), bookmark line ala Notepad++, grammar engine WASM opsional, outline virtualisasi untuk 5000+ heading. |
| **F3** (M3) | Store publishing (MSIX, Flathub), telemetry opt-in lokal, PDF custom font embedding, grammar inline squiggle custom (butuh editor baru, bukan textarea). |
| **F4** (M4) | macOS target (arm64 + x64), notarization, drag-to-dock file open, split view dua dokumen dalam satu window. |
| **F5** (M5) | Plugin system (custom provider/export/locale/proofing-rule), WebDAV sync opt-in. |

**Ringkasan (150 kata):** DocFlow Studio Desktop **v1.7** adalah perencanaan ulang dari awal yang mempertahankan seluruh kapabilitas v1.6 (authoring Markdown, export multi-format, integrasi OS native, multi-tab dengan drag-reorder/pin/session-restore, Find/Replace + Find All in Tabs + Find in Files, UI sync, Native Context Menu, Full UI State Persistence, signed auto-update, i18n ID/EN, tray, multi-window detach, PDF vektor) dan menambahkan empat paket terintegrasi: **(1) outline sync 3 arah** editor ke preview ke panel outline berbasis heading dengan anti feedback loop, **(2) proofing grammar/spell offline** dengan toggle enable/disable dan panel issue, **(3) bookmark dan tag heading** di outline dengan anchor re-resolve dan persist di `bookmarks.json` v1, dan **(4) context menu lengkap** untuk editor/preview/tab/outline dengan payload state-aware. Revisi 2 mengunci proofing di Bottom Dock di bawah dengan toggle master, grammar, dan spell terpisah, panel tidak hilang saat OFF, dan klik outline wajib ensureVisible dengan bookmark dan tag bisa diklik dari baris. Arsitektur memisahkan enam store renderer, `tabStore`, `uiStore`, `searchStore`, `updateStore`, `proofingStore`, `outlineStore`, dengan **60 IPC channel** tervalidasi zod, `session.json` **v6** dan `settings.json` **v5**. Timeline **60 hari kerja** menghasilkan build `.exe`/`.AppImage`/`.deb` **signed** + `latest.yml` untuk channel `stable` dan `beta`.

---

### ✅ Checklist Done — §20 Roadmap + Ringkasan

- [x] F0 Dokumen perencanaan ini (blueprint v1.7 + 4 paket) — ✅ DONE (dokumen ini, revisi checklist Done)
- [ ] F1 (M1) DocFlow Studio Desktop v1.7: seluruh v1.6 + 4 paket + Revisi 2 (Bottom Dock + disable granular + outline ensureVisible + bookmark/tag klik) + settings v5 + session v6 + bookmarks v1 + 60 IPC + build signed. — ⏳ SISA (menunggu S1–S6 lulus §17 + §19)
- [x] F2/F3/F4/F5 tetap roadmap, bukan scope v1.7: bookmark line Notepad++, grammar WASM opsional, outline virtualisasi 5000+ heading, grammar inline squiggle custom (butuh editor baru), store publishing, telemetry, macOS, plugin, WebDAV. — ✅ DONE (keputusan, tidak dikerjakan di v1.7)
- [x] Ringkasan: v1.7 = v1.6 utuh + 4 paket terintegrasi, 6 store, 60 IPC, session v6, settings v5, 60 hari kerja. — ✅ DONE (spesifikasi)

