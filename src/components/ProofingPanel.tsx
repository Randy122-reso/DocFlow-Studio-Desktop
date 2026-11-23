import { AlertCircle, CheckCircle, ChevronRight, Info } from 'lucide-react'
import { useCallback, useRef } from 'react'
import { useProofingStore } from '../store/proofingStore'
import type { ProofingIssue } from '../utils/grammarRules'

interface ProofingPanelProps {
  activeTabId?: string | null
  onJumpToIssue?: (issue: ProofingIssue) => void
}

export function ProofingPanel({ activeTabId, onJumpToIssue }: ProofingPanelProps) {
  const enabled = useProofingStore((s) => s.enabled)
  const toggleEnabled = useProofingStore((s) => s.toggleEnabled)
  const issuesByTabId = useProofingStore((s) => s.issuesByTabId)
  const issues: ProofingIssue[] = activeTabId ? (issuesByTabId[activeTabId] ?? []) : []

  const panelRef = useRef<HTMLDivElement>(null)

  const handleJump = useCallback(
    (issue: ProofingIssue) => {
      onJumpToIssue?.(issue)
    },
    [onJumpToIssue]
  )

  const severityIcon = (severity: ProofingIssue['severity']) => {
    switch (severity) {
      case 'error':
        return <AlertCircle size={12} className="proofing-icon error" />
      case 'warning':
        return <ChevronRight size={12} className="proofing-icon warning" />
      case 'info':
      default:
        return <Info size={12} className="proofing-icon info" />
    }
  }

  return (
    <aside ref={panelRef} className="proofing-panel" aria-label="Proofing panel">
      <div className="proofing-head">
        <span>Proofing</span>
        <button
          type="button"
          className={`proofing-toggle-btn ${enabled ? 'active' : ''}`}
          title={enabled ? 'Turn off proofing' : 'Turn on proofing'}
          onClick={toggleEnabled}
          aria-pressed={enabled}
        >
          {enabled ? 'ON' : 'OFF'}
        </button>
      </div>

      {!enabled ? (
        <div className="proofing-empty">
          <CheckCircle size={18} />
          <p>Proofing is disabled</p>
          <span>Click ON to enable grammar and spell checking.</span>
        </div>
      ) : issues.length === 0 ? (
        <div className="proofing-empty">
          <CheckCircle size={18} />
          <p>No issues found</p>
          <span>The document looks good.</span>
        </div>
      ) : (
        <ul className="proofing-list" aria-label="Proofing issues">
          {issues.map((issue) => (
            <li
              key={issue.id}
              className={`proofing-item severity-${issue.severity}`}
              onClick={() => handleJump(issue)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') handleJump(issue)
              }}
              title={`Line ${issue.lineNumber}: ${issue.message}${issue.suggestion ? ` → ${issue.suggestion}` : ''}`}
            >
              {severityIcon(issue.severity)}
              <div className="proofing-item-body">
                <span className="proofing-line">Ln {issue.lineNumber}</span>
                <span className="proofing-message">{issue.message}</span>
                {issue.suggestion && (
                  <span className="proofing-suggestion">→ {issue.suggestion}</span>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      {enabled && issues.length > 0 && (
        <div className="proofing-footer">
          {issues.length} issue{issues.length !== 1 ? 's' : ''}
        </div>
      )}
    </aside>
  )
}
