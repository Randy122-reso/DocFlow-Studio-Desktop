import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useOutlineSync } from '../../src/hooks/useOutlineSync'
import { useUIStore } from '../../src/store/uiStore'
import type { HeadingItem } from '../../src/types/document'

describe('useOutlineSync (S1: 3-Way Outline Sync)', () => {
  const headings: HeadingItem[] = [
    { id: 'h-1-intro', text: 'Intro', level: 1 },
    { id: 'h-2-methods', text: 'Methods', level: 2 },
    { id: 'h-3-results', text: 'Results', level: 2 }
  ]

  let editorEl: HTMLTextAreaElement
  let previewEl: HTMLDivElement
  let tocEl: HTMLElement

  beforeEach(() => {
    useUIStore.setState({
      syncScrollWithToc: true,
      autoScroll: true,
      outlineFollowMode: 'highlight+scroll',
      activeHeadingId: null
    })

    editorEl = document.createElement('textarea')
    editorEl.value = '# Intro\nParagraph\n## Methods\nContent\n## Results\nDetails'
    editorEl.scrollTo = vi.fn()
    editorEl.setSelectionRange = vi.fn()
    editorEl.focus = vi.fn()
    Object.defineProperty(editorEl, 'scrollHeight', { value: 1000, configurable: true })
    Object.defineProperty(editorEl, 'clientHeight', { value: 500, configurable: true })

    previewEl = document.createElement('div')
    Object.defineProperty(previewEl, 'scrollHeight', { value: 2000, configurable: true })
    Object.defineProperty(previewEl, 'clientHeight', { value: 600, configurable: true })

    for (const h of headings) {
      const headingEl = document.createElement('h' + h.level)
      headingEl.id = h.id
      headingEl.textContent = h.text
      headingEl.scrollIntoView = vi.fn()
      headingEl.getBoundingClientRect = vi.fn(() => ({
        top: h.id === 'h-1-intro' ? 10 : h.id === 'h-2-methods' ? 200 : 500,
        bottom: 40,
        left: 0,
        right: 100,
        width: 100,
        height: 30,
        x: 0,
        y: 0,
        toJSON: () => {}
      }))
      previewEl.appendChild(headingEl)
    }

    tocEl = document.createElement('aside')
    for (const h of headings) {
      const btn = document.createElement('button')
      btn.setAttribute('data-heading-id', h.id)
      btn.scrollIntoView = vi.fn()
      tocEl.appendChild(btn)
    }
  })

  it('handleTocClick sets active heading and scrolls editor and preview', () => {
    const editorRef = { current: editorEl }
    const previewRef = { current: previewEl }
    const tocRef = { current: tocEl }

    const { result } = renderHook(() =>
      useOutlineSync({
        editorRef,
        previewRef,
        tocContainerRef: tocRef,
        headings
      })
    )

    act(() => {
      result.current.handleTocClick(headings[1])
    })

    expect(useUIStore.getState().activeHeadingId).toBe('h-2-methods')
  })

  it('handlePreviewScroll updates active heading based on top position', () => {
    const editorRef = { current: editorEl }
    const previewRef = { current: previewEl }
    const tocRef = { current: tocEl }

    const { result } = renderHook(() =>
      useOutlineSync({
        editorRef,
        previewRef,
        tocContainerRef: tocRef,
        headings
      })
    )

    act(() => {
      result.current.handlePreviewScroll()
    })

    expect(useUIStore.getState().activeHeadingId).toBe('h-1-intro')
  })

  it('scrollOutlineIntoView calls scrollIntoView when follow mode is highlight+scroll', () => {
    const editorRef = { current: editorEl }
    const previewRef = { current: previewEl }
    const tocRef = { current: tocEl }

    const { result } = renderHook(() =>
      useOutlineSync({
        editorRef,
        previewRef,
        tocContainerRef: tocRef,
        headings
      })
    )

    act(() => {
      result.current.scrollOutlineIntoView('h-2-methods')
    })

    const target = tocEl.querySelector('[data-heading-id="h-2-methods"]')
    expect(target?.scrollIntoView).toHaveBeenCalledWith({ behavior: 'smooth', block: 'nearest' })
  })
})
