import { useCallback, useRef } from 'react'
import { useUIStore } from '../store/uiStore'
import { EDITOR_LINE_HEIGHT_FALLBACK } from '../constants/editor'
import type { HeadingItem } from '../types/document'

export type ScrollSource = 'editor' | 'preview' | 'outline'

export interface UseOutlineSyncOptions {
  editorRef: React.RefObject<HTMLTextAreaElement | null>
  previewRef: React.RefObject<HTMLDivElement | null>
  tocContainerRef?: React.RefObject<HTMLElement | null>
  /** Pass a mutable ref OR an array. The ref pattern is preferred so this hook
   *  can be called unconditionally at the top-level of App and still see the
   *  latest headings after `parsed` is computed. */
  headings: HeadingItem[] | React.RefObject<HeadingItem[]>
}

function getHeadings(headings: HeadingItem[] | React.RefObject<HeadingItem[]>): HeadingItem[] {
  if (Array.isArray(headings)) return headings
  return headings.current ?? []
}

export function useOutlineSync({
  editorRef,
  previewRef,
  tocContainerRef,
  headings
}: UseOutlineSyncOptions) {
  const syncScrollWithToc = useUIStore((s) => s.syncScrollWithToc)
  const autoScroll = useUIStore((s) => s.autoScroll)
  const outlineFollowMode = useUIStore((s) => s.outlineFollowMode) || 'highlight+scroll'
  const activeHeadingId = useUIStore((s) => s.activeHeadingId)
  const setActiveHeadingId = useUIStore((s) => s.setActiveHeadingId)

  // Anti feedback loop lock with auto-release
  const isLockedRef = useRef(false)
  const lockTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const lockScroll = useCallback((durationMs = 300) => {
    isLockedRef.current = true
    if (lockTimeoutRef.current) clearTimeout(lockTimeoutRef.current)
    lockTimeoutRef.current = setTimeout(() => {
      isLockedRef.current = false
    }, durationMs)
  }, [])

  // Auto-scroll outline panel to active heading element
  const scrollOutlineIntoView = useCallback((headingId: string) => {
    if (outlineFollowMode !== 'highlight+scroll') return
    const container = tocContainerRef?.current
    if (!container) return
    const targetItem = container.querySelector(`[data-heading-id="${headingId}"]`) as HTMLElement | null
    if (targetItem) {
      targetItem.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
    }
  }, [outlineFollowMode, tocContainerRef])

  // Handle TOC Click (3-way dispatch: outline -> editor + preview)
  const handleTocClick = useCallback((item: HeadingItem) => {
    lockScroll(400)
    setActiveHeadingId(item.id)

    // 1. Preview jump
    const previewEl = previewRef.current
    if (previewEl) {
      const target = previewEl.querySelector(`[id="${item.id}"]`) as HTMLElement | null
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }
    }

    // 2. Editor jump
    const editorEl = editorRef.current
    if (editorEl) {
      const text = editorEl.value
      const lines = text.split('\n')
      const levelPrefix = '#'.repeat(item.level)
      let lineIndex = -1
      for (let i = 0; i < lines.length; i++) {
        const trimmed = lines[i].trim()
        if (trimmed.startsWith(levelPrefix + ' ') && trimmed.includes(item.text)) {
          lineIndex = i
          break
        }
      }
      if (lineIndex >= 0) {
        const lineHeight = parseFloat(window.getComputedStyle(editorEl).lineHeight) || EDITOR_LINE_HEIGHT_FALLBACK
        const scrollTop = Math.max(0, lineIndex * lineHeight - 40)
        editorEl.scrollTo({ top: scrollTop, behavior: 'smooth' })
        const pos = text.split('\n').slice(0, lineIndex).join('\n').length + (lineIndex > 0 ? 1 : 0)
        editorEl.setSelectionRange(pos, pos)
        editorEl.focus()
      }
    }
  }, [lockScroll, setActiveHeadingId, previewRef, editorRef])

  // Handle Preview Scroll (Preview -> Editor & Outline)
  const handlePreviewScroll = useCallback(() => {
    if (isLockedRef.current) return
    const previewEl = previewRef.current
    const currentHeadings = getHeadings(headings)
    if (!previewEl || currentHeadings.length === 0) return

    // Find the heading that is closest to top of the preview container viewport
    const containerTop = previewEl.getBoundingClientRect().top
    let activeItem: HeadingItem | null = null

    for (const h of currentHeadings) {
      const el = previewEl.querySelector(`[id="${h.id}"]`) as HTMLElement | null
      if (el) {
        const rect = el.getBoundingClientRect()
        // If heading has passed container top or within 60px below it
        if (rect.top - containerTop <= 60) {
          activeItem = h
        } else {
          break
        }
      }
    }

    if (!activeItem && currentHeadings.length > 0) {
      activeItem = currentHeadings[0]
    }

    if (activeItem && activeItem.id !== activeHeadingId) {
      setActiveHeadingId(activeItem.id)
      if (outlineFollowMode !== 'off') {
        scrollOutlineIntoView(activeItem.id)
      }
    }

    // If autoScroll is on, sync editor proportional/snap
    if (autoScroll && editorRef.current && !isLockedRef.current) {
      const ratio = previewEl.scrollTop / Math.max(1, previewEl.scrollHeight - previewEl.clientHeight)
      const editorEl = editorRef.current
      const maxScroll = Math.max(1, editorEl.scrollHeight - editorEl.clientHeight)
      editorEl.scrollTop = ratio * maxScroll
    }
  }, [activeHeadingId, autoScroll, editorRef, headings, outlineFollowMode, previewRef, scrollOutlineIntoView, setActiveHeadingId])

  // Handle Editor Scroll (Editor -> Preview & Outline)
  const handleEditorScroll = useCallback(() => {
    if (isLockedRef.current) return
    const editorEl = editorRef.current
    if (!editorEl) return

    // If autoScroll is on, scroll preview proportionally
    const previewEl = previewRef.current
    if (autoScroll && previewEl) {
      const ratio = editorEl.scrollTop / Math.max(1, editorEl.scrollHeight - editorEl.clientHeight)
      const maxScroll = Math.max(1, previewEl.scrollHeight - previewEl.clientHeight)
      previewEl.scrollTop = ratio * maxScroll
    }

    // Determine current heading based on editor scroll position and lineHeight
    const currentHeadings = getHeadings(headings)
    if (currentHeadings.length > 0 && syncScrollWithToc) {
      const lineHeight = parseFloat(window.getComputedStyle(editorEl).lineHeight) || EDITOR_LINE_HEIGHT_FALLBACK
      const currentLine = Math.floor(editorEl.scrollTop / lineHeight) + 1

      const text = editorEl.value
      const lines = text.split('\n')
      let lastHeading: HeadingItem | null = null

      for (let i = 0; i < Math.min(currentLine + 5, lines.length); i++) {
        const line = lines[i].trim()
        if (line.startsWith('#')) {
          const match = line.match(/^(#{1,6})\s+(.*)$/)
          if (match) {
            const hText = match[2].trim()
            const found = currentHeadings.find((h) => h.text === hText)
            if (found) lastHeading = found
          }
        }
      }

      if (lastHeading && lastHeading.id !== activeHeadingId) {
        setActiveHeadingId(lastHeading.id)
        if (outlineFollowMode !== 'off') {
          scrollOutlineIntoView(lastHeading.id)
        }
      }
    }
  }, [activeHeadingId, autoScroll, editorRef, headings, outlineFollowMode, previewRef, scrollOutlineIntoView, setActiveHeadingId, syncScrollWithToc])

  return {
    activeHeadingId,
    handleTocClick,
    handleEditorScroll,
    handlePreviewScroll,
    scrollOutlineIntoView
  }
}
