import { AlertCircle, CheckCircle, ChevronRight, Info, X } from 'lucide-react'
import { useCallback, useRef } from 'react'
import { useProofingStore } from '../store/proofingStore'
import type { ProofingIssue } from '../utils/grammarRules'

interface ProofingPanelProps {
  activeTabId?: string | null
  onJumpToIssue?: (issue: ProofingIssue) => void
  onHidePanel?: () => void
}

export function ProofingPanel({ activeTabId, onJumpToIssue, onHidePanel }: ProofingPanelProps) {
  const enabled = useProofingStore((s) => s.enabled)
  const grammarEnabled = useProofingStore((s) => s.grammarEnabled)
  const spellcheckEnabled = useProofingStore((s) => s.spellcheckEnabled)
  const language = useProofingStore((s) => s.language)
  const toggleEnabled = useProofingStore((s) => s.toggleEnabled)
  const setEnabled = useProofingStore((s) => s.setEnabled)
  const toggleGrammarEnabled = useProofingStore((s) => s.toggleGrammarEnabled)
  const toggleSpellcheckEnabled = useProofingStore((s) => s.toggleSpellcheckEnabled)
  const setLanguage = useProofingStore((s) => s.setLanguage)
  const setPanelVisible = useProofingStore((s) => s.setPanelVisible)
  const issuesByTabId = useProofingStore((s) => s.issuesByTabId)
  const issues: ProofingIssue[] = activeTabId ? (issuesByTabId[activeTabId] ?? []) : []

  const panelRef = useRef<HTMLDivElement>(null)

  const handleJump = useCallback(
    (issue: ProofingIssue) => {
      onJumpToIssue?.(issue)
    },
    [onJumpToIssue]
  )

  const handleHide = useCallback(() => {
    setPanelVisible(false)
    onHidePanel?.()
  }, [setPanelVisible, onHidePanel])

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
    <section ref={panelRef} className="proofing-panel" aria-label="Proofing panel">
      <div className="proofing-head">
        <div className="proofing-controls">
          <button
            type="button"
            className={`proofing-toggle-btn ${enabled ? 'active' : ''}`}
            title={enabled ? 'Turn off proofing' : 'Turn on proofing'}
            onClick={toggleEnabled}
            aria-pressed={enabled}
          >
            Master: {enabled ? 'ON' : 'OFF'}
          </button>
          <button
            type="button"
            className={`proofing-toggle-btn ${grammarEnabled ? 'active' : ''}`}
            title="Toggle grammar rules"
            onClick={toggleGrammarEnabled}
            aria-pressed={grammarEnabled}
            disabled={!enabled}
          >
            Grammar: {grammarEnabled ? 'ON' : 'OFF'}
          </button>
          <button
            type="button"
            className={`proofing-toggle-btn ${spellcheckEnabled ? 'active' : ''}`}
            title="Toggle native spellcheck"
            onClick={toggleSpellcheckEnabled}
            aria-pressed={spellcheckEnabled}
            disabled={!enabled}
          >
            Spell: {spellcheckEnabled ? 'ON' : 'OFF'}
          </button>
          <select
            aria-label="Proofing language"
            className="proofing-lang-select"
            value={language}
            onChange={(e) => setLanguage(e.target.value as 'auto' | 'id' | 'en')}
            disabled={!enabled}
          >
            <option value="auto">Auto</option>
            <option value="id">ID</option>
            <option value="en">EN</option>
          </select>
        </div>
        <button
          type="button"
          className="proofing-hide-btn"
          title="Hide proofing panel (engine keeps running)"
          aria-label="Hide proofing panel"
          onClick={handleHide}
        >
          <X size={13} />
        </button>
      </div>

      {!enabled ? (
        <div className="proofing-empty">
          <CheckCircle size={18} />
          <p>Proofing is disabled</p>
          <span>Grammar and spell checking are turned off.</span>
          <button
            type="button"
            className="proofing-enable-btn"
            onClick={() => setEnabled(true)}
          >
            Enable Proofing
          </button>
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
    </section>
  )
}
