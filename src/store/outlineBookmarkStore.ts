import { create } from 'zustand'
import type { DocFlowApi } from '../../electron/types/api'

const getBookmarksApi = () => (window as unknown as { docflow?: DocFlowApi }).docflow?.bookmarks

export interface OutlineTag {
  id: string
  label: string
  color: string
}

export interface OutlineBookmark {
  id: string
  filePath: string | null
  headingSlug: string
  headingText: string
  lineNumber: number
  tagIds: string[]
  createdAt: number
  note?: string
  isStale?: boolean
}

export interface FileBookmarksRecord {
  tags: OutlineTag[]
  bookmarks: OutlineBookmark[]
}

export interface OutlineBookmarkStore {
  recordsByFile: Record<string, FileBookmarksRecord>
  activeTagFilter: string | null
  loadForFile(filePath: string): Promise<void>
  toggleHeadingBookmark(payload: {
    filePath: string
    headingSlug: string
    headingText: string
    lineNumber: number
    note?: string
  }): Promise<boolean>
  setHeadingTags(payload: {
    filePath: string
    headingSlug: string
    tagIds: string[]
  }): Promise<void>
  addOrUpdateTag(payload: { filePath: string; tag: OutlineTag }): Promise<void>
  reResolve(
    filePath: string,
    headings: Array<{ slug: string; text: string; lineNumber: number }>
  ): Promise<void>
  setActiveTagFilter(tagId: string | null): void
  getBookmarkedHeadingIds(filePath: string | null | undefined): Set<string>
}

const EMPTY_RECORD: FileBookmarksRecord = { tags: [], bookmarks: [] }

export const useOutlineBookmarkStore = create<OutlineBookmarkStore>((set, get) => ({
  recordsByFile: {},
  activeTagFilter: null,

  loadForFile: async (filePath: string) => {
    const api = getBookmarksApi()
    if (!api || !filePath) return
    const res = await api.getFileRecord(filePath)
    if (res.ok && res.record) {
      set((state) => ({
        recordsByFile: {
          ...state.recordsByFile,
          [filePath]: {
            tags: res.record!.tags ?? [],
            bookmarks: res.record!.bookmarks ?? []
          }
        }
      }))
    }
  },

  toggleHeadingBookmark: async (payload) => {
    const api = getBookmarksApi()
    if (!api) return false
    const res = await api.toggle(payload)
    if (!res.ok) return false
    await get().loadForFile(payload.filePath)
    return Boolean(res.isBookmarked)
  },

  setHeadingTags: async (payload) => {
    const api = getBookmarksApi()
    if (!api) return
    const res = await api.setTags(payload)
    if (res.ok) {
      await get().loadForFile(payload.filePath)
    }
  },

  addOrUpdateTag: async (payload) => {
    const api = getBookmarksApi()
    if (!api) return
    const res = await api.addOrUpdateTag(payload)
    if (res.ok) {
      await get().loadForFile(payload.filePath)
    }
  },

  reResolve: async (filePath, headings) => {
    const api = getBookmarksApi()
    if (!api || !filePath) return
    const res = await api.reResolve({ filePath, headings })
    if (res.ok && Array.isArray(res.bookmarks)) {
      set((state) => {
        const existing = state.recordsByFile[filePath] ?? EMPTY_RECORD
        return {
          recordsByFile: {
            ...state.recordsByFile,
            [filePath]: {
              ...existing,
              bookmarks: res.bookmarks as OutlineBookmark[]
            }
          }
        }
      })
    }
  },

  setActiveTagFilter: (tagId: string | null) => set({ activeTagFilter: tagId }),

  getBookmarkedHeadingIds: (filePath) => {
    if (!filePath) return new Set<string>()
    const record = get().recordsByFile[filePath]
    if (!record) return new Set<string>()
    const activeTag = get().activeTagFilter
    const list = activeTag
      ? record.bookmarks.filter((b) => b.tagIds.includes(activeTag))
      : record.bookmarks
    return new Set(list.map((b) => b.headingSlug))
  }
}))
