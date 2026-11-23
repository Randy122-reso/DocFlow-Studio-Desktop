import { useCallback } from 'react'
import type { ContextMenuType } from '../../electron/types/ipc'

export interface ContextMenuInfo {
  tabId?: string
  hasSelection?: boolean
  isEditable?: boolean
  isPinned?: boolean
  filePath?: string | null
  canUndo?: boolean
  canRedo?: boolean
  canPaste?: boolean
  cursorOffset?: number
  lineNumber?: number
  headingId?: string | null
  headingText?: string | null
  isBookmarked?: boolean
  tags?: Array<{ id: string; label: string; color: string }>
  proofingEnabled?: boolean
  isLink?: boolean
  linkUrl?: string | null
}

export function useContextMenu(defaultType?: ContextMenuType) {
  const handleContextMenu = useCallback(
    async (
      e: React.MouseEvent,
      overrideType?: ContextMenuType,
      info: ContextMenuInfo = {}
    ) => {
      e.preventDefault()
      const type = overrideType || defaultType || 'editor'
      try {
        await window.docflow?.app?.showContextMenu({ type, ...info })
      } catch {
        // Ignore if main process unavailable (e.g. tests)
      }
    },
    [defaultType]
  )

  return { handleContextMenu }
}
