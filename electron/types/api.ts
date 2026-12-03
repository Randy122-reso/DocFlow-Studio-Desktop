import type {
  AppSettings,
  BinarySaveResult,
  ContextMenuRequest,
  DirtyState,
  ExternalChangeEvent,
  FileFilter,
  FilePayload,
  FindInFilesInput,
  FindInFilesResponse,
  FindOptions,
  Locale,
  MenuAction,
  OpenResult,
  RecentFile,
  ReplaceInFilesResponse,
  SaveResult,
  SessionState,
  SessionWindow,
  TabSnapshot,
  UnsavedChoice,
  UpdateState,
  WindowBounds,
  WindowInfo,
  WindowState
} from './ipc'

export interface SaveAsResult {
  cancelled: boolean
  ok?: boolean
  path?: string
  size?: number
  mtime?: number
  conflict?: boolean
  diskMtime?: number
}

export interface LocalePayload {
  preference: Locale
  locale: 'en' | 'id'
}

export interface DocFlowApi {
  app: {
    version(): Promise<string>
    platform(): Promise<string>
    consumeLaunchFile(): Promise<{ path: string } | null>
    openExternal(url: string): Promise<{ ok: boolean }>
    showItemInFolder(path: string): Promise<{ ok: boolean }>
    quit(): Promise<{ ok: boolean }>
    showContextMenu(request: ContextMenuRequest): Promise<{ ok: boolean }>
    onAction(callback: (action: MenuAction) => void): () => void
    onOpenFile(callback: (payload: { path: string }) => void): () => void
    onReady(callback: (payload: { version: string; platform: string }) => void): () => void
    onTabAction(callback: (payload: { action: string; tabId: string }) => void): () => void
    onContextAction(callback: (payload: { action: string; payload?: Record<string, unknown> }) => void): () => void
  }
  file: {
    openDialog(): Promise<OpenResult>
    openPath(path: string): Promise<OpenResult>
    read(path: string): Promise<OpenResult>
    save(input: {
      path: string
      content: string
      expectedMtime?: number | null
      createBackup?: boolean
    }): Promise<SaveResult>
    saveAs(input: { content: string; defaultName: string; filters?: FileFilter[] }): Promise<SaveAsResult>
    saveDialog(input: { defaultName: string; filters?: FileFilter[] }): Promise<{ cancelled: boolean; path?: string }>
    pickDirectory(): Promise<{ cancelled: boolean; path?: string }>
    info(path: string): Promise<{ path: string; size: number; mtime: number; isFile: boolean; isSymlink: boolean } | null>
    exists(path: string): Promise<boolean>
    readBinary(path: string): Promise<{ path?: string; dataBase64?: string; size?: number; mtime?: number; ok?: boolean; error?: string }>
    writeBinary(input: {
      dataBase64: string
      defaultName: string
      filters?: FileFilter[]
      path?: string
    }): Promise<BinarySaveResult>
    watch(path: string): Promise<{ watching: boolean; path: string }>
    unwatch(path: string): Promise<{ watching: boolean; path: string }>
    getPathForFile(file: File): string
    onExternalChange(callback: (event: ExternalChangeEvent) => void): () => void
  }
  recent: {
    list(): Promise<RecentFile[]>
    add(input: { path: string; displayName?: string; size?: number }): Promise<RecentFile[]>
    remove(path: string): Promise<RecentFile[]>
    clear(keepPinned?: boolean): Promise<RecentFile[]>
    pin(path: string): Promise<RecentFile[]>
    onChanged(callback: (files: RecentFile[]) => void): () => void
  }
  settings: {
    all(): Promise<AppSettings>
    get(key: keyof AppSettings): Promise<unknown>
    set(patch: Partial<AppSettings>): Promise<AppSettings>
    reset(): Promise<AppSettings>
    onChanged(callback: (settings: AppSettings) => void): () => void
  }
  session: {
    save(input: {
      window: SessionWindow
      findHistory?: string[]
      findOptions?: FindOptions
      activeWindowId?: string | null
    }): Promise<{ ok: boolean }>
    load(): Promise<SessionState | null>
    clear(): Promise<{ ok: boolean }>
  }
  window: {
    setDirty(state: DirtyState): Promise<{ ok: boolean }>
    setTitle(title: string): Promise<{ ok: boolean }>
    minimize(): Promise<{ ok: boolean }>
    maximize(): Promise<{ maximized: boolean }>
    isMaximized(): Promise<boolean>
    close(): Promise<{ ok: boolean }>
    closeConfirmed(): Promise<{ ok: boolean }>
    state(): Promise<WindowState>
    info(): Promise<WindowInfo>
    count(): Promise<number>
    newWindow(): Promise<{ ok: boolean; id: string }>
    detachTab(input: { sourceWindowId: string; tab: TabSnapshot }): Promise<{ ok: boolean; id: string }>
    onBoundsChanged(callback: (payload: { bounds: WindowBounds }) => void): () => void
  }
  dialog: {
    confirmUnsaved(fileName: string): Promise<UnsavedChoice>
    message(input: {
      type?: 'none' | 'info' | 'error' | 'question' | 'warning'
      title?: string
      message: string
      detail?: string
      buttons?: string[]
      defaultId?: number
      cancelId?: number
    }): Promise<number>
  }
  find: {
    inFiles(input: FindInFilesInput): Promise<FindInFilesResponse>
    replaceInFiles(input: FindInFilesInput): Promise<ReplaceInFilesResponse>
    cancel(): Promise<{ ok: boolean }>
  }
  update: {
    status(): Promise<UpdateState>
    check(): Promise<UpdateState>
    download(): Promise<UpdateState>
    install(): Promise<{ ok: boolean }>
    cancel(): Promise<UpdateState>
    onStatus(callback: (state: UpdateState) => void): () => void
  }
  i18n: {
    getLocale(): Promise<LocalePayload>
    setLocale(locale: Locale): Promise<LocalePayload>
    onChanged(callback: (payload: LocalePayload) => void): () => void
  }
  tray: {
    show(): Promise<{ ok: boolean }>
    hide(): Promise<{ ok: boolean }>
    setTooltip(text: string): Promise<{ ok: boolean }>
  }
  bookmarks?: {
    getFileRecord(filePath: string): Promise<{
      ok: boolean
      record?: {
        filePath: string
        tags: Array<{ id: string; label: string; color: string }>
        bookmarks: Array<{
          id: string
          filePath: string | null
          headingSlug: string
          headingText: string
          lineNumber: number
          tagIds: string[]
          createdAt: number
          note?: string
          isStale?: boolean
        }>
      }
      error?: string
    }>
    toggle(payload: {
      filePath: string
      headingSlug: string
      headingText: string
      lineNumber: number
      note?: string
    }): Promise<{ ok: boolean; isBookmarked?: boolean; bookmark?: unknown; error?: string }>
    setTags(payload: {
      filePath: string
      headingSlug: string
      tagIds: string[]
    }): Promise<{ ok: boolean; bookmark?: unknown; error?: string }>
    addOrUpdateTag(payload: {
      filePath: string
      tag: { id: string; label: string; color: string }
    }): Promise<{ ok: boolean; tag?: { id: string; label: string; color: string }; error?: string }>
    reResolve(payload: {
      filePath: string
      headings: Array<{ slug: string; text: string; lineNumber: number }>
    }): Promise<{ ok: boolean; bookmarks?: unknown[]; error?: string }>
  }
}

export type { FilePayload }
