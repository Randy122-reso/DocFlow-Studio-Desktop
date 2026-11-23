import { BrowserWindow, Menu, clipboard, shell, type MenuItemConstructorOptions } from 'electron'
import type { ContextMenuRequest } from '../types/ipc'
import type { I18nService } from './I18nService'

export interface ContextMenuCallbacks {
  onTabAction: (action: string, tabId: string) => void
  onRendererAction?: (action: string, payload?: Record<string, unknown>) => void
}

export class ContextMenuService {
  private readonly i18n: I18nService
  private readonly callbacks: ContextMenuCallbacks

  constructor(options: { i18n: I18nService; callbacks: ContextMenuCallbacks }) {
    this.i18n = options.i18n
    this.callbacks = options.callbacks
  }

  buildEditorMenu(request: ContextMenuRequest): MenuItemConstructorOptions[] {
    const t = (key: string) => this.i18n.t(key)
    const hasSelection = Boolean(request.hasSelection)
    const isEditable = Boolean(request.isEditable)
    // §15: canPaste cek di main via clipboard
    const clipboardText = clipboard.readText()
    const canPaste = isEditable && clipboardText.length > 0
    const emit = (action: string, extra?: Record<string, unknown>) => {
      this.callbacks.onRendererAction?.(action, { ...extra, lineNumber: request.lineNumber, cursorOffset: request.cursorOffset })
    }

    if (hasSelection) {
      return [
        { label: t('context.undo'), role: 'undo', enabled: request.canUndo ?? true },
        { label: t('context.redo'), role: 'redo', enabled: request.canRedo ?? true },
        { type: 'separator' },
        { label: t('context.cut'), role: 'cut', enabled: isEditable },
        { label: t('context.copy'), role: 'copy', enabled: true },
        { label: t('context.paste'), role: 'paste', enabled: canPaste },
        {
          label: t('context.pastePlainText'),
          enabled: canPaste,
          click: () => emit('pastePlainText', { text: clipboardText })
        },
        { label: t('context.delete'), role: 'delete', enabled: isEditable },
        { label: t('context.selectAll'), role: 'selectAll' },
        { type: 'separator' },
        { label: t('context.find'), click: () => emit('find') },
        { label: t('context.replace'), click: () => emit('replace') },
        { type: 'separator' },
        { label: t('context.copyMarkdown'), click: () => emit('copyMarkdown') },
        { label: t('context.copyHtml'), click: () => emit('copyHtml') },
        { type: 'separator' },
        { label: t('context.bold'), enabled: isEditable, click: () => emit('format', { style: 'bold' }) },
        { label: t('context.italic'), enabled: isEditable, click: () => emit('format', { style: 'italic' }) },
        { label: t('context.code'), enabled: isEditable, click: () => emit('format', { style: 'code' }) },
        { label: t('context.link'), enabled: isEditable, click: () => emit('format', { style: 'link' }) },
        { type: 'separator' },
        {
          label: request.isBookmarked ? t('context.removeBookmark') : t('context.bookmarkHeading'),
          click: () => emit('toggleBookmark', { lineNumber: request.lineNumber })
        },
        { label: t('context.addTag'), click: () => emit('addTag', { lineNumber: request.lineNumber }) },
        { type: 'separator' },
        { label: t('context.checkSelection'), click: () => emit('checkGrammarSelection') },
        { label: t('context.toggleProofing'), click: () => emit('toggleProofing') }
      ]
    }

    return [
      { label: t('context.undo'), role: 'undo', enabled: request.canUndo ?? true },
      { label: t('context.redo'), role: 'redo', enabled: request.canRedo ?? true },
      { type: 'separator' },
      { label: t('context.paste'), role: 'paste', enabled: canPaste },
      {
        label: t('context.pastePlainText'),
        enabled: canPaste,
        click: () => emit('pastePlainText', { text: clipboardText })
      },
      { label: t('context.selectAll'), role: 'selectAll' },
      { type: 'separator' },
      { label: t('context.find'), click: () => emit('find') },
      { label: t('context.replace'), click: () => emit('replace') },
      { type: 'separator' },
      {
        label: request.isBookmarked ? t('context.removeBookmark') : t('context.bookmarkHeading'),
        click: () => emit('toggleBookmark', { lineNumber: request.lineNumber })
      },
      { label: t('context.addTag'), click: () => emit('addTag', { lineNumber: request.lineNumber }) },
      { type: 'separator' },
      { label: t('context.toggleProofing'), click: () => emit('toggleProofing') }
    ]
  }

