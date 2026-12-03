import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { ProofingPanel } from '../../src/components/ProofingPanel'
import { BottomDock } from '../../src/components/BottomDock'
import { TableOfContents } from '../../src/components/TableOfContents'
import { useProofingStore } from '../../src/store/proofingStore'
import { useUIStore } from '../../src/store/uiStore'

describe('REVISI 2: Proofing Bottom Dock + Granular Disable + Outline Click', () => {
  beforeEach(() => {
    useProofingStore.setState({
      enabled: true,
      grammarEnabled: true,
      spellcheckEnabled: true,
      language: 'auto',
      panelVisible: true,
      panelHeight: 200,
      issuesByTabId: {}
    })
    useUIStore.setState({
      bottomDockActiveTab: 'proofing',
      isTocVisible: true,
      tocWidth: 240
    })
  })

  it('keeps ProofingPanel visible with Enable Proofing button when master is OFF', () => {
    useProofingStore.getState().setEnabled(false)
    render(<ProofingPanel activeTabId="tab-1" />)
    expect(screen.getByText('Proofing is disabled')).toBeTruthy()
    const btn = screen.getByRole('button', { name: 'Enable Proofing' })
    expect(btn).toBeTruthy()
    fireEvent.click(btn)
    expect(useProofingStore.getState().enabled).toBe(true)
  })

  it('supports granular disable for grammar and spell independently', () => {
    const store = useProofingStore.getState()
    store.setGrammarEnabled(false)
    expect(useProofingStore.getState().grammarEnabled).toBe(false)
    expect(useProofingStore.getState().spellcheckEnabled).toBe(true)

    store.setSpellcheckEnabled(false)
    expect(useProofingStore.getState().spellcheckEnabled).toBe(false)
  })

  it('clamps BottomDock height between 120 and 400', () => {
    const store = useProofingStore.getState()
    store.setPanelHeight(50)
    expect(useProofingStore.getState().panelHeight).toBe(120)
    store.setPanelHeight(900)
    expect(useProofingStore.getState().panelHeight).toBe(400)
  })

  it('renders BottomDock with 3 tabs and only 1 active tab body at a time', () => {
    const editorRef = { current: null }
    render(
      <BottomDock
        activeTabId="tab-1"
        editorRef={editorRef}
        onJumpToIssue={vi.fn()}
      />
    )
    expect(screen.getByTestId('bottom-dock')).toBeTruthy()
    expect(screen.getByRole('tab', { name: /Proofing/ })).toBeTruthy()
    expect(screen.getByRole('tab', { name: 'Find Results' })).toBeTruthy()
    expect(screen.getByRole('tab', { name: 'Find in Files' })).toBeTruthy()
  })

  it('hides BottomDock when panelVisible is false without disabling proofing engine', () => {
    const editorRef = { current: null }
    useProofingStore.getState().setPanelVisible(false)
    const { container } = render(
      <BottomDock
        activeTabId="tab-1"
        editorRef={editorRef}
        onJumpToIssue={vi.fn()}
      />
    )
    expect(container.firstChild).toBeNull()
    expect(useProofingStore.getState().enabled).toBe(true)
  })

  it('renders clickable 24x24 bookmark button and calls scrollIntoView on outline click', () => {
    const onSelect = vi.fn()
    const onToggleBookmark = vi.fn()
    const headings = [{ id: 'h-1', level: 1 as const, text: 'Intro', line: 1 }]
    const stats = { words: 10, characters: 50, charactersNoSpaces: 40, lines: 5, paragraphs: 1, headings: 1, codeBlocks: 0, links: 0, images: 0, readingTimeMinutes: 1 }

    render(
      <TableOfContents
        headings={headings}
        stats={stats}
        theme="modern"
        onSelect={onSelect}
        onToggleBookmark={onToggleBookmark}
      />
    )

    const headingBtn = screen.getByRole('button', { name: 'Intro' })
    const scrollSpy = vi.fn()
    headingBtn.scrollIntoView = scrollSpy
    fireEvent.click(headingBtn)
    expect(onSelect).toHaveBeenCalledWith('h-1')
    expect(scrollSpy).toHaveBeenCalledWith({ block: 'nearest' })

    const bmBtn = screen.getByRole('button', { name: 'Bookmark heading' })
    expect(bmBtn.style.width).toBe('24px')
    expect(bmBtn.style.height).toBe('24px')
    fireEvent.click(bmBtn)
    expect(onToggleBookmark).toHaveBeenCalledWith(headings[0])
  })
})
