import { describe, expect, it, beforeEach, vi } from 'vitest'
import { useOutlineBookmarkStore } from '../../src/store/outlineBookmarkStore'
import { useUIStore } from '../../src/store/uiStore'
import { checkGrammar, detectLanguage } from '../../src/utils/grammarRules'

describe('v1.7 runtime fixes', () => {
  beforeEach(() => {
    useOutlineBookmarkStore.setState({
      recordsByFile: {},
      activeTagFilter: null
    })
  })

  it('loads and toggles outline bookmarks via window.docflow.bookmarks', async () => {
    const mockBookmarks = {
      getFileRecord: vi.fn().mockResolvedValue({
        ok: true,
        record: {
          filePath: '/doc.md',
          tags: [{ id: 'tag-1', label: 'Important', color: '#f00' }],
          bookmarks: [
            {
              id: 'bm-1',
              filePath: '/doc.md',
              headingSlug: 'intro',
              headingText: 'Intro',
              lineNumber: 1,
              tagIds: ['tag-1'],
              createdAt: 1000
            }
          ]
        }
      }),
      toggle: vi.fn().mockResolvedValue({ ok: true, isBookmarked: true }),
      setTags: vi.fn().mockResolvedValue({ ok: true }),
      addOrUpdateTag: vi.fn().mockResolvedValue({ ok: true }),
      reResolve: vi.fn().mockResolvedValue({ ok: true, bookmarks: [] })
    }

    ;(window as unknown as { docflow: { bookmarks: typeof mockBookmarks } }).docflow = {
      ...(window as unknown as { docflow?: Record<string, unknown> }).docflow,
      bookmarks: mockBookmarks
    } as unknown as { bookmarks: typeof mockBookmarks }

    await useOutlineBookmarkStore.getState().loadForFile('/doc.md')
    const ids = useOutlineBookmarkStore.getState().getBookmarkedHeadingIds('/doc.md')
    expect(ids.has('intro')).toBe(true)

    useOutlineBookmarkStore.getState().setActiveTagFilter('tag-other')
    expect(useOutlineBookmarkStore.getState().getBookmarkedHeadingIds('/doc.md').size).toBe(0)

    useOutlineBookmarkStore.getState().setActiveTagFilter('tag-1')
    expect(useOutlineBookmarkStore.getState().getBookmarkedHeadingIds('/doc.md').has('intro')).toBe(true)
  })

  it('restores outlineFilter in uiStore.loadFromSettings', () => {
    useUIStore.getState().loadFromSettings({ uiState: { outlineFilter: 'bookmarked' } })
    expect(useUIStore.getState().outlineFilter).toBe('bookmarked')

    useUIStore.getState().loadFromSettings({ uiState: { outlineFilter: 'all' } })
    expect(useUIStore.getState().outlineFilter).toBe('all')
  })

  it('keeps viewMode as preview at start even if settings.uiState has split', () => {
    useUIStore.setState({ viewMode: 'preview' })
    useUIStore.getState().loadFromSettings({ uiState: { viewMode: 'split' } })
    expect(useUIStore.getState().viewMode).toBe('preview')
  })

  it('detects English vs Indonesian when grammar language is auto', () => {
    expect(detectLanguage('This is a simple test for the editor.')).toBe('en')
    expect(detectLanguage('Ini adalah contoh kalimat untuk pengujian.')).toBe('id')

    const enIssues = checkGrammar('This is is a test.', { language: 'auto' })
    expect(enIssues.length).toBeGreaterThan(0)
  })
})
