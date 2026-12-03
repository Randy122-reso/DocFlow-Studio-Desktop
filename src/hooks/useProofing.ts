import { useEffect, useRef, useCallback } from 'react'
import { useProofingStore } from '../store/proofingStore'
import { checkGrammar, type ProofingIssue } from '../utils/grammarRules'

export function useProofing(activeTabId?: string | null, content?: string) {
  // All hooks must be called at top-level (Rules of Hooks — §4.1)
  const enabled = useProofingStore((s) => s.enabled)
  const grammarEnabled = useProofingStore((s) => s.grammarEnabled)
  const spellcheckEnabled = useProofingStore((s) => s.spellcheckEnabled)
  const language = useProofingStore((s) => s.language)
  const panelVisible = useProofingStore((s) => s.panelVisible)
  const panelHeight = useProofingStore((s) => s.panelHeight)
  const toggleEnabled = useProofingStore((s) => s.toggleEnabled)
  const toggleGrammarEnabled = useProofingStore((s) => s.toggleGrammarEnabled)
  const toggleSpellcheckEnabled = useProofingStore((s) => s.toggleSpellcheckEnabled)
  const setLanguage = useProofingStore((s) => s.setLanguage)
  const setPanelVisible = useProofingStore((s) => s.setPanelVisible)
  const setPanelHeight = useProofingStore((s) => s.setPanelHeight)
  const setIssues = useProofingStore((s) => s.setIssues)
  const clearIssues = useProofingStore((s) => s.clearIssues)
  const issuesByTabId = useProofingStore((s) => s.issuesByTabId)
  // Derive current issues AFTER the unconditional store subscription
  const currentIssues: ProofingIssue[] = activeTabId ? (issuesByTabId[activeTabId] ?? []) : []

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    if (!enabled || !grammarEnabled || !activeTabId || !content) {
      if (activeTabId && (!enabled || !grammarEnabled)) {
        clearIssues(activeTabId)
      }
      return
    }

    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => {
      const issues = checkGrammar(content, { language, maxIssues: 200, timeoutMs: 1000 })
      setIssues(activeTabId, issues)
    }, 500)

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [activeTabId, content, enabled, grammarEnabled, language, setIssues, clearIssues])

  const jumpToIssue = useCallback((issue: ProofingIssue, editorEl: HTMLTextAreaElement | null) => {
    if (!editorEl) return
    const lines = editorEl.value.split('\n')
    const lineIndex = Math.max(0, Math.min(issue.lineNumber - 1, lines.length - 1))
    let pos = 0
    for (let i = 0; i < lineIndex; i++) {
      pos += lines[i].length + 1
    }
    const lineLen = lines[lineIndex]?.length ?? 0
    const start = pos + Math.max(0, Math.min(issue.columnStart, lineLen))
    const end = pos + Math.max(0, Math.min(issue.columnEnd, lineLen))

    editorEl.setSelectionRange(start, end)
    editorEl.focus()
  }, [])

  return {
    enabled,
    grammarEnabled,
    spellcheckEnabled,
    spellcheckActive: enabled && spellcheckEnabled,
    language,
    panelVisible,
    panelHeight,
    toggleEnabled,
    toggleGrammarEnabled,
    toggleSpellcheckEnabled,
    setLanguage,
    setPanelVisible,
    setPanelHeight,
    issues: currentIssues,
    jumpToIssue
  }
}
