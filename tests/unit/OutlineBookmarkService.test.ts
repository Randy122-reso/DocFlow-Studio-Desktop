import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { rm, readFile } from 'node:fs/promises'
import { OutlineBookmarkService } from '../../electron/services/OutlineBookmarkService'
import { Logger } from '../../electron/utils/logger'

describe('OutlineBookmarkService (S3: Bookmarks & Tags)', () => {
  let tmpFile: string
  let service: OutlineBookmarkService
  let logger: Logger

  beforeEach(() => {
    tmpFile = join(tmpdir(), `test-bookmarks-${Date.now()}-${Math.random().toString(36).slice(2)}.json`)
    logger = new Logger({ dir: tmpdir(), level: 'error', maxFiles: 1, maxSizeMb: 1 })
    service = new OutlineBookmarkService({ filePath: tmpFile, logger })
  })

  afterEach(async () => {
    try {
      await rm(tmpFile, { force: true })
      await rm(`${tmpFile}.tmp`, { force: true })
    } catch {
      // ignore
    }
  })

  it('creates bookmarks.json v1 when bookmarking a heading', async () => {
    const res = await service.toggleBookmark({
      filePath: join(tmpdir(), 'doc.md'),
      headingSlug: 'intro',
      headingText: 'Introduction',
      lineNumber: 5
    })

    expect(res.isBookmarked).toBe(true)
    expect(res.bookmark?.headingSlug).toBe('intro')

    const raw = await readFile(tmpFile, 'utf-8')
    const parsed = JSON.parse(raw)
    expect(parsed.schemaVersion).toBe(1)
    expect(parsed.files).toHaveLength(1)
    expect(parsed.files[0].bookmarks).toHaveLength(1)
  })

  it('toggles off an existing bookmark', async () => {
    const path = join(tmpdir(), 'doc.md')
    await service.toggleBookmark({
      filePath: path,
      headingSlug: 'intro',
      headingText: 'Introduction',
      lineNumber: 5
    })

    const res = await service.toggleBookmark({
      filePath: path,
      headingSlug: 'intro',
      headingText: 'Introduction',
      lineNumber: 5
    })

    expect(res.isBookmarked).toBe(false)
    const rec = await service.getFileRecord(path)
    expect(rec.bookmarks).toHaveLength(0)
  })

  it('re-resolves bookmarks when heading line numbers or slugs change, marks stale if missing', async () => {
    const path = join(tmpdir(), 'doc.md')
    await service.toggleBookmark({
      filePath: path,
      headingSlug: 'bab-1',
      headingText: 'Bab 1',
      lineNumber: 10
    })
    await service.toggleBookmark({
      filePath: path,
      headingSlug: 'bab-2',
      headingText: 'Bab 2',
      lineNumber: 30
    })

    // Headings changed in doc: bab-1 moved to line 15, bab-2 removed, new bab-3
    const newHeadings = [
      { slug: 'bab-1', text: 'Bab 1', lineNumber: 15 },
      { slug: 'bab-3', text: 'Bab 3', lineNumber: 50 }
    ]

    const updated = await service.reResolve(path, newHeadings)
    expect(updated).toHaveLength(2)

    const bm1 = updated.find((b) => b.headingSlug === 'bab-1')
    expect(bm1?.lineNumber).toBe(15)
    expect(bm1?.isStale).toBe(false)

    const bm2 = updated.find((b) => b.headingSlug === 'bab-2')
    expect(bm2?.isStale).toBe(true) // Marked as stale, not silently deleted!
  })
})
