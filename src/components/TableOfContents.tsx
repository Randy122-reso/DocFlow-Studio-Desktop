import { AlignLeft, Bookmark, Clock3, Hash, Tag, ToggleLeft, ToggleRight, Type } from 'lucide-react'
import { useCallback, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { useUIStore } from '../store/uiStore'
import { useContextMenu } from '../hooks/useContextMenu'
import type { DocumentStats, HeadingItem } from '../types/document'
import { THEME_LABELS } from '../styles/themes'
import type { ThemeName } from '../../electron/types/ipc'

interface TableOfContentsProps {
  headings: HeadingItem[]
  stats: DocumentStats
  theme: ThemeName
  onSelect(id: string): void
  activeHeadingId?: string | null
  containerRef?: React.RefObject<HTMLElement | null>
  /** Bookmarked heading slugs for the active document */
  bookmarkedHeadingIds?: Set<string>
  onToggleBookmark?: (heading: HeadingItem) => void
  tagsByHeadingId?: Map<string, Array<{ id: string; label: string; color: string }>>
  onFilterByTag?: (tagId: string) => void
}

export function TableOfContents({
  headings,
  stats,
  theme,
  onSelect,
  activeHeadingId,
  containerRef,
  bookmarkedHeadingIds,
  onToggleBookmark,
  tagsByHeadingId,
  onFilterByTag
}: TableOfContentsProps) {
  const ui = useUIStore()
  const activeId = activeHeadingId ?? ui.activeHeadingId
  const { handleContextMenu } = useContextMenu('outline')

  // Filter state
  const { t } = useTranslation('outline')
  const outlineFilter = ui.outlineFilter ?? 'all'

  const filteredHeadings = useCallback((): HeadingItem[] => {
    if (outlineFilter === 'bookmarked') {
      return headings.filter((h) => bookmarkedHeadingIds?.has(h.id))
    }
    return headings
  }, [headings, outlineFilter, bookmarkedHeadingIds])

  const visibleHeadings = filteredHeadings()

  const handleHeadingContextMenu = useCallback(
    (e: React.MouseEvent, heading: HeadingItem) => {
      e.preventDefault()
      e.stopPropagation()
      void handleContextMenu(e, 'outline', {
        headingId: heading.id,
        headingText: heading.text,
        isBookmarked: bookmarkedHeadingIds?.has(heading.id) ?? false
      })
    },
    [handleContextMenu, bookmarkedHeadingIds]
  )

  const tocRef = useRef<HTMLElement | null>(null)
  const ref = (containerRef ?? { current: null }) as React.RefObject<HTMLElement | null>

  return (
    <aside
      ref={(el) => {
        tocRef.current = el
        if (ref) (ref as React.MutableRefObject<HTMLElement | null>).current = el
      }}
      className="toc-sidebar"
      style={{ width: ui.tocWidth, flexShrink: 0 }}
    >
      <div className="toc-head">
        <span>Outline</span>
        <span className="toc-count">{headings.length}</span>
        <button
          type="button"
          className={`toc-sync-btn ${ui.syncScrollWithToc ? 'active' : ''}`}
          title="Sync scroll with outline"
          onClick={() => useUIStore.getState().toggleSyncToc()}
          aria-label="Toggle TOC sync scroll"
          aria-pressed={ui.syncScrollWithToc}
        >
          {ui.syncScrollWithToc ? <ToggleRight size={14} /> : <ToggleLeft size={14} />}
          <span className="toc-sync-label">Sync</span>
        </button>
        {/* Filter toggle: all / bookmarked */}
        <button
          type="button"
          className={`toc-filter-btn ${outlineFilter === 'bookmarked' ? 'active' : ''}`}
          title={outlineFilter === 'bookmarked' ? t('showAllHeadings', 'Show all headings') : t('showBookmarkedOnly', 'Show bookmarked only')}
          onClick={() =>
            useUIStore.getState().setUIState({
              outlineFilter: outlineFilter === 'bookmarked' ? 'all' : 'bookmarked'
            } as never)
          }
          aria-label="Toggle bookmark filter"
          aria-pressed={outlineFilter === 'bookmarked'}
        >
          <Bookmark size={12} />
        </button>
      </div>

      {outlineFilter === 'bookmarked' && (
        <div className="toc-filter-label">
          <Tag size={11} />
          <span>Bookmarked only</span>
        </div>
      )}

      {visibleHeadings.length === 0 ? (
        <div className="toc-empty">
          <Hash size={18} />
          <p>{outlineFilter === 'bookmarked' ? t('noBookmarksYet', 'No bookmarks yet') : t('noHeadingsYet', 'No headings yet')}</p>
          <span>
            {outlineFilter === 'bookmarked'
              ? 'Right-click a heading to bookmark it.'
              : 'Add # Heading to build an outline.'}
          </span>
        </div>
      ) : (
        <nav className="toc-list" aria-label="Table of contents">
          {visibleHeadings.map((heading) => {
            const isActive = heading.id === activeId
            const isBookmarked = bookmarkedHeadingIds?.has(heading.id) ?? false
            const rowTags = tagsByHeadingId?.get(heading.id) ?? []
            return (
              <div
                key={heading.id}
                className={`toc-row ${isActive ? 'is-active' : ''} ${isBookmarked ? 'is-bookmarked' : ''}`}
                onContextMenu={(e) => handleHeadingContextMenu(e, heading)}
              >
                <button
                  type="button"
                  data-heading-id={heading.id}
                  className={`toc-item level-${heading.level} ${isActive ? 'is-active' : ''} ${isBookmarked ? 'is-bookmarked' : ''}`}
                  onClick={(e) => {
                    onSelect(heading.id)
                    if (typeof e.currentTarget.scrollIntoView === 'function') {
                      e.currentTarget.scrollIntoView({ block: 'nearest' })
                    }
                  }}
                  title={heading.text}
                >
                  <span className="toc-dash" />
                  <span className="toc-text">{heading.text}</span>
                </button>
                <button
                  type="button"
                  className={`toc-bookmark-btn ${isBookmarked ? 'is-bookmarked' : ''}`}
                  style={{ width: 24, height: 24 }}
                  aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark heading'}
                  aria-pressed={isBookmarked}
                  onClick={(e) => {
                    e.stopPropagation()
                    onToggleBookmark?.(heading)
                  }}
                  title={isBookmarked ? 'Remove bookmark' : 'Bookmark heading'}
                >
                  <Bookmark size={12} />
                </button>
                {rowTags.length > 0 && (
                  <div className="toc-row-tags">
                    {rowTags.map((tag) => (
                      <button
                        key={tag.id}
                        type="button"
                        className="toc-tag-chip"
                        style={{ borderColor: tag.color, color: tag.color }}
                        onClick={(e) => {
                          e.stopPropagation()
                          onFilterByTag?.(tag.id)
                        }}
                      >
                        {tag.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </nav>
      )}

      <div className="doc-stats-card">
        <div className="doc-stats-head">
          <span>Document</span>
          <span className="theme-pill">{THEME_LABELS[theme]}</span>
        </div>
        <div className="stat-row">
          <span><Type size={13} /> Words</span>
          <strong>{stats.words.toLocaleString()}</strong>
        </div>
        <div className="stat-row">
          <span><Hash size={13} /> Headings</span>
          <strong>{stats.headings}</strong>
        </div>
        <div className="stat-row">
          <span><AlignLeft size={13} /> Paragraphs</span>
          <strong>{stats.paragraphs}</strong>
        </div>
        <div className="stat-row">
          <span><Clock3 size={13} /> Read time</span>
          <strong>{stats.readingTimeMinutes} min</strong>
        </div>
      </div>
    </aside>
  )
}
