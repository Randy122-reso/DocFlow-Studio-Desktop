import { describe, it, expect, vi, beforeEach } from 'vitest'
import { ContextMenuService } from '../../electron/services/ContextMenuService'
import { I18nService } from '../../electron/services/I18nService'
import { clipboard } from 'electron'

vi.mock('electron', () => ({
  BrowserWindow: { fromWebContents: vi.fn() },
  Menu: { buildFromTemplate: vi.fn((template) => ({ popup: vi.fn(), template })) },
  clipboard: {
    readText: vi.fn(() => 'Hello Clipboard'),
    writeText: vi.fn()
  },
  shell: { showItemInFolder: vi.fn(), openExternal: vi.fn() }
}))

describe('ContextMenuService', () => {
  let i18n: I18nService
  let callbacks: { onTabAction: ReturnType<typeof vi.fn>; onRendererAction: ReturnType<typeof vi.fn> }
  let service: ContextMenuService

  beforeEach(() => {
    i18n = new I18nService({ locale: 'en', systemLocale: 'en' })
    callbacks = {
      onTabAction: vi.fn(),
      onRendererAction: vi.fn()
    }
    service = new ContextMenuService({ i18n, callbacks })
  })

  it('builds full editor context menu with selection', () => {
    const template = service.buildTemplate({
      type: 'editor',
      hasSelection: true,
      isEditable: true,
      canUndo: true,
      canRedo: false,
      lineNumber: 10
    })

    expect(template.length).toBeGreaterThan(10)
    const labels = template.map((item) => item.label).filter(Boolean)
    expect(labels).toContain('Cut')
    expect(labels).toContain('Copy')
    expect(labels).toContain('Paste')
    expect(labels).toContain('Bold')
    expect(labels).toContain('Bookmark Heading')
  })

  it('builds editor context menu without selection', () => {
    const template = service.buildTemplate({
      type: 'editor',
      hasSelection: false,
      isEditable: true,
      canUndo: false,
      canRedo: false
    })

    const labels = template.map((item) => item.label).filter(Boolean)
    expect(labels).not.toContain('Cut')
    expect(labels).toContain('Paste')
    expect(labels).toContain('Select All')
  })

  it('builds preview context menu including link actions if link is present', () => {
    const template = service.buildTemplate({
      type: 'preview',
      hasSelection: true,
      isLink: true,
      linkUrl: 'https://example.com'
    })

    const labels = template.map((item) => item.label).filter(Boolean)
    expect(labels).toContain('Copy')
    expect(labels).toContain('Copy Link Address')
    expect(labels).toContain('Open Link in Browser')
    expect(labels).toContain('Go to Source in Editor')
    expect(labels).toContain('Print / Export PDF…')
  })

  it('builds tab context menu with pin, reveal, duplicate', () => {
    const template = service.buildTemplate({
      type: 'tab',
      tabId: 't1',
      filePath: '/path/to/doc.md',
      isPinned: true
    })

    const labels = template.map((item) => item.label).filter(Boolean)
    expect(labels).toContain('Close Tab')
    expect(labels).toContain('Unpin Tab')
    expect(labels).toContain('Duplicate Tab')
    expect(labels).toContain('Copy Full Path')
    expect(labels).toContain('Reveal in File Explorer')
  })

  it('builds outline context menu with bookmark, tags, and expand/collapse', () => {
    const template = service.buildTemplate({
      type: 'outline',
      headingId: 'h-1',
      headingText: 'Introduction',
      isBookmarked: false,
      tags: [{ id: 't1', label: 'Important', color: '#ff0000' }]
    })

    const labels = template.map((item) => item.label).filter(Boolean)
    expect(labels).toContain('Go to Heading')
    expect(labels).toContain('Copy Heading Text')
    expect(labels).toContain('Bookmark Heading')
    expect(labels).toContain('Filter by This Tag')
    expect(labels).toContain('Expand All')
    expect(labels).toContain('Collapse All')
  })
})
