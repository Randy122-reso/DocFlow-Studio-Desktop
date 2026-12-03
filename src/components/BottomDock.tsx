import { useCallback, useRef, useState } from 'react'
import { useUIStore } from '../store/uiStore'
import { useProofingStore } from '../store/proofingStore'
import { ProofingPanel } from './ProofingPanel'
import { FindResultsPanel } from './FindResultsPanel'
import { FindInFilesPanel } from './FindInFilesPanel'
import type { ProofingIssue } from '../utils/grammarRules'

interface BottomDockProps {
  activeTabId: string | null
  editorRef: React.RefObject<HTMLTextAreaElement | null>
  onJumpToIssue: (issue: ProofingIssue) => void
}

export function BottomDock({ activeTabId, editorRef, onJumpToIssue }: BottomDockProps) {
  const bottomDockActiveTab = useUIStore((s) => s.bottomDockActiveTab ?? 'proofing')
  const setUIState = useUIStore((s) => s.setUIState)
  const panelVisible = useProofingStore((s) => s.panelVisible)
  const panelHeight = useProofingStore((s) => s.panelHeight)
  const setPanelHeight = useProofingStore((s) => s.setPanelHeight)
  const issuesByTabId = useProofingStore((s) => s.issuesByTabId)
  const issueCount = activeTabId ? (issuesByTabId[activeTabId]?.length ?? 0) : 0

  const [collapsed, setCollapsed] = useState(false)
  const draggingRef = useRef(false)

  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault()
      draggingRef.current = true
      const startY = e.clientY
      const startH = panelHeight

      const onMove = (ev: MouseEvent) => {
        if (!draggingRef.current) return
        const delta = startY - ev.clientY
        setPanelHeight(startH + delta)
      }
      const onUp = () => {
        draggingRef.current = false
        window.removeEventListener('mousemove', onMove)
        window.removeEventListener('mouseup', onUp)
      }
      window.addEventListener('mousemove', onMove)
      window.addEventListener('mouseup', onUp)
    },
    [panelHeight, setPanelHeight]
  )

  if (!panelVisible && bottomDockActiveTab === 'proofing') {
    return null
  }

  return (
    <div
      className="bottom-dock"
      data-testid="bottom-dock"
      style={{ height: collapsed ? 32 : panelHeight, flexShrink: 0 }}
    >
      <div
        className="bottom-dock-splitter"
        onMouseDown={handleMouseDown}
        role="separator"
        aria-orientation="horizontal"
        aria-label="Resize bottom dock"
      />
      <div className="bottom-dock-tabs" role="tablist" aria-label="Bottom dock tabs">
        <button
          type="button"
          role="tab"
          aria-selected={bottomDockActiveTab === 'proofing'}
          className={`bottom-dock-tab ${bottomDockActiveTab === 'proofing' ? 'active' : ''}`}
          onClick={() => {
            setUIState({ bottomDockActiveTab: 'proofing' })
            setCollapsed(false)
          }}
        >
          Proofing ({issueCount})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={bottomDockActiveTab === 'find'}
          className={`bottom-dock-tab ${bottomDockActiveTab === 'find' ? 'active' : ''}`}
          onClick={() => {
            setUIState({ bottomDockActiveTab: 'find' })
            setCollapsed(false)
          }}
        >
          Find Results
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={bottomDockActiveTab === 'findInFiles'}
          className={`bottom-dock-tab ${bottomDockActiveTab === 'findInFiles' ? 'active' : ''}`}
          onClick={() => {
            setUIState({ bottomDockActiveTab: 'findInFiles' })
            setCollapsed(false)
          }}
        >
          Find in Files
        </button>
        <button
          type="button"
          className="bottom-dock-collapse-btn"
          onClick={() => setCollapsed((c) => !c)}
          aria-label={collapsed ? 'Expand bottom dock' : 'Collapse bottom dock'}
        >
          {collapsed ? '▲' : '▼'}
        </button>
      </div>
      {!collapsed && (
        <div className="bottom-dock-body">
          {bottomDockActiveTab === 'proofing' && (
            <ProofingPanel activeTabId={activeTabId} onJumpToIssue={onJumpToIssue} />
          )}
          {bottomDockActiveTab === 'find' && <FindResultsPanel editorRef={editorRef} />}
          {bottomDockActiveTab === 'findInFiles' && <FindInFilesPanel editorRef={editorRef} />}
        </div>
      )}
    </div>
  )
}
