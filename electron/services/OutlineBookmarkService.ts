import { readFile, writeFile, rename } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { dirname } from 'node:path'
import { assertSafePath } from '../utils/paths'
import type { Logger } from '../utils/logger'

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
  filePath: string
  tags: OutlineTag[]
  bookmarks: OutlineBookmark[]
}

export interface BookmarksFile {
  schemaVersion: 1
  files: FileBookmarksRecord[]
}

export class OutlineBookmarkService {
  private readonly filePath: string
  private readonly logger: Logger
  private cache: BookmarksFile = { schemaVersion: 1, files: [] }
  private loaded = false

  constructor(options: { filePath: string; logger: Logger }) {
    this.filePath = options.filePath
    this.logger = options.logger
  }

  async load(): Promise<BookmarksFile> {
    if (this.loaded) return this.cache
    if (!existsSync(this.filePath)) {
      this.cache = { schemaVersion: 1, files: [] }
      this.loaded = true
      return this.cache
    }

    try {
      const raw = await readFile(this.filePath, 'utf-8')
      const parsed = JSON.parse(raw) as BookmarksFile
      if (parsed.schemaVersion === 1 && Array.isArray(parsed.files)) {
        this.cache = parsed
      } else {
        this.cache = { schemaVersion: 1, files: [] }
      }
    } catch (err) {
      this.logger.warn('Failed to parse bookmarks.json, resetting to empty', { error: String(err) })
      this.cache = { schemaVersion: 1, files: [] }
    }

    this.loaded = true
    return this.cache
  }

  async save(): Promise<void> {
    const tmp = `${this.filePath}.tmp`
    const content = JSON.stringify(this.cache, null, 2)
    await writeFile(tmp, content, 'utf-8')
    await rename(tmp, this.filePath)
  }

  async getFileRecord(targetPath: string): Promise<FileBookmarksRecord> {
    await this.load()
    const safe = targetPath ? assertSafePath(targetPath) : targetPath
    let record = this.cache.files.find((f) => f.filePath === safe)
    if (!record) {
      record = { filePath: safe, tags: [], bookmarks: [] }
      this.cache.files.push(record)
    }
    return record
  }

  async toggleBookmark(payload: {
    filePath: string
    headingSlug: string
    headingText: string
    lineNumber: number
    note?: string
  }): Promise<{ isBookmarked: boolean; bookmark?: OutlineBookmark }> {
    const record = await this.getFileRecord(payload.filePath)
    const existingIndex = record.bookmarks.findIndex(
      (b) => b.headingSlug === payload.headingSlug || (b.lineNumber === payload.lineNumber && b.headingText === payload.headingText)
    )

    if (existingIndex >= 0) {
      record.bookmarks.splice(existingIndex, 1)
      await this.save()
      return { isBookmarked: false }
    }

    const bookmark: OutlineBookmark = {
      id: `bm-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      filePath: payload.filePath,
      headingSlug: payload.headingSlug,
      headingText: payload.headingText,
      lineNumber: payload.lineNumber,
      tagIds: [],
      createdAt: Date.now(),
      note: payload.note || ''
    }

    record.bookmarks.push(bookmark)
    await this.save()
    return { isBookmarked: true, bookmark }
  }

  async setTags(payload: {
    filePath: string
    headingSlug: string
    tagIds: string[]
  }): Promise<OutlineBookmark | null> {
    const record = await this.getFileRecord(payload.filePath)
    const b = record.bookmarks.find((bm) => bm.headingSlug === payload.headingSlug)
    if (!b) return null
    b.tagIds = payload.tagIds.slice(0, 20) // max 20 tags per heading
    await this.save()
    return b
  }

  async addOrUpdateTag(payload: {
    filePath: string
    tag: OutlineTag
  }): Promise<OutlineTag> {
    const record = await this.getFileRecord(payload.filePath)
    const idx = record.tags.findIndex((t) => t.id === payload.tag.id)
    if (idx >= 0) {
      record.tags[idx] = payload.tag
    } else {
      if (record.tags.length < 100) {
        record.tags.push(payload.tag)
      }
    }
    await this.save()
    return payload.tag
  }

  async reResolve(filePath: string, currentHeadings: Array<{ slug: string; text: string; lineNumber: number }>): Promise<OutlineBookmark[]> {
    const record = await this.getFileRecord(filePath)
    for (const bm of record.bookmarks) {
      // 1. Cari exact slug
      const bySlug = currentHeadings.find((h) => h.slug === bm.headingSlug)
      if (bySlug) {
        bm.lineNumber = bySlug.lineNumber
        bm.headingText = bySlug.text
        bm.isStale = false
        continue
      }

      // 2. Cari headingText terdekat
      const byText = currentHeadings.find((h) => h.text.toLowerCase() === bm.headingText.toLowerCase())
      if (byText) {
        bm.headingSlug = byText.slug
        bm.lineNumber = byText.lineNumber
        bm.isStale = false
        continue
      }

      // 3. Tidak ditemukan sama sekali -> tandai stale, jangan hapus diam-diam
      bm.isStale = true
    }

    await this.save()
    return record.bookmarks
  }
}