  buildPreviewMenu(request: ContextMenuRequest): MenuItemConstructorOptions[] {
    const t = (key: string) => this.i18n.t(key)
    const hasSelection = Boolean(request.hasSelection)
    const isLink = Boolean(request.isLink && request.linkUrl)
    const emit = (action: string, extra?: Record<string, unknown>) => {
      this.callbacks.onRendererAction?.(action, extra)
    }

    const items: MenuItemConstructorOptions[] = [
      { label: t('context.copy'), role: 'copy', enabled: hasSelection },
      { label: t('context.copyMarkdown'), click: () => emit('copyMarkdown') },
      { label: t('context.selectAll'), role: 'selectAll' }
    ]

    if (isLink && request.linkUrl) {
      items.push(
        { type: 'separator' },
        {
          label: t('context.copyLinkAddress'),
          click: () => {
            if (request.linkUrl) clipboard.writeText(request.linkUrl)
          }
        },
        {
          label: t('context.openLink'),
          click: () => {
            if (request.linkUrl) shell.openExternal(request.linkUrl)
          }
        }
      )
    }

    items.push(
      { type: 'separator' },
      { label: t('context.goToSource'), click: () => emit('goToSource', { lineNumber: request.lineNumber }) },
      { type: 'separator' },
      { label: t('context.exportPdf'), click: () => emit('exportPdf') },
      { label: t('context.toggleProofing'), click: () => emit('toggleProofing') }
    )

    return items
  }

  buildTabMenu(request: ContextMenuRequest): MenuItemConstructorOptions[] {
    const t = (key: string) => this.i18n.t(key)
    const tabId = request.tabId ?? ''
    const pinned = Boolean(request.isPinned)
    return [
      { label: t('menu.closeTab'), click: () => this.callbacks.onTabAction('close', tabId) },
      { label: t('menu.closeOthers'), click: () => this.callbacks.onTabAction('closeOthers', tabId) },
      { label: t('menu.closeRight'), click: () => this.callbacks.onTabAction('closeRight', tabId) },
      { label: t('menu.closeLeft'), click: () => this.callbacks.onTabAction('closeLeft', tabId) },
      { type: 'separator' },
      {
        label: pinned ? t('menu.unpin') : t('menu.pin'),
        click: () => this.callbacks.onTabAction('togglePin', tabId)
      },
      {
        label: t('context.duplicateTab'),
        click: () => this.callbacks.onTabAction('duplicate', tabId)
      },
      { type: 'separator' },
      {
        label: t('menu.copyPath'),
        enabled: Boolean(request.filePath),
        click: () => {
          if (request.filePath) clipboard.writeText(request.filePath)
        }
      },
      {
        label: t('menu.reveal'),
        enabled: Boolean(request.filePath),
        click: () => {
          if (request.filePath) shell.showItemInFolder(request.filePath)
        }
      },
      { type: 'separator' },
      { label: t('menu.moveNewWindow'), click: () => this.callbacks.onTabAction('detach', tabId) }
    ]
  }

  buildOutlineMenu(request: ContextMenuRequest): MenuItemConstructorOptions[] {
    const t = (key: string) => this.i18n.t(key)
    const emit = (action: string, extra?: Record<string, unknown>) => {
      this.callbacks.onRendererAction?.(action, { ...extra, headingId: request.headingId, headingText: request.headingText })
    }

    return [
      {
        label: t('context.goToHeading'),
        enabled: Boolean(request.headingId),
        click: () => emit('goToHeading', { headingId: request.headingId })
      },
      { type: 'separator' },
      {
        label: t('context.copyHeadingText'),
        enabled: Boolean(request.headingText),
        click: () => {
          if (request.headingText) clipboard.writeText(request.headingText)
        }
      },
      {
        label: t('context.copyHeadingLink'),
        enabled: Boolean(request.headingId),
        click: () => {
          if (request.headingId) clipboard.writeText(`#${request.headingId}`)
        }
      },
      { type: 'separator' },
      {
        label: request.isBookmarked ? t('context.removeBookmark') : t('context.bookmarkHeading'),
        enabled: Boolean(request.headingId),
        click: () => emit('toggleBookmark', { headingId: request.headingId, headingText: request.headingText })
      },
      {
        label: t('context.addTag'),
        enabled: Boolean(request.headingId),
        click: () => emit('addTag', { headingId: request.headingId })
      },
      {
        label: t('context.filterByTag'),
        enabled: Boolean(request.tags && request.tags.length > 0),
        submenu: (request.tags ?? []).map((tag) => ({
          label: tag.label,
          click: () => emit('filterByTag', { tagId: tag.id })
        }))
      },
      { type: 'separator' },
      { label: t('context.expandAll'), click: () => emit('expandAll') },
      { label: t('context.collapseAll'), click: () => emit('collapseAll') },
      { type: 'separator' },
      { label: t('context.showBookmarkedOnly'), click: () => emit('showBookmarkedOnly') }
    ]
  }

  buildTemplate(request: ContextMenuRequest): MenuItemConstructorOptions[] {
    switch (request.type) {
      case 'editor':
        return this.buildEditorMenu(request)
      case 'preview':
        return this.buildPreviewMenu(request)
      case 'tab':
        return this.buildTabMenu(request)
      case 'outline':
        return this.buildOutlineMenu(request)
      default:
        return []
    }
  }

  show(request: ContextMenuRequest, window: BrowserWindow | null): void {
    const template = this.buildTemplate(request)
    if (template.length === 0) return
    const menu = Menu.buildFromTemplate(template)
    if (window && !window.isDestroyed()) menu.popup({ window })
    else menu.popup()
  }
}
